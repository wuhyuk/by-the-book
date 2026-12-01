import type { Item } from './types.ts'

// 화면 문구. [스펙]은 docs/MVP_SPEC.md 원문 그대로, [초안]은 승인 대기
// (docs/sources/vs2_pending_approval.md). 사유·안내·고지 문구는 서버 응답(display)을 쓰고 여기 두지 않는다.

// [스펙] 10절: 첫 화면 지원 업종 안내
export const SUPPORTED_INDUSTRIES = '지원 업종: 헬스·피트니스업, 요가·필라테스업'

// [스펙] 5.5 PT_ONLY_QUESTION 입력 질문
export const PT_ONLY_QUESTION = 'PT만 계약하셨나요?'

// [스펙] 5.5 POSTPONEMENT_INPUT 입력 안내
export const POSTPONEMENT_INPUT_HINT = '이용을 연기했다면 종료일에는 연장된 종료일을 입력해 주세요.'

// [스펙] 5.1 withdrawal_cleared 확인 항목과 풀이
export const WITHDRAWAL_CLEARED_LABEL = '청약철회 대상이 아니거나 기간이 지났음을 확인했습니다'
export const WITHDRAWAL_CLEARED_HINT =
  '계약서 수령일부터 7일·14일이 지났거나, 권유 없이 직접 매장을 찾아가 일시불로 계약한 경우 (법적 판정이 아닌 참고 풀이입니다). 전화·길거리 권유나 무료 체험 안내를 받고 방문해 계약했다면 1372에 확인해 주세요.'

// [스펙] 5.1 used_sessions 설명 (요가·필라테스 표준약관 제9조 ②)
export const USED_SESSIONS_YOGA_HINT =
  '요가·필라테스 표준약관을 쓴 계약이면 받지 않은 보강수업도 이용 횟수에 넣습니다.'

// [스펙] 5.3 결과 묶음 표시, 5.3 계산 과정 첫 줄의 시나리오 표기
export const BASIS_LABEL = { period: '일수 기준', session: '횟수 기준' } as const
export const SCENARIO_LABEL = { A: '실제 부담액 기준(A)', B: '정상가 기준(B)' } as const
export const REFUND_KIND_LABEL = { minimum: '최소 환급액', computed: '환급액' } as const

// [초안] 입력 항목 라벨 (누락 항목·입력 오류 표시에도 쓴다)
export const FIELD_LABEL: Record<string, string> = {
  industry: '업종',
  termination_cause: '해지 사유',
  contract_type: '계약 방식',
  refund_basis: '계약할 때 정한 환급 기준',
  academy_law_applies: '학원법 시행령 적용 계약',
  is_withdrawal: '청약철회로 해지',
  withdrawal_cleared: '청약철회 확인',
  total_contract_amount: '총계약대금',
  paid_amount: '지급한 금액',
  start_date: '시작일',
  end_date: '종료일',
  notice_date: '해지 의사가 업체에 도달한 날',
  total_sessions: '계약상 총 횟수',
  used_sessions: '이용한 횟수',
  add_on_value: '부가상품(사은품 등) 가액',
  add_on_returned: '부가상품 반환',
  returned_add_on_value: '반환한 부가상품의 가치',
  deposit: '보증금',
  has_refund_limit_clause: '중도 해지 시 환급 제한·위약금 조항',
  list_price: '정상가 (할인 전 총액)',
  contract_penalty: '계약서상 위약금',
  provider_offer: '업체가 제시한 환급액',
  had_postponement: '이용 연기(일시정지)',
  is_pt_only: 'PT만 계약',
}

// [초안] 입력 오류 종류
export const ISSUE_TYPE_LABEL: Record<string, string> = {
  missing: '필수 항목입니다',
  json_invalid: '요청 형식이 맞지 않습니다',
  int_type: '숫자로 입력해 주세요',
  int_parsing: '숫자로 입력해 주세요',
  date_parsing: '날짜 형식이 맞지 않습니다',
  date_type: '날짜 형식이 맞지 않습니다',
  literal_error: '선택지 중에서 골라 주세요',
  extra_forbidden: '알 수 없는 항목입니다',
}

