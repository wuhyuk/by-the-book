"""세탁 추출 보완·진단 로그 (기능 플래그 extract_fill, 2026-12-01). 가짜 LLM만 쓴다.

문장은 사용자 승인 문장 S1~S4만 쓴다 (승인 2026-12-01, 저장소 밖 보고서 laundry_extract_robust.md 7절).
가짜 LLM 출력 값은 승인 케이스 L1 입력(신사정장, 소재·용도 winter, 400,000원, 2025-11-01, 2026-10-01, 입증 가능)만 쓴다.
"""

import json
import logging
from collections.abc import Callable, Iterator
from dataclasses import dataclass, field
from datetime import date
from typing import Any

import pytest
from fastapi.testclient import TestClient

from api.analyze import get_client_provider
from api.settings import AppSettings, get_app_settings
from llm.client import LLMClient, LLMError, LLMErrorKind, Turn
from llm.laundry_extraction import FIELD_NAMES, RawLaundryExtraction, check_extraction
from llm.laundry_fill import find_fill_candidates
from llm.resilience import RetryingClient
from main import app

client = TestClient(app)

S1 = "2025년 11월 1일에 40만원에 산 울 소재 남성 겨울 정장을 2026년 10월 1일에 세탁소에 맡겼는데 색이 변해서 돌아왔어요. 영수증은 있어요."
S2 = "울 소재 남성 겨울 정장을 2025년 11월 1일에 40만원 주고 샀어요. 2026년 10월 1일에 세탁소에 맡겼더니 색이 바랬어요. 영수증 있어요."
S3 = "2026-10-01에 세탁소에 맡긴 남성 겨울 정장이 변색됐어요. 2025-11-01에 400,000원에 구입했고 카드 결제 내역이 있어요."
S4 = "2025년 11월 1일하고 2026년 10월 1일 중에 하나가 정장을 세탁소에 맡긴 날이에요. 40만원짜리예요."

# L1 입력 값 (승인 케이스)
L1 = {
    "service_type": "laundry_shop",
    "damage_type": "defect",
    "item_key": "mens_suit",
    "variant_key": "winter",
    "purchase_price": 400000,
    "purchase_date": "2025-11-01",
    "request_date": "2026-10-01",
    "proof_available": True,
}
# S1에서 글자 그대로 복사한 근거
S1_EVIDENCE = {
    "service_type": "세탁소에 맡겼는데",
    "damage_type": "색이 변해서",
    "item_key": "남성 겨울 정장",
    "variant_key": "겨울 정장",
    "purchase_price": "40만원에 산",
    "purchase_date": "2025년 11월 1일에",
    "request_date": "2026년 10월 1일에",
    "proof_available": "영수증은 있어요",
}
DATE_PRICE = ("purchase_price", "purchase_date", "request_date")
DIAG = "세탁 추출 진단"


def raw(
    nulls: tuple[str, ...] = (),
    fields: dict[str, Any] | None = None,
    evidence: dict[str, str] | None = None,
    base_evidence: dict[str, str] = S1_EVIDENCE,
) -> dict[str, Any]:
    f = {**L1, **(fields or {})}
    e = {**base_evidence, **(evidence or {})}
    for n in nulls:
        f[n] = None
        e.pop(n, None)
    return {
        "judgment_requested": False,
        "judgment_evidence": None,
        "fields": {n: f.get(n) for n in FIELD_NAMES},
        "evidence": {n: e.get(n) for n in FIELD_NAMES},
    }


@dataclass
class FakeClient:
    output: str
    model: str = "fake-model"
    received: list[str] = field(default_factory=list)

    def generate_json(
        self, *, system: str, turns: list[Turn], response_schema: dict[str, Any]
    ) -> str:
        self.received.append(turns[-1].text)
        return self.output


@dataclass
class RateLimitedClient:
    model: str = "fake-primary"

    def generate_json(
        self, *, system: str, turns: list[Turn], response_schema: dict[str, Any]
    ) -> str:
        raise LLMError(LLMErrorKind.RATE_LIMITED, 429)


@pytest.fixture
def setup() -> Iterator[Callable[..., None]]:
    def _set(llm: LLMClient, *features: str) -> None:
        app.dependency_overrides[get_client_provider] = lambda: lambda: llm
        app.dependency_overrides[get_app_settings] = lambda: AppSettings(
            enabled_features=features
        )

    yield _set
    app.dependency_overrides.clear()


def analyze(text: str) -> dict[str, Any]:
    res = client.post("/api/analyze?item=laundry", json={"text": text})
    assert res.status_code == 200
    ext: dict[str, Any] = res.json()["extraction"]
    return ext


