"""세탁 문장의 연도 있는 날짜·금액을 코드 규칙으로 찾는다 (기능 플래그 extract_fill, 2026-12-01). 순수 함수, LLM 호출 없음.

세탁 추출(llm/laundry_extraction.py)이 근거 확인을 마친 뒤, 비어 있는 구입일·맡긴 날·구입가만 이 모듈이
찾은 값으로 채운다. 값은 문장의 글자에서 코드가 읽는다 (LLM은 숫자를 만들지 않는다, CLAUDE.md 절대 규칙 1).
여기서는 후보(필드, 값, 근거 구절)만 만들고, 채울지(모델 값과의 비교, 근거 확인)는 호출하는 쪽이 정한다.

- 인식하는 날짜: 연도 4자리 "YYYY년 M월 D일" 형식만. 다른 형식("2026-10-01", "10월 1일")은 채우지 않는다.
  문장에 연도 있는 날짜가 다른 형식으로도 있으면(grounding.DATE_PATTERN 기준) 날짜는 하나도 채우지 않는다.
- 인식하는 금액: "N만원", "N만 N천원", "N,NNN원" 형식만. 문장에서 읽히는 금액(grounding.amounts_in)이
  정확히 하나이고 그것이 이 형식일 때만 구입가 후보로 본다.
- 역할: 날짜·금액 바로 뒤, 같은 문장 안, CUE_WINDOW 글자 안에서 가장 가까운 단서 낱말로 정한다.
  산 날 단서 PURCHASE_CUES, 맡긴 날 단서 REQUEST_CUES. 금액은 산 날 단서일 때만 구입가다.
- 모호하면 채우지 않는다: 인식한 날짜 중 하나라도 역할을 정하지 못하면 날짜는 하나도 채우지 않는다.
  같은 역할에 서로 다른 날짜가 둘 이상이면 그 역할은 채우지 않는다.
- 근거 구절은 문장 원문에서 값의 시작부터 단서 낱말 끝까지 그대로 자른 것이다 (예: "2026년 10월 1일에 세탁소에 맡겼").
"""

import re
from dataclasses import dataclass
from datetime import date
from typing import Literal

from llm.grounding import DATE_PATTERN, amounts_in

FillField = Literal["purchase_date", "request_date", "purchase_price"]
FILL_FIELDS: tuple[FillField, ...] = ("purchase_date", "request_date", "purchase_price")

# 단서 낱말 (2026-12-01 제안, 사용자 보고 대상). "산"은 앞뒤가 공백·문장 경계인 낱말일 때만 (산책·등산 제외).
PURCHASE_CUES: tuple[str, ...] = ("샀", "사서", "산", "구입", "구매")
REQUEST_CUES: tuple[str, ...] = ("맡겼", "맡긴", "맡김", "맡겨", "의뢰")
CUE_WINDOW = 30  # 값 끝에서 단서 시작까지 최대 글자 수

_STRICT_DATE = re.compile(r"(?<!\d)(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일")
_STRICT_AMOUNT = re.compile(
    r"(?<![\d,.])(?:(\d{1,4})만\s?([1-9])천\s?원|(\d{1,4})만\s?원|(\d{1,3}(?:,\d{3})+)\s?원)"
)
_SENTENCE_END = re.compile(r"[.!?\n]")
_CUE = re.compile(
    "|".join(
        [
            *(re.escape(c) for c in PURCHASE_CUES if c != "산"),
            r"(?<!\S)산(?!\S)",
            *(re.escape(c) for c in REQUEST_CUES),
        ]
    )
)

Role = Literal["purchase", "request"]


@dataclass(frozen=True)
class FillCandidate:
    """규칙으로 찾은 값과 그 근거 구절 (문장 원문 그대로)."""

    field: FillField
    value: date | int
    evidence: str


def _role_after(text: str, end: int) -> tuple[Role, int] | None:
    """end 뒤 같은 문장, CUE_WINDOW 글자 안에서 가장 가까운 단서 → (역할, 단서 끝 위치)."""
    stop = _SENTENCE_END.search(text, end)
    limit = min(stop.start() if stop else len(text), end + CUE_WINDOW + 1)
    m = _CUE.search(text, end, limit)
    if m is None or m.start() - end > CUE_WINDOW:
        return None
    role: Role = "request" if m.group(0) in REQUEST_CUES else "purchase"
    return role, m.end()


def _date_candidates(text: str) -> list[FillCandidate]:
    matches = list(_STRICT_DATE.finditer(text))
    if not matches or len(matches) != len(DATE_PATTERN.findall(text)):
        return []  # 인식 못 하는 형식의 연도 있는 날짜가 섞여 있으면 채우지 않는다
    by_role: dict[Role, list[tuple[date, str]]] = {"purchase": [], "request": []}
    for m in matches:
        try:
            value = date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
        except ValueError:
            return []
        found = _role_after(text, m.end())
        if found is None:
            return []  # 역할을 정하지 못한 날짜가 있으면 모호하다
        role, cue_end = found
        by_role[role].append((value, text[m.start() : cue_end]))
    pairs: tuple[tuple[Role, FillField], ...] = (
        ("purchase", "purchase_date"),
        ("request", "request_date"),
    )
    out: list[FillCandidate] = []
    for role, field in pairs:
        items = by_role[role]
        if len({v for v, _ in items}) == 1:
            out.append(FillCandidate(field, items[0][0], items[0][1]))
    return out


def _amount_value(m: re.Match[str]) -> int:
    man_cheon, cheon, man, comma = m.groups()
    if man_cheon is not None:
        return int(man_cheon) * 10_000 + int(cheon) * 1_000
    if man is not None:
        return int(man) * 10_000
    return int(comma.replace(",", ""))


def _amount_candidate(text: str) -> FillCandidate | None:
    matches = list(_STRICT_AMOUNT.finditer(text))
    values = {_amount_value(m) for m in matches}
    if len(values) != 1 or amounts_in(text) != values:
        return None  # 금액이 여럿이거나 인식 못 하는 형식이 섞여 있다
    if len(matches) != 1:
        return None
    m = matches[0]
    found = _role_after(text, m.end())
    if found is None or found[0] != "purchase":
        return None
    return FillCandidate("purchase_price", _amount_value(m), text[m.start() : found[1]])


def find_fill_candidates(text: str) -> list[FillCandidate]:
    """문장(마스킹한 문장)에서 구입일·맡긴 날·구입가 후보를 찾는다. 모호하면 그 필드는 없다."""
    out = _date_candidates(text)
    amount = _amount_candidate(text)
    if amount is not None:
        out.append(amount)
    return out