// [초안] 입력 검사 문구
export const INPUT_ERROR = {
  required: '선택하거나 입력해 주세요',
  won: '0 이상의 정수(원 단위)로 입력해 주세요',
  count: '0 이상의 정수(회)로 입력해 주세요',
  body: '요청 전체',
}

// [초안] 결과 화면 고정 라벨
export const RESULT_TEXT = {
  notCalculated: '계산하지 않았습니다.',
  missingTitle: '빠진 항목',
  otherFlags: (n: number) => `다른 확인 사항 ${n}개`,
  bNotCalculated: '계산하지 않음',
  depositRefund: '보증금 환급 (환급액과 별도)',
  steps: '계산 과정',
  notices: '안내',
  citations: '근거 조항',
  ruleSource: '기준',
  consultTitle: '상담 창구',
}

// 문장 입력·분석 (VS3). privacy는 [결정 2026-11-08 사용자] 문구 그대로, 나머지는 [초안] 승인 대기
// (docs/sources/vs3_report.md 3절 C).
export const ANALYZE_TEXT = {
  title: '상황을 문장으로 입력',
  label: '상황 설명',
  placeholder:
    '예: 헬스장 1년권을 2026-01-01부터 2026-12-31까지 120만원에 결제했는데, 이사 때문에 2026-03-31에 해지하겠다고 했어요.',
  // [사용자 지시 2026-11-12] 입력창 아래 상시 고지
  privacy:
    '입력한 문장은 외부 AI(Google Gemini 무료 등급)로 전송되며 Google이 서비스 개선에 사용할 수 있습니다. 이름·주소·전화번호·계좌번호는 넣지 마세요.',
  calcNote: '입력한 문장은 저장하지 않습니다. 금액은 AI가 아니라 고시의 계산식대로 코드가 계산합니다.',
  button: '문장에서 항목 찾기',
  analyzing: '찾는 중…',
  masked: '개인정보로 보이는 부분을 가린 뒤 분석했습니다.',
  filled: (n: number) =>
    n > 0
      ? `문장에서 찾은 항목 ${n}개를 아래 폼의 빈칸에 채웠습니다. 값이 맞는지 확인한 뒤 '기준 금액 확인'을 눌러 주세요.`
      : '문장에서 새로 채울 항목을 찾지 못했습니다. 아래 폼에 직접 입력해 주세요.',
  askTitle: '더 필요한 정보',
  unverifiedTitle: '문장에서 확인하지 못한 값',
  conflictTitle: '입력한 값과 문장이 다른 항목',
  confirmTitle: '확인이 필요한 항목',
  confirmNote: '문장에서 이렇게 보입니다. 이 값이면 기준 금액을 계산하지 않으니 맞는지 확인해 주세요.',
  missingNote: '문장에서 찾지 못했습니다. 입력해 주세요.',
  unverifiedNote: '문장의 값을 확인하지 못해 비워 두었습니다. 직접 입력해 주세요.',
  conflictNote: (value: string) => `문장에서는 ${value}(으)로 보입니다. 입력한 값을 그대로 두었습니다.`,
  evidence: (t: string) => `문장: “${t}”`,
  // [승인 2026-11-16] date_year_infer로 연도를 보완한 항목 아래 안내
  yearInferredNote: (year: number) => `문장에 연도가 없어 ${year}년으로 보았습니다. 맞는지 확인해 주세요.`,
  or: '또는 아래 폼에 직접 입력할 수 있습니다.',
}

// [초안] 문장 값 표시용 선택지 이름 (폼의 선택지 문구와 같은 뜻)
export const VALUE_LABEL: Record<string, Record<string, string>> = {
  industry: { fitness: '헬스·피트니스', yoga_pilates: '요가·필라테스', other: '그 외 업종' },
  contract_type: { period: '기간제', session: '횟수제' },
  refund_basis: { period: '기간 기준', session: '횟수 기준', unknown: '모름' },
  termination_cause: { consumer: '내 사정', business: '업체 사정', force_majeure: '불가항력', unknown: '모름' },
}