def expected_old(text: str, payload: dict[str, Any]) -> dict[str, Any]:
    """변경 전 경로(근거 확인만)의 결과 JSON."""
    r = check_extraction(RawLaundryExtraction.model_validate(payload), text)
    return r.model_dump(mode="json")


def diag_lines(caplog: pytest.LogCaptureFixture) -> list[str]:
    return [r.getMessage() for r in caplog.records if DIAG in r.getMessage()]


# ---- 규칙 후보 (순수 함수) ----


def test_candidates_s1() -> None:
    got = {
        c.field: (
            c.value.isoformat() if isinstance(c.value, date) else c.value,
            c.evidence,
        )
        for c in find_fill_candidates(S1)
    }
    assert got == {
        "purchase_date": ("2025-11-01", "2025년 11월 1일에 40만원에 산"),
        "request_date": ("2026-10-01", "2026년 10월 1일에 세탁소에 맡겼"),
        "purchase_price": (400000, "40만원에 산"),
    }
    for c in find_fill_candidates(S1):
        assert c.evidence in S1


def test_candidates_s2_cue_in_same_sentence() -> None:
    fields = {c.field for c in find_fill_candidates(S2)}
    assert fields == {"purchase_date", "request_date", "purchase_price"}


def test_candidates_s3_unrecognized_date_format() -> None:
    """ "2026-10-01" 형식은 인식 범위 밖이라 날짜는 채우지 않고, "400,000원"은 구입 단서로 구입가."""
    got = [(c.field, c.value, c.evidence) for c in find_fill_candidates(S3)]
    assert got == [("purchase_price", 400000, "400,000원에 구입")]


def test_candidates_s4_ambiguous() -> None:
    """역할을 정할 수 없는 날짜가 있고, 금액 뒤에 구입 단서가 없다 → 아무것도 채우지 않는다."""
    assert find_fill_candidates(S4) == []


# ---- 플래그 꺼짐: 변경 전과 같음, 로그 없음 ----


@pytest.mark.parametrize("text", [S1, S2, S3, S4])
def test_flag_off_unchanged(
    setup: Callable[..., None], caplog: pytest.LogCaptureFixture, text: str
) -> None:
    payload = raw(nulls=("item_key", "variant_key", *DATE_PRICE))
    setup(FakeClient(json.dumps(payload)))
    caplog.set_level(logging.INFO, logger="by_the_book")
    assert analyze(text) == expected_old(text, payload)
    assert diag_lines(caplog) == []


# ---- 플래그 켜짐: 보완 ----


def test_fills_null_fields_s1(
    setup: Callable[..., None], caplog: pytest.LogCaptureFixture
) -> None:
    """1회차 증상 재현: 품목·소재·맡긴 날이 null → 맡긴 날만 규칙으로 채우고 품목은 그대로 묻는다."""
    setup(
        FakeClient(json.dumps(raw(nulls=("item_key", "variant_key", "request_date")))),
        "extract_fill",
    )
    caplog.set_level(logging.INFO, logger="by_the_book")
    ext = analyze(S1)
    assert ext["fields"]["request_date"] == "2026-10-01"
    assert ext["evidence"]["request_date"] == "2026년 10월 1일에 세탁소에 맡겼"
    assert ext["fields"]["purchase_date"] == "2025-11-01"
    assert (
        ext["evidence"]["purchase_date"] == "2025년 11월 1일에"
    )  # 모델 값·근거 그대로
    assert ext["missing"] == ["item_key"]
    assert ext["unverified"] == []
    assert diag_lines(caplog) == [
        (
            "세탁 추출 진단: role=- model_null_fields=item_key,variant_key,request_date "
            "grounding_failed_fields=- filled_by_rule=request_date"
        )
    ]


def test_fills_all_three_s2(setup: Callable[..., None]) -> None:
    setup(FakeClient(json.dumps(raw(nulls=DATE_PRICE))), "extract_fill")
    ext = analyze(S2)
    assert {n: ext["fields"][n] for n in DATE_PRICE} == {
        "purchase_price": 400000,
        "purchase_date": "2025-11-01",
        "request_date": "2026-10-01",
    }
    assert ext["evidence"]["purchase_price"] == "40만원 주고 샀"
    assert not set(DATE_PRICE) & set(ext["missing"])


def test_s3_fills_price_only(setup: Callable[..., None]) -> None:
    setup(FakeClient(json.dumps(raw(nulls=DATE_PRICE))), "extract_fill")
    ext = analyze(S3)
    assert ext["fields"]["purchase_price"] == 400000
    assert "purchase_date" not in ext["fields"]
    assert "request_date" not in ext["fields"]
    assert {"purchase_date", "request_date"} <= set(ext["missing"])


