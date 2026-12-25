import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 국어(공통국어1) 1단원 대화와 토론 (T421) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(협력의 원리·공손성의 원리 격률, 담화 관습, 정책 논제의 필수 쟁점(문제·원인·해결 방안·효과), 논증의 평가 기준과 추론의 오류)는 2022 개정 성취기준 10공국1-01-01·10공국1-01-02로 검토했다. 대화·입론·토론 장면과 해설 「휴대전화, 걷을까 맡길까」는 새로 지은 글이다(해설의 유네스코 2023 세계 교육 현황 보고서 권고는 실제 보고서 내용).
 */
const EXPECTED: Record<string, unknown> = {
  "k.h1.dialogue.coop/c1": [
    "양의 격률"
  ],
  "k.h1.dialogue.coop/c2": [
    "동의의 격률"
  ],
  "k.h1.dialogue.coop/c3": [
    "태도의 격률",
    "태도의격률",
    "태도",
    "방법의 격률",
    "방법의격률"
  ],
  "k.h1.dialogue.coop/p1": [
    "대화가 어긋난 장면을 찾는다",
    "지키지 않은 원리(격률)를 밝힌다",
    "그 원리에 맞게 말을 고쳐 본다"
  ],
  "k.h1.dialogue.coop/p2": [
    [
      "\"바쁘겠지만 시간 괜찮을 때 한번 봐 줄래?\"",
      "요령의 격률"
    ],
    [
      "\"제가 설명을 서툴게 해서 헷갈리셨죠?\"",
      "관용의 격률"
    ],
    [
      "\"발표 자료가 정말 깔끔하다!\"",
      "찬동의 격률"
    ]
  ],
  "k.h1.dialogue.coop/r1": [
    "관련성의 격률"
  ],
  "k.h1.dialogue.coop/r2": [
    "요령의 격률"
  ],
  "k.h1.dialogue.coop/r3": [
    "㉣",
    "㉤"
  ],
  "k.h1.dialogue.coop/a1": [
    "질의 격률"
  ],
  "k.h1.dialogue.coop/a2": [
    "선생님이 보고 싶은 학생들이 많다.",
    "귀여운 동생의 친구가 왔다."
  ],
  "k.h1.dialogue.coop/a3": [
    "찬동의 격률"
  ],
  "k.h1.dialogue.coop/a4": [
    "관계를 해치지 않으려고 돌려 말하는 담화 관습이 있기 때문이다"
  ],
  "k.h1.dialogue.coop/a5": [
    "태도의 격률"
  ],
  "k.h1.dialogue.coop/d1": [
    "날씨가 몹시 나쁘다는 불평"
  ],
  "k.h1.dialogue.coop/d2": [
    "급한 안전 문제를 너무 돌려 말해 상대가 위험을 알아채지 못했다"
  ],
  "k.h1.dialogue.coop/g1-1": [
    [
      "양의 격률",
      "필요한 만큼만"
    ],
    [
      "질의 격률",
      "참이고 근거 있게"
    ],
    [
      "관련성의 격률",
      "목적에 맞는 말"
    ],
    [
      "태도의 격률",
      "분명하고 간결하게"
    ]
  ],
  "k.h1.dialogue.coop/g1-2": [
    "겸양의 격률"
  ],
  "k.h1.dialogue.coop/g1-3": [
    "협력의 원리",
    "협력의원리",
    "협력"
  ],
  "k.h1.dialogue.coop/g2-1": [
    "방 청소는 아직 하지 않았다"
  ],
  "k.h1.dialogue.coop/g2-2": [
    "\"그것도 몰라? 기본이잖아.\"",
    "\"내가 제일 잘했지? 다들 나만 따라 해.\""
  ],
  "k.h1.dialogue.coop/g2-3": [
    "\"그 의견은 비용이 많이 든다는 점이 걱정됩니다. 예산 안에서 할 방법을 함께 찾아보면 좋겠습니다.\""
  ],
  "k.h1.dialogue.coop/g3-1": [
    "세대에 따라 다른 매체 담화 관습(줄임말)을 고려하지 않아서"
  ],
  "k.h1.dialogue.coop/g3-2": [
    "나이로 높임 표현을 정하는 우리말 공동체의 관습과, 나이를 묻지 않는 공동체의 관습이 다를 수 있음을 이해한다"
  ],
  "k.h1.dialogue.coop/g3-3": [
    "관습의 좋은 점은 살리고, 누군가를 소외하거나 상처 주는 관습은 고쳐 나간다"
  ],
  "k.h1.dialogue.stock/c1": [
    "\"학교 매점에서 탄산음료 판매를 금지해야 한다.\""
  ],
  "k.h1.dialogue.stock/c2": [
    "해결 방안"
  ],
  "k.h1.dialogue.stock/c3": [
    "필수쟁점",
    "필수 쟁점"
  ],
  "k.h1.dialogue.stock/p1": [
    "쟁점에 대한 주장을 밝힌다",
    "주장을 받치는 이유를 댄다",
    "확인할 수 있는 근거(자료)를 제시한다"
  ],
  "k.h1.dialogue.stock/p2": [
    [
      "자판기 음료로 당을 너무 많이 먹는 학생이 많다",
      "문제"
    ],
    [
      "학교가 자판기를 두고 있어 손쉽게 사 먹는다",
      "원인"
    ],
    [
      "자판기를 없애고 정수기를 늘리면 된다",
      "해결 방안"
    ],
    [
      "건강 이익이 판매 수익이 줄어드는 손해보다 크다",
      "효과"
    ]
  ],
  "k.h1.dialogue.stock/r1": [
    "급식실 기록의 하루 평균 잔반 양"
  ],
  "k.h1.dialogue.stock/r2": [
    "잔반이 많은 까닭은 배식 방식이 아니라 메뉴의 맛 때문이라는 조사 결과가 있다"
  ],
  "k.h1.dialogue.stock/r3": [
    "자율 배식은 이미 근처 다른 학교들에서 운영하고 있으며,",
    "배식대 하나를 더 두면 시간 안에 운영할 수 있습니다."
  ],
  "k.h1.dialogue.stock/a1": [
    "\"청소년의 스마트폰 사용 시간을 법으로 제한해야 한다.\""
  ],
  "k.h1.dialogue.stock/a2": [
    "효과"
  ],
  "k.h1.dialogue.stock/a3": [
    "교육청이 지난해 발표한 청소년 수면 시간 조사",
    "수면 전문 의사의 인터뷰 기사"
  ],
  "k.h1.dialogue.stock/a4": [
    "필수 쟁점 하나를 증명하지 못했으니 찬성 편이 논제를 증명하지 못한 것이다"
  ],
  "k.h1.dialogue.stock/a5": [
    "근거"
  ],
  "k.h1.dialogue.stock/d1": [
    "가치 논제"
  ],
  "k.h1.dialogue.stock/d2": [
    "쟁점마다 약한 근거를 보완하고 반박에 답할 자료를 갖추려고"
  ],
  "k.h1.dialogue.stock/g1-1": [
    [
      "\"학교 시험을 없애야 한다.\"",
      "정책 논제"
    ],
    [
      "\"인공 지능 그림은 예술인가?\"",
      "가치 논제"
    ],
    [
      "\"이 지역의 미세 먼지는 줄고 있다.\"",
      "사실 논제"
    ]
  ],
  "k.h1.dialogue.stock/g1-2": [
    "찬성 편"
  ],
  "k.h1.dialogue.stock/g1-3": [
    "효과"
  ],
  "k.h1.dialogue.stock/g2-1": [
    "지금은 학교가 전기를 모두 외부에서 사 쓰는 구조라 요금 변동을 그대로 떠안는다.",
    "지금 제도로는 학교가 스스로 전기를 만들 방법이 없다."
  ],
  "k.h1.dialogue.stock/g2-2": [
    "이유와 확인할 수 있는 근거가 없어 증명이 부족하다"
  ],
  "k.h1.dialogue.stock/g2-3": [
    "찬성 편이 네 필수 쟁점을 어떻게 증명했는지 정리한다",
    "쟁점마다 근거가 정확하고 충분한지 따진다",
    "가장 약한 쟁점을 골라 반박 논증을 세운다"
  ],
  "k.h1.dialogue.stock/g3-1": [
    "문제는 인정하되 다른 해결 방안이 더 낫다며 해결 방안과 효과를 겨눈다"
  ],
  "k.h1.dialogue.stock/g3-2": [
    "자료의 범위가 좁고 기간이 짧아 문제가 심각하다는 것을 보여 주기에 충분하지 않다"
  ],
  "k.h1.dialogue.stock/g3-3": [
    "아니다. 찬성 편의 필수 쟁점 하나만 무너뜨려도 되고, 대안은 전략으로 낼 수 있다"
  ],
  "k.h1.dialogue.judge/c1": [
    "성급한 일반화"
  ],
  "k.h1.dialogue.judge/c2": [
    "정확성"
  ],
  "k.h1.dialogue.judge/c3": [
    "허수아비 공격",
    "허수아비공격",
    "허수아비"
  ],
  "k.h1.dialogue.judge/p1": [
    "상대의 주장과 근거를 듣고 정리한다",
    "관련성·정확성·충분성과 오류를 따진다",
    "반대 신문으로 허점을 확인한다",
    "반박으로 문제점을 밝히고 우리 편을 보강한다"
  ],
  "k.h1.dialogue.judge/p2": [
    [
      "\"게임을 줄이자는 건 결국 아이들한테서 놀 권리를 빼앗자는 거죠?\"",
      "허수아비 공격"
    ],
    [
      "\"찬성하지 않으면 학교 안전에 관심이 없는 거예요.\"",
      "흑백 논리"
    ],
    [
      "\"새 교장 선생님이 오신 뒤로 비가 자주 와요. 교장 선생님 때문이에요.\"",
      "잘못된 인과"
    ]
  ],
  "k.h1.dialogue.judge/r1": [
    "전교생 600명 가운데 540명이 응답해 우리 학교 학생의 생각을 보여 주기에 충분한 편이다"
  ],
  "k.h1.dialogue.judge/r2": [
    "허수아비 공격"
  ],
  "k.h1.dialogue.judge/r3": [
    "㉡",
    "㉣",
    "㉤"
  ],
  "k.h1.dialogue.judge/a1": [
    "먼저 일어난 일을 원인으로 단정한 잘못된 인과의 오류가 있다"
  ],
  "k.h1.dialogue.judge/a2": [
    "\"그분은 어떤 분야의 전문가이고, 그 말은 어떤 연구에서 나왔나요?\""
  ],
  "k.h1.dialogue.judge/a3": [
    "\"상대편 대표는 지난번에도 틀렸으니 이번 말도 믿을 수 없습니다.\"",
    "\"찬성하지 않는 사람은 환경을 생각하지 않는 사람입니다.\""
  ],
  "k.h1.dialogue.judge/a4": [
    "우리 편 논증의 약점과 상대 논증에서 배울 점을 함께 적어 본다"
  ],
  "k.h1.dialogue.judge/a5": [
    "인신공격",
    "인신 공격"
  ],
  "k.h1.dialogue.judge/d1": [
    "연역 추론"
  ],
  "k.h1.dialogue.judge/d2": [
    "쟁점마다 근거의 타당성과 반박의 적절성을 견주어 더 설득력 있게 증명한 편"
  ],
  "k.h1.dialogue.judge/g1-1": [
    [
      "관련성",
      "근거가 주장을 뒷받침하는가"
    ],
    [
      "정확성",
      "근거가 사실이며 최신인가"
    ],
    [
      "충분성",
      "근거의 양과 범위가 넉넉한가"
    ],
    [
      "신뢰성",
      "출처를 믿을 만한가"
    ]
  ],
  "k.h1.dialogue.judge/g1-2": [
    "흑백 논리"
  ],
  "k.h1.dialogue.judge/g1-3": [
    "성급한 일반화",
    "성급한일반화",
    "성급한"
  ],
  "k.h1.dialogue.judge/g2-1": [
    "조사 대상에 따른 근거의 신뢰성"
  ],
  "k.h1.dialogue.judge/g2-2": [
    "자전거는 19세기 유럽에서 발명되었다.",
    "유명 연예인이 자전거 타기를 즐긴다."
  ],
  "k.h1.dialogue.judge/g2-3": [
    "뉴스에 자주 나온다는 것만으로 전체 청소년을 단정해 성급한 일반화이며, 실제 통계를 확인해야 한다"
  ],
  "k.h1.dialogue.judge/g3-1": [
    "필수 쟁점인 해결 방안이 무너졌으니 반대 편이 더 설득력 있게 증명했다고 볼 수 있다"
  ],
  "k.h1.dialogue.judge/g3-2": [
    "오류를 인정하고, 다른 근거로 주장을 보완하거나 그 쟁점의 비중을 다시 따진다"
  ],
  "k.h1.dialogue.judge/g3-3": [
    "다수결은 결정 방법일 뿐, 결정 내용이 옳은지는 근거로 따로 따져야 한다"
  ],
  "k.h1.dialogue.judge/g4-1": [
    "㉠",
    "㉢"
  ],
  "k.h1.dialogue.judge/g4-2": [
    "상대편은 저희가 모든 게임을 금지하자고 했다고 말했습니다.",
    "저희는 평일 밤 11시 이후 게임 접속만 제한하자고 했습니다.",
    "그러므로 상대편의 반박은 저희 주장에 대한 반박이 아닙니다.",
    "저희 주장 그대로를 반박해 주시기 바랍니다."
  ],
  "k.h1.dialogue.judge/g4-3": [
    "수거 말고도 그 시기에 바뀐 다른 요인(새 수업 방식, 시험 기간 등)이 있는지 확인해야 인과 관계를 말할 수 있고, 학생 쪽 자료도 함께 보면 충분성이 높아진다"
  ],
  "k.h1.dialogue.theme/c1": [
    "유네스코"
  ],
  "k.h1.dialogue.theme/c2": [
    "연습"
  ],
  "k.h1.dialogue.theme/p1": [
    "학교가 휴대전화를 일괄 수거해야 할까, 학생 스스로 조절하게 해야 할까?"
  ],
  "k.h1.dialogue.theme/p2": [
    [
      "지민",
      "알림 뒤 다시 집중하기까지 시간이 걸리고 몰래 보는 친구가 생긴다"
    ],
    [
      "태오",
      "곧 성인이 될 고등학생은 스스로 조절하는 연습이 필요하다"
    ]
  ],
  "k.h1.dialogue.theme/r1": [
    "반대로, 휴대전화를 스스로 조절하는 힘은 금지가 아니라 연습으로 길러진다는 주장도 있다. 수업 중에는 가방에 넣어 두고 쉬는 시간에는 쓰게 하는 등, 학생과 교사가 함께 규칙을 정한 학교도 있다."
  ],
  "k.h1.dialogue.theme/r2": [
    "수업 집중을 지키면서 학생이 스스로 조절하는 힘도 기르려면 어떤 규칙이 좋을까?"
  ],
  "k.h1.ut.dialogue/r1-01": [
    "양의 격률"
  ],
  "k.h1.ut.dialogue/r1-02": [
    "요령의 격률"
  ],
  "k.h1.ut.dialogue/r1-03": [
    "발표자의 말솜씨"
  ],
  "k.h1.ut.dialogue/r1-04": [
    "정책 논제"
  ],
  "k.h1.ut.dialogue/r1-05": [
    "인신공격",
    "인신 공격"
  ],
  "k.h1.ut.dialogue/r1-06": [
    "신뢰성"
  ],
  "k.h1.ut.dialogue/r1-07": [
    "담화 관습"
  ],
  "k.h1.ut.dialogue/r1-08": [
    "흑백 논리"
  ],
  "k.h1.ut.dialogue/r1-09": [
    "양의 격률"
  ],
  "k.h1.ut.dialogue/r1-10": [
    "\"바쁘시면 내일 여쭤봐도 될까요?\"",
    "\"제가 자료를 늦게 드려서 일정이 밀렸네요.\""
  ],
  "k.h1.ut.dialogue/r1-11": [
    [
      "등굣길 사고 위험이 크다",
      "문제"
    ],
    [
      "지금은 신호 없이 운전자 양보에만 맡긴다",
      "원인"
    ],
    [
      "신호등 설치 예산과 위치가 확보돼 있다",
      "해결 방안"
    ]
  ],
  "k.h1.ut.dialogue/r1-12": [
    "잘못된 인과",
    "잘못된인과",
    "잘못된"
  ],
  "k.h1.ut.dialogue/r1-13": [
    "상대편 주장을 정리한다",
    "근거의 문제점을 밝힌다",
    "우리 편 자료로 보강한다"
  ],
  "k.h1.ut.dialogue/r1-14": [
    "\"그 통계는 어느 기관이 언제 낸 것인가요?\""
  ],
  "k.h1.ut.dialogue/r1-15": [
    "해결 방안"
  ],
  "k.h1.ut.dialogue/r1-16": [
    "점심시간 매점 줄이 길어 수업에 늦는 학생이 많다는 학생회 조사",
    "방과 후 활동 학생들이 저녁을 먹을 곳이 없다는 설문"
  ],
  "k.h1.ut.dialogue/r1-17": [
    "허수아비 공격"
  ],
  "k.h1.ut.dialogue/r1-18": [
    [
      "\"결론부터 말하면 내일 3시야.\"",
      "태도의 격률"
    ],
    [
      "\"확실하지 않으니 확인해 보고 알려 줄게.\"",
      "질의 격률"
    ],
    [
      "\"네 생각이 맞아. 나도 그 부분은 같아.\"",
      "동의의 격률"
    ]
  ],
  "k.h1.ut.dialogue/r1-19": [
    "논제를 증명하지 못했다"
  ],
  "k.h1.ut.dialogue/r1-20": [
    "상대 주장과 근거를 정리한다",
    "근거와 추론을 따진다",
    "반대 신문으로 허점을 확인한다",
    "반박한다"
  ],
  "k.h1.ut.dialogue/r1-21": [
    "발표 내용은 아쉬웠을 수 있다"
  ],
  "k.h1.ut.dialogue/r1-22": [
    "보관소를 지으면 도난이 줄어 학생 부담이 줄어든다.",
    "공사비보다 줄어드는 도난·수리비가 크다는 계산이 있다."
  ],
  "k.h1.ut.dialogue/r1-23": [
    "연역 추론",
    "연역추론",
    "연역"
  ],
  "k.h1.ut.dialogue/r1-24": [
    "찬성 비율은 결정의 근거가 될 수 있지만, 정책이 옳은지는 효과와 부작용 같은 근거로 따로 따져야 한다"
  ],
  "k.h1.ut.dialogue/r1-25": [
    [
      "\"그 사례는 한 학교뿐이라 전체를 말하기 어렵습니다.\"",
      "충분성 지적"
    ],
    [
      "\"그 자료는 7년 전 것입니다.\"",
      "정확성 지적"
    ],
    [
      "\"그 연구는 업체가 돈을 대서 했습니다.\"",
      "신뢰성 지적"
    ]
  ],
  "k.h1.ut.dialogue/r2-01": [
    "질의 격률"
  ],
  "k.h1.ut.dialogue/r2-02": [
    "겸양의 격률"
  ],
  "k.h1.ut.dialogue/r2-03": [
    "원인"
  ],
  "k.h1.ut.dialogue/r2-04": [
    "가치 논제"
  ],
  "k.h1.ut.dialogue/r2-05": [
    "성급한 일반화",
    "성급한일반화",
    "성급한"
  ],
  "k.h1.ut.dialogue/r2-06": [
    "충분성"
  ],
  "k.h1.ut.dialogue/r2-07": [
    "동의의 격률"
  ],
  "k.h1.ut.dialogue/r2-08": [
    "찬성 편"
  ],
  "k.h1.ut.dialogue/r2-09": [
    "관련성의 격률"
  ],
  "k.h1.ut.dialogue/r2-10": [
    "\"그거 거기 갖다 놔.\"",
    "\"나중에 시간 될 때 그거 하자.\""
  ],
  "k.h1.ut.dialogue/r2-11": [
    [
      "\"그 문제는 생각만큼 심각하지 않습니다.\"",
      "문제"
    ],
    [
      "\"그 방안은 실행할 인력이 없습니다.\"",
      "해결 방안"
    ],
    [
      "\"얻는 이익보다 부작용이 큽니다.\"",
      "효과"
    ]
  ],
  "k.h1.ut.dialogue/r2-12": [
    "허수아비 공격",
    "허수아비공격",
    "허수아비"
  ],
  "k.h1.ut.dialogue/r2-13": [
    "어긋난 장면을 찾는다",
    "지키지 않은 원리를 밝힌다",
    "원리에 맞게 고쳐 말한다"
  ],
  "k.h1.ut.dialogue/r2-14": [
    "\"그 전문가는 어느 분야를 연구하나요?\""
  ],
  "k.h1.ut.dialogue/r2-15": [
    "주장 → 이유 → 근거"
  ],
  "k.h1.ut.dialogue/r2-16": [
    "통계청이 발표한 청소년 독서량 조사",
    "도서관 대출 기록"
  ],
  "k.h1.ut.dialogue/r2-17": [
    "흑백 논리"
  ],
  "k.h1.ut.dialogue/r2-18": [
    [
      "\"내가 작게 말해서 못 들었지?\"",
      "관용의 격률"
    ],
    [
      "\"정리를 정말 꼼꼼하게 했구나.\"",
      "찬동의 격률"
    ],
    [
      "\"괜찮으면 잠깐만 도와줄래?\"",
      "요령의 격률"
    ]
  ],
  "k.h1.ut.dialogue/r2-19": [
    "지역마다 다른 말투를 존중한다"
  ],
  "k.h1.ut.dialogue/r2-20": [
    "문제",
    "원인",
    "해결 방안",
    "효과"
  ],
  "k.h1.ut.dialogue/r2-21": [
    "다른 요인을 따지지 않고 앞뒤 사건을 원인으로 묶은 잘못된 인과다"
  ],
  "k.h1.ut.dialogue/r2-22": [
    "\"저는 이렇게 생각합니다. 첫째…\"",
    "\"상대편은 늘 과장하잖아요?\""
  ],
  "k.h1.ut.dialogue/r2-23": [
    "필수 쟁점",
    "필수쟁점",
    "필수"
  ],
  "k.h1.ut.dialogue/r2-24": [
    "해결 방안과 효과 쟁점을 겨누어 찬성 편 방안의 필요성을 흔드는 전략이다"
  ],
  "k.h1.ut.dialogue/r2-25": [
    [
      "물은 것과 상관없는 게임 이야기를 했다",
      "관련성의 격률"
    ],
    [
      "확인하지 않은 소문을 사실처럼 전했다",
      "질의 격률"
    ],
    [
      "같은 점은 말하지 않고 다른 점만 내세우며 바로 반대했다",
      "동의의 격률"
    ]
  ],
  "k.h1.ut.dialogue/r3-01": [
    "관련성의 격률"
  ],
  "k.h1.ut.dialogue/r3-02": [
    "찬동의 격률"
  ],
  "k.h1.ut.dialogue/r3-03": [
    "효과"
  ],
  "k.h1.ut.dialogue/r3-04": [
    "사실 논제"
  ],
  "k.h1.ut.dialogue/r3-05": [
    "흑백 논리",
    "흑백논리",
    "흑백"
  ],
  "k.h1.ut.dialogue/r3-06": [
    "정확성"
  ],
  "k.h1.ut.dialogue/r3-07": [
    "관용의 격률"
  ],
  "k.h1.ut.dialogue/r3-08": [
    "반대 신문"
  ],
  "k.h1.ut.dialogue/r3-09": [
    "양의 격률"
  ],
  "k.h1.ut.dialogue/r3-10": [
    "\"이것도 못 풀어? 쉬운데.\"",
    "\"역시 내가 최고지.\""
  ],
  "k.h1.ut.dialogue/r3-11": [
    [
      "주말에 공부할 곳이 없는 학생이 많다",
      "문제"
    ],
    [
      "지금은 주말 근무 인력을 두지 않는 운영 규정 때문이다",
      "원인"
    ],
    [
      "늘어나는 운영비보다 학습 기회의 이익이 크다",
      "효과"
    ]
  ],
  "k.h1.ut.dialogue/r3-12": [
    "근거"
  ],
  "k.h1.ut.dialogue/r3-13": [
    "주장을 밝힌다",
    "이유를 댄다",
    "근거 자료를 제시한다"
  ],
  "k.h1.ut.dialogue/r3-14": [
    "\"상대편 자료는 한 반만 조사해 전교생의 생각을 말하기 어렵습니다.\""
  ],
  "k.h1.ut.dialogue/r3-15": [
    "\"청소년 게임 이용 시간을 제한하는 법을 만들어야 한다.\""
  ],
  "k.h1.ut.dialogue/r3-16": [
    "공기 청정기 광고 모델의 인기",
    "공기 청정기의 발명 연도"
  ],
  "k.h1.ut.dialogue/r3-17": [
    "인신공격"
  ],
  "k.h1.ut.dialogue/r3-18": [
    [
      "\"그 사람 거기서 그거 했대.\"",
      "태도의 격률"
    ],
    [
      "\"확인은 안 했지만 내일 휴교래.\"",
      "질의 격률"
    ],
    [
      "\"너 같은 애가 뭘 알아?\"",
      "찬동의 격률"
    ]
  ],
  "k.h1.ut.dialogue/r3-19": [
    "아니다. 찬성 편의 필수 쟁점 하나만 무너뜨려도 된다"
  ],
  "k.h1.ut.dialogue/r3-20": [
    "상대편은 저희가 축제를 없애자고 했다고 말했습니다.",
    "저희는 축제 기간을 하루 줄이자고 했습니다.",
    "그러니 저희 주장 그대로를 반박해 주십시오."
  ],
  "k.h1.ut.dialogue/r3-21": [
    "공동체에서 웃어른께 쓰는 말에 대한 담화 관습을 고려한 것이다"
  ],
  "k.h1.ut.dialogue/r3-22": [
    "지금 급식 규정에는 식단을 하나만 짜게 되어 있다.",
    "한 가지 식단만 제공하는 지금 방식으로는 채식 학생의 영양을 챙길 수 없다."
  ],
  "k.h1.ut.dialogue/r3-23": [
    "귀납 추론",
    "귀납추론",
    "귀납"
  ],
  "k.h1.ut.dialogue/r3-24": [
    "회사가 낸 자료라 신뢰성을 따져야 하고, 앱 말고 다른 요인이 있는지 확인해야 인과를 말할 수 있다"
  ],
  "k.h1.ut.dialogue/r3-25": [
    [
      "입론",
      "쟁점별로 주장과 근거를 세운다"
    ],
    [
      "반대 신문",
      "질문으로 상대 근거의 허점을 확인한다"
    ],
    [
      "반박",
      "문제점을 밝히고 우리 편을 보강한다"
    ]
  ]
};

type Value = string[] | string[][];
function value(p: Problem): Value | null {
  const a = p.answer;
  switch (a.kind) {
    case "choice":
      return a.correct.map((i) => a.options[i]);
    case "text":
      return a.accept;
    case "highlight":
      return a.correct.map((i) => a.sentences[i]);
    case "order":
      return a.correct.map((i) => a.items[i]);
    case "match":
      return a.left.map((l, i) => [l, a.right[a.correct[i]]]);
    default:
      return null;
  }
}

const nodeIds = ["k.h1.dialogue.coop", "k.h1.dialogue.stock", "k.h1.dialogue.judge", "k.h1.dialogue.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h1.ut.dialogue");
if (!ut) throw new Error("k.h1.ut.dialogue 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 국어(공통국어1) 1단원 대화와 토론 (T421) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(EXPECTED[key], `${key} 정답 표`).toBeDefined();
    expect(value(p)).toEqual(EXPECTED[key]);
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });

  it("단원 평가는 3회 75문항", () => {
    expect(ut.rounds.flatMap((r) => r.problems).length).toBe(75);
  });
});