// ---- 세탁 (VS4, MVP_SPEC 12절) ----
// [초안] 승인 대기 (docs/sources/vs4_report.md 3절). 사유·안내·고지 문구는 서버 응답(display)을 쓴다.

export const ITEM_TAB_LABEL = { gym: '헬스장·요가·필라테스', laundry: '세탁' } as const

export const LAUNDRY_TEXT = {
  lead: '세탁소에 맡긴 옷이 손상되거나 분실됐을 때 소비자분쟁해결기준의 배상 기준 금액을 고시의 계산식대로 보여 드립니다.',
  supported: '지원 범위: 세탁소에 맡긴 세탁물의 손상·분실 (무인세탁소, 세탁 지연, 세트 일부·부속물 손상은 아직 지원하지 않습니다)',
  // [제안 2026-11-15, 승인 대기] R2(set_partial) 켜짐일 때의 지원 범위와 세트 안내
  supportedSetPartial:
    '지원 범위: 세탁소에 맡긴 세탁물의 손상·분실, 세트 의류 일부의 손상·분실 (무인세탁소, 세탁 지연, 부속물 손상은 아직 지원하지 않습니다)',
  // R2 켜짐: 문장에 세트 단서가 있는데 자동으로 채우지 않았을 때 '확인이 필요한 항목'에 더하는 한 줄 [승인 2026-11-16]
  setConfirm: "세트 의류 여부와 손상된 부위 (아래 '세트·부속물'에서 직접 선택)",
  setScopeNote:
    '마고자·조끼·두루마기가 들어간 한복 등 다른 구성의 세트나, 벌마다 가격이 따로 정해진 세트는 이 서비스에서 계산하지 않습니다.',
  placeholder:
    '예: 2025년 11월 1일에 40만원에 산 겨울 정장을 2026년 10월 1일에 세탁소에 맡겼는데 색이 변했어요. 영수증은 있어요.',
  itemsLoadError: '품목 목록을 불러오지 못했습니다. 백엔드가 실행 중인지 확인해 주세요.',
  submit: '기준 금액 확인',
  submitting: '확인 중…',
  amountTitle: '기준 금액',
  ratioLabel: '물품구입가격 × 배상비율',
  // [제안 2026-11-15] R2 배분 결과 (숫자는 엔진 결과 set_share_percent)
  setRatioLabel: (share: number) => `Set 구입가격 × 손상 벌 비율 ${share}% × 배상비율`,
  fallbackLabel: '세탁요금 × 20',
  fallbackTitle: '입증이 어려울 때의 기준 금액 (세탁요금 × 20)',
  range: (min: string, max: string) => `고시에 없는 결정에 따라 ${min}~${max}`,
  lookup: (life: number, ratio: number) => `내용연수 ${life}년 · 배상비율 ${ratio}%`,
  daysText: (n: number) => `사용일수 ${n.toLocaleString('ko-KR')}일`,
  unlistedOption: '표에 맞는 품목이 없음',
  proofHint: '인수증·영수증·결제 내역 등으로 품명·구입가격·구입일을 정할 수 있으면 "예"입니다.',
  dateHint: '사용일수는 구입일 다음 날부터 세탁을 맡긴 날까지 셉니다 (계산은 서버가 합니다).',
  selectionNote: '문장에서 고른 표의 품목(소재·용도)입니다. 맞는지 확인해 주세요.',
  routeNote: '문장에서 이렇게 보입니다. 이 값이면 세탁요금의 20배로 계산하니 맞는지 확인해 주세요.',
}