def test_s4_ambiguous_fills_nothing(
    setup: Callable[..., None], caplog: pytest.LogCaptureFixture
) -> None:
    payload = raw(nulls=DATE_PRICE)
    setup(FakeClient(json.dumps(payload)), "extract_fill")
    caplog.set_level(logging.INFO, logger="by_the_book")
    assert analyze(S4) == expected_old(S4, payload)
    assert diag_lines(caplog)[0].endswith("filled_by_rule=-")


def test_grounded_model_value_not_overwritten(setup: Callable[..., None]) -> None:
    """모델 값이 근거 확인을 통과했으면 규칙은 건드리지 않는다 (응답이 꺼짐일 때와 같다)."""
    payload = raw()
    setup(FakeClient(json.dumps(payload)), "extract_fill")
    assert analyze(S1) == expected_old(S1, payload)


def test_same_value_failed_grounding_is_filled(setup: Callable[..., None]) -> None:
    """모델 값이 규칙 값과 같지만 근거를 고쳐 써서 확인에 실패 → 규칙 근거로 채운다."""
    payload = raw(evidence={"request_date": "2026-10-01"})
    setup(FakeClient(json.dumps(payload)), "extract_fill")
    assert "request_date" in expected_old(S1, payload)["unverified"]
    ext = analyze(S1)
    assert ext["fields"]["request_date"] == "2026-10-01"
    assert ext["evidence"]["request_date"] == "2026년 10월 1일에 세탁소에 맡겼"
    assert "request_date" not in ext["unverified"]
    assert "request_date" not in ext["missing"]


def test_different_value_stays_unverified(
    setup: Callable[..., None], caplog: pytest.LogCaptureFixture
) -> None:
    """모델 값이 규칙 값과 다르고 근거 확인에도 실패 → 채우지 않고 '확인 안 됨'으로 둔다 (missing에서 뺀다)."""
    payload = raw(
        fields={"request_date": "2025-11-01"}
    )  # 근거 "2026년 10월 1일에"와 맞지 않음
    setup(FakeClient(json.dumps(payload)), "extract_fill")
    caplog.set_level(logging.INFO, logger="by_the_book")
    ext = analyze(S1)
    assert "request_date" not in ext["fields"]
    assert "request_date" in ext["unverified"]
    assert "request_date" not in ext["missing"]
    assert diag_lines(caplog) == [
        (
            "세탁 추출 진단: role=- model_null_fields=- "
            "grounding_failed_fields=request_date filled_by_rule=-"
        )
    ]


# ---- 진단 로그 ----


def test_log_role_primary(
    setup: Callable[..., None], caplog: pytest.LogCaptureFixture
) -> None:
    fake = FakeClient(json.dumps(raw(nulls=("request_date",))))
    setup(RetryingClient(fake), "extract_fill")
    caplog.set_level(logging.INFO, logger="by_the_book")
    analyze(S1)
    assert diag_lines(caplog)[0].startswith("세탁 추출 진단: role=primary ")


def test_log_role_fallback(
    setup: Callable[..., None], caplog: pytest.LogCaptureFixture
) -> None:
    fallback = FakeClient(json.dumps(raw(nulls=("request_date",))))
    setup(
        RetryingClient(RateLimitedClient(), fallback, sleep=lambda _: None),
        "extract_fill",
    )
    caplog.set_level(logging.INFO, logger="by_the_book")
    analyze(S1)
    assert diag_lines(caplog)[0].startswith("세탁 추출 진단: role=fallback ")


@pytest.mark.parametrize("text", [S1, S2, S3, S4])
def test_log_has_no_text_or_values(
    setup: Callable[..., None], caplog: pytest.LogCaptureFixture, text: str
) -> None:
    setup(
        FakeClient(json.dumps(raw(nulls=("item_key", "variant_key", *DATE_PRICE)))),
        "extract_fill",
    )
    caplog.set_level(logging.INFO, logger="by_the_book")
    analyze(text)
    lines = diag_lines(caplog)
    assert len(lines) == 1
    line = lines[0]
    assert not any(ch.isdigit() for ch in line)  # 금액·날짜 숫자 없음
    for word in (
        "정장",
        "세탁소",
        "영수증",
        "만원",
        "fake-model",
        "mens_suit",
        "winter",
    ):
        assert word not in line


def test_last_role_none_after_failure() -> None:
    rc = RetryingClient(RateLimitedClient())
    with pytest.raises(LLMError):
        rc.generate_json(system="", turns=[], response_schema={})
    assert rc.last_role is None