export const LAUNDRY_FIELD_LABEL: Record<string, string> = {
  service_type: '어디에 맡겼나요',
  damage_type: '피해 종류',
  proof_available: '품명·구입가격·구입일을 입증할 수 있나요',
  item_key: '세탁물 품목 (평균 내용연수표)',
  item_unlisted: '표에 없는 품목',
  variant_key: '소재·용도',
  purchase_price: '구입가격',
  purchase_date: '구입일',
  request_date: '세탁을 맡긴 날',
  laundry_fee: '세탁요금',
  set_type: '세트 의류',
  set_part: '손상·분실된 부분',
  // [제안 2026-11-15] R2 항목 (set_partial_request 질문은 사용자 지시 문구)
  hanbok_kind: '한복 구성',
  damaged_parts: '손상·분실된 벌 (모두 고르세요)',
  set_partial_request: '세탁소에 맡긴 것이 세트 중 일부뿐인가요?',
  receipt_issued: '세탁소에서 인수증을 받았나요',
  manufacturing_cause_claimed: '업체가 원단·제조 불량을 주장하나요',
  attachment_only: '털·칼라·모자 같은 탈부착 부속물만 손상됐나요',
  special_agreement: '배상에 관한 특약이 있나요',
  customer_partial_fault: '업체가 고객에게도 책임이 있다고 하나요',
  wants_damaged_item: '손상된 세탁물을 돌려받고 싶나요',
  no_issue_confirmation: '찾을 때 "이상 없음" 확인서(인수증 서명 포함)를 써 줬나요',
  uncollected: '업체가 오래 찾아가지 않았다고 하나요 (통지 후 30일, 완성 예정일 다음날부터 3개월)',
  provider_offer: '업체가 제시한 배상액',
}

export const LAUNDRY_VALUE_LABEL: Record<string, Record<string, string>> = {
  service_type: { laundry_shop: '세탁소에 맡김', self_laundromat: '무인세탁소(셀프빨래방)', other: '그 외' },
  damage_type: { defect: '하자 (탈색·변색·손상 등)', loss: '분실·소실', other: '그 외 (세탁 지연 등)' },
  set_type: { none: '세트 아님', top_bottom: '상·하의 한 벌', top_mid_bottom: '상·중·하의 한 벌', hanbok: '한복 치마저고리·바지저고리' },
  set_part: { whole: '한 벌 전체', top: '상의', mid: '중의', bottom: '하의' },
  // R2
  hanbok_kind: { chima_jeogori: '치마저고리', baji_jeogori: '바지저고리' },
}

// [제안 2026-11-15] R2 손상 벌 체크박스 이름 (한복: 저고리 = 상의, 치마·바지 = 하의, MVP_SPEC 12.1 [해석])
export const SET_PART_LABEL: Record<string, Record<string, string>> = {
  default: { top: '상의', mid: '중의', bottom: '하의' },
  hanbok: { top: '저고리', bottom: '치마·바지' },
  chima_jeogori: { top: '저고리', bottom: '치마' },
  baji_jeogori: { top: '저고리', bottom: '바지' },
}

// [초안 2026-11-12] 첫 화면 예시 문장 (가상 사례, 누르면 입력창에 채운다)
export const EXAMPLES: Record<Item, readonly string[]> = {
  gym: [
    '헬스장 1년 회원권을 2026년 1월 1일부터 2026년 12월 31일까지 쓰기로 120만원에 계약하고 60만원을 먼저 냈어요. 개인 사정으로 2026년 2월 28일에 해지하겠다고 매장에 말했어요.',
  ],
  laundry: [
    '2025년 11월 1일에 40만원에 산 울 소재 남성 겨울 정장을 2026년 10월 1일에 세탁소에 맡겼는데 색이 변해서 돌아왔어요. 영수증은 있어요.',
  ],
}

// [초안 2026-11-12] 화면 공통 문구
export const APP_TEXT = {
  examplesTitle: '예시 문장 (가상 사례, 누르면 입력창에 채워집니다)',
  disclaimer:
    '이 서비스의 결과는 참고용이며 법률 자문이 아닙니다. 고시는 분쟁 해결의 기준이며, 실제 환급·배상 여부와 금액을 확정하지 않습니다.',
  // 분석 꺼짐(/api/config)일 때 패널 자리 안내 (서버 ANALYZE_DISABLED 문구와 같음)
  analyzeOff: '문장 분석은 지금 쓸 수 없습니다. 아래 입력 폼으로 입력해 주세요',
  survey: '만족도 설문 참여(약 3분)',
  consult1372: '도움이 더 필요하면 1372 소비자상담센터(국번 없이 1372)에 문의해 주세요.',
} as const

// [초안 2026-11-12] 설명·업체용 문안 영역
export const GUIDE_TEXT = {
  title: '설명과 업체용 문안',
  explanationTitle: '설명',
  companyTitle: '업체에 보낼 문안 (사실·기준 요약)',
  copyExplanation: '설명 복사',
  copyCompany: '업체용 문안 복사',
  copied: '복사했습니다.',
  copyFailed: '자동 복사를 하지 못했습니다. 아래 글을 길게 눌러(또는 전체 선택해) 직접 복사해 주세요.',
  loading: '문안을 만드는 중…',
  loadFailed: '설명 문안을 불러오지 못했습니다. 위 결과 카드는 그대로 볼 수 있습니다.',
} as const

// [제안 2026-11-16] 관련 조항 (자동 검색) 영역 (rag 켜짐일 때만). 확인 상태 문구는 사람이 확인한 것으로 읽히지 않게 쓴다
// (verified = 기계 대조, user_checked null = 조항 단위 사용자 대조 기록 없음, 2026-11-16 사용자 조건).
export const CLAUSE_TEXT = {
  title: '관련 조항 (자동 검색)',
  note: '자동 검색한 관련 조항입니다. 금액 계산에는 쓰이지 않고, 계산은 아래 기준표로 합니다.',
  aiPicked: 'AI가 고른 조항',
  none: '검색된 조항이 없습니다.',
  showSource: '원문 보기',
  loading: '원문을 불러오는 중…',
  failed: '원문을 불러오지 못했습니다.',
  retrievedAt: (d: string) => `기준일 ${d}`,
  machinePassed: '자동 대조 통과',
  machineNotPassed: '자동 대조 미완료',
  userNone: '조항 단위 사용자 대조 기록 없음',
  userChecked: '사용자 표본 대조 기록 있음',
  userNotChecked: '사용자 대조 전',
  source: '출처',
} as const

// [제안 2026-11-16] 다음 행동 영역 (next_steps 켜짐일 때만). 제목·항목·채널 문구는 서버 응답 그대로 쓴다.
export const NEXT_STEPS_TEXT = {
  phone: (n: string) => `전화 ${n} (국번 없이)`,
  website: '누리집 열기',
  checkedOn: (d: string) => `확인일 ${d}`,
  needsCheck: '확인 필요',
  checkNote: '체크 표시는 이 화면에만 보이며 저장되지 않습니다.',
  source: '출처',
} as const

// ---- 가전 P2 (MVP_SPEC 13절, ENABLED_FEATURES=appliance일 때만) ----
export const APPLIANCE_TAB_LABEL = '가전'

export const APPLIANCE_TEXT = {
  // [제안 2026-11-15, 사용자 지시 문구] 가전 탭 맨 위 지원 범위
  lead: '품질보증기간이 지난 뒤, 수리용 부품이 없어 수리할 수 없는 경우의 환급액을 계산합니다. TV·냉장고·세탁기·전기청소기·노트북만 지원합니다.',
  // [제안 2026-11-15] 아래는 이번 구현에서 정한 화면 문구 (승인 대기)
  itemsLoadError: '가전 품목 목록을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.',
  unlistedOption: '목록에 없는 품목',
  manufactureHint: '제품 라벨의 제조일(제조연월만 있으면 그 달 말일). 모르면 비워 두세요.',
  certificateHint: '품질보증서에 적힌 품질보증기간·부품보유기간을 확인했다면 "예". 고시 표보다 긴 기간이 적혀 있으면 아래에 입력하세요.',
  submit: '기준 금액 확인',
  submitting: '확인 중…',
  amountTitle: '환급 기준 금액',
  amountLabel: '정액 감가상각 잔여 금액 + 구입가의 10%',
  lookup: (life: number, used: number) => `내용연수 ${life}개월 · 사용 ${used}개월`,
  range: (min: string, max: string) => `고시에 없는 결정에 따라 ${min}~${max}`,
} as const

export const APPLIANCE_FIELD_LABEL: Record<string, string> = {
  item_key: '품목',
  purchase_price: '구입가',
  purchase_date: '구입일 (인도일이 다르면 인도일)',
  request_date: '수리를 맡긴(접수한) 날',
  manufacture_date: '제조일 (선택)',
  parts_unavailable: '업체가 수리용 부품이 없어 수리할 수 없다고 했나요',
  certificate_confirmed: '품질보증서의 기간을 확인했나요',
  certificate_warranty_months: '보증서의 품질보증기간 (개월, 선택)',
  certificate_parts_years: '보증서의 부품보유기간 (년, 선택)',
  provider_offer: '업체가 제시한 환급액',
}

// [제안 2026-11-16] 내 기록 (기능 플래그 local_history, MVP_SPEC 18절). 이 브라우저에만 저장하고 서버로 보내지 않는다.
export const HISTORY_TEXT = {
  open: '내 기록',
  close: '닫기',
  title: '내 기록',
  notice:
    '이 브라우저에만 저장되며 서버로 보내지 않습니다. 기기를 바꾸거나 브라우저 데이터를 지우면 사라집니다. 공용 컴퓨터에서는 저장하지 마세요.',
  unavailable: '이 브라우저에서는 저장을 사용할 수 없습니다.',
  save: '이 결과 저장',
  saved: '이 브라우저에 저장했습니다. 위쪽 "내 기록"에서 볼 수 있습니다.',
  savedTrimmed: (n: number) => `저장했습니다. 최대 20건까지 보관해 가장 오래된 기록 ${n}건을 지웠습니다.`,
  duplicate: '이미 저장되어 있습니다.',
  tooLarge: '저장하기에는 내용이 너무 큽니다.',
  failed: '저장하지 못했습니다.',
  empty: '저장한 기록이 없습니다.',
  count: (n: number) => `${n}건 (최대 20건)`,
  savedHeading: (date: string) => `저장 당시 결과 (${date} 저장)`,
  baseDate: (effective: string, retrieved: string) => `기준 시행일 ${effective}, 원문 확인일 ${retrieved}`,
  staleNote: '저장한 때의 결과입니다. 그 뒤 기준이나 계산 규칙이 바뀌어도 반영되지 않습니다.',
  sentenceTitle: '입력한 문장',
  copySentence: '문장 복사',
  view: '열기',
  hide: '접기',
  remove: '삭제',
  removeLabel: (when: string) => `${when}에 저장한 기록 삭제`,
  viewLabel: (when: string) => `${when}에 저장한 기록 열기`,
  removed: '삭제했습니다.',
  removeFailed: '삭제하지 못했습니다.',
  clearAll: '전체 지우기',
  clearConfirm: '저장한 기록을 모두 지울까요? 되돌릴 수 없습니다.',
  clearYes: '모두 지우기',
  cancel: '취소',
  cleared: '모두 지웠습니다.',
  notCalculated: '계산하지 않음',
  notRenderable: '저장된 결과를 화면에 그릴 수 없어 요약만 보여 드립니다.',
  domain: { gym: '헬스장·요가·필라테스', laundry: '세탁', appliance: '가전' },
} as const

// [제안 2026-11-17] 결과 카드 팝업 (기능 플래그 result_cards). 카드 안의 문구·숫자는 계산 응답·설명 응답 그대로 쓴다.
export const RESULT_CARDS_TEXT = {
  dialogTitle: '계산 결과 카드',
  summary: '요약·주의 안내',
  steps: '계산 과정',
  citations: '근거 조항',
  next: '다음 행동',
  close: '닫기',
  prev: '이전',
  nextCard: '다음',
  reopen: '결과 카드 다시 열기',
  position: (i: number, n: number) => `${i}/${n}`,
} as const
