import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(독서와 작문) 7단원 평가하며 읽고 고쳐 쓰기 (T435) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(내용·관점·표현 평가와 사회·문화적 이념, 내용 조직 방법과 표현 전략, 고쳐 쓰기의 원리·수준·점검 기준)는 2022 개정 성취기준 12독작01-04·05·06과 독서·작문 교과의 일반적 설명으로 검토했다. 기사·칼럼·설명문·초고·평가 기록·해설은 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.revise.evaluate/c1": [
    "관점 평가"
  ],
  "k.h2.revise.evaluate/c2": [
    "사회·문화적 이념"
  ],
  "k.h2.revise.evaluate/c3": [
    "표현",
    "표현 평가"
  ],
  "k.h2.revise.evaluate/p1": [
    [
      "[가]",
      "개발의 기대를 앞세운 관점"
    ],
    [
      "[나]",
      "상인의 처지를 앞세운 관점"
    ],
    [
      "[라]",
      "'발전은 곧 높은 건물'이라는 생각이 깔림"
    ]
  ],
  "k.h2.revise.evaluate/p2": [
    "서로 다른 낱말을 골라 썼다"
  ],
  "k.h2.revise.evaluate/r1": [
    "집안일은 엄마가 맡는다는 생각"
  ],
  "k.h2.revise.evaluate/r2": [
    "[라] 광고를 볼 때 '무엇을 팔려 하는가'와 함께 '무엇을 당연하게 여기게 하는가'를 물어야 하는 까닭이다."
  ],
  "k.h2.revise.evaluate/r3": [
    "의도는 세제 판매, 이념은 집안일의 성 역할"
  ],
  "k.h2.revise.evaluate/a1": [
    "'괴물 같은 신종 바이러스가 덮쳤다'",
    "'모든 십 대는 휴대 전화 중독이다'"
  ],
  "k.h2.revise.evaluate/a2": [
    "일자리 부족 같은 다른 관점은 살폈는가?"
  ],
  "k.h2.revise.evaluate/a3": [
    "이 글로 독자에게 무엇을 하게 하려는가?"
  ],
  "k.h2.revise.evaluate/a4": [
    "글의 내용과 관점을 정확히 파악한다",
    "기준을 세워 내용·관점·표현을 따진다",
    "평가 결과를 바탕으로 나의 생각을 정리한다"
  ],
  "k.h2.revise.evaluate/a5": [
    "선택",
    "낱말 선택",
    "어휘 선택"
  ],
  "k.h2.revise.evaluate/d1": [
    "여러 관점의 글을 견주어 읽는다"
  ],
  "k.h2.revise.evaluate/d2": [
    "여러 사람의 처지를 하나로 묶어 일반화했다"
  ],
  "k.h2.revise.evaluate/g1-1": [
    [
      "내용 평가",
      "정보가 정확하고 근거가 알맞은가"
    ],
    [
      "관점 평가",
      "어떤 입장에서 보며 빠진 관점은 무엇인가"
    ],
    [
      "표현 평가",
      "낱말과 표현이 치우치지 않았나"
    ]
  ],
  "k.h2.revise.evaluate/g1-2": [
    "당연해 보이던 생각을 다시 보려고"
  ],
  "k.h2.revise.evaluate/g1-3": [
    "관점",
    "시각",
    "입장"
  ],
  "k.h2.revise.evaluate/g2-1": [
    "앞 문장은 감정을 부추기는 표현을 썼다"
  ],
  "k.h2.revise.evaluate/g2-2": [
    "'요즘 아이들은 다 버릇이 없다'",
    "'그 동네 사람들은 하나같이 불친절하다'"
  ],
  "k.h2.revise.evaluate/g2-3": [
    "같은 상황을 서로 다른 관점으로 그렸다"
  ],
  "k.h2.revise.evaluate/g3-1": [
    "남자다움을 한 가지 모습으로 정해 놓은 생각"
  ],
  "k.h2.revise.evaluate/g3-2": [
    "자연은 개발해야 가치가 생긴다고 보는 관점이다"
  ],
  "k.h2.revise.evaluate/g3-3": [
    "글의 주장과 근거를 파악한다",
    "글이 당연하게 여기는 생각을 찾아 문장으로 적는다",
    "그 생각이 누구에게 이롭고 누구를 빠뜨리는지 따진다"
  ],
  "k.h2.revise.evaluate/g4-1": [
    "후원 관계가 결과 해석에 영향을 주었을 수 있다"
  ],
  "k.h2.revise.evaluate/g4-2": [
    "'반대하는 일부 주민의 억지 주장'",
    "'모두가 손꼽아 기다린 공원'"
  ],
  "k.h2.revise.evaluate/g4-3": [
    "제목에서 관점을 읽고 사실을 견준다"
  ],
  "k.h2.revise.strategy/c1": [
    "비교·대조"
  ],
  "k.h2.revise.strategy/c2": [
    "비유"
  ],
  "k.h2.revise.strategy/c3": [
    "정의",
    "정의·예시",
    "정의 예시",
    "정의와 예시"
  ],
  "k.h2.revise.strategy/p1": [
    [
      "[가]",
      "정의·예시"
    ],
    [
      "[나]",
      "구분"
    ],
    [
      "[다]",
      "원인·결과"
    ]
  ],
  "k.h2.revise.strategy/p2": [
    "질문 던지기로 독자가 함께 생각하게 한다"
  ],
  "k.h2.revise.strategy/r1": [
    "일화 제시"
  ],
  "k.h2.revise.strategy/r2": [
    "[나] 이 마을 아이 한 명이 한 해 동안 물을 긷는 데 쓴 시간을 모두 합치면 365시간, 꼬박 보름이 넘는다."
  ],
  "k.h2.revise.strategy/r3": [
    "공감을 이끌어 문제에 관심을 갖게 한다"
  ],
  "k.h2.revise.strategy/a1": [
    "출처를 밝힌 전문가의 말 인용",
    "정확한 수치 제시"
  ],
  "k.h2.revise.strategy/a2": [
    "비교·대조"
  ],
  "k.h2.revise.strategy/a3": [
    "문제·해결"
  ],
  "k.h2.revise.strategy/a4": [
    "좋은 글을 읽으며 조직 방법과 표현 전략을 메모한다",
    "내 글의 목적과 독자에 맞는 전략을 고른다",
    "고른 전략으로 쓴 뒤 효과가 있었는지 점검한다"
  ],
  "k.h2.revise.strategy/a5": [
    "분류"
  ],
  "k.h2.revise.strategy/d1": [
    "글의 목적과 예상 독자"
  ],
  "k.h2.revise.strategy/d2": [
    "인상은 강하지만 주장을 믿기 어렵다"
  ],
  "k.h2.revise.strategy/g1-1": [
    [
      "시간 순서",
      "일이 일어난 차례대로"
    ],
    [
      "원인·결과",
      "까닭과 그로 생긴 일로"
    ],
    [
      "분류",
      "하위 대상을 상위 묶음으로 모아"
    ]
  ],
  "k.h2.revise.strategy/g1-2": [
    "구분"
  ],
  "k.h2.revise.strategy/g1-3": [
    "수치",
    "수치 제시",
    "통계",
    "통계 제시"
  ],
  "k.h2.revise.strategy/g2-1": [
    "\"오늘 버린 컵은 어디로 갈까요?\""
  ],
  "k.h2.revise.strategy/g2-2": [
    "어려운 용어를 정의하고 쉬운 비유를 든다",
    "구체적인 예를 들어 설명한다"
  ],
  "k.h2.revise.strategy/g2-3": [
    "일화 제시로 공감을 이끈다"
  ],
  "k.h2.revise.strategy/g3-1": [
    "시장의 문제를 밝히고 해결 방안을 제시한다"
  ],
  "k.h2.revise.strategy/g3-2": [
    "두 대상과 견줄 기준을 소개한다",
    "두 대상의 공통점을 밝힌다",
    "공통점에 이어 차이점을 밝힌다"
  ],
  "k.h2.revise.strategy/g3-3": [
    "첫 문단의 질문에 끝 문단에서 답하며 마무리한다"
  ],
  "k.h2.revise.revise/c1": [
    "삭제"
  ],
  "k.h2.revise.revise/c2": [
    "글 전체의 주제와 짜임"
  ],
  "k.h2.revise.revise/c3": [
    "군더더기",
    "중복",
    "중복 표현",
    "겹말"
  ],
  "k.h2.revise.revise/p1": [
    [
      "[가]",
      "주장을 뒷받침할 근거를 첨가한다"
    ],
    [
      "[나]",
      "주제와 상관없어 삭제한다"
    ],
    [
      "[다]",
      "주어와 서술어 호응을 고친다"
    ]
  ],
  "k.h2.revise.revise/p2": [
    "나는 학생 의견을 묻는 설문을 해야 한다고 생각한다"
  ],
  "k.h2.revise.revise/r1": [
    [
      "하윤",
      "근거 첨가"
    ],
    [
      "도현",
      "중의적인 문장 대체"
    ],
    [
      "서아",
      "문단 재구성"
    ]
  ],
  "k.h2.revise.revise/r2": [
    "[다] 도현: \"'키가 큰 동생의 친구가 사서이다'라는 문장은 키 큰 사람이 동생인지 친구인지 헷갈려.\""
  ],
  "k.h2.revise.revise/r3": [
    "키가 큰 사람은 친구이다"
  ],
  "k.h2.revise.revise/a1": [
    "나는 어릴 때 바닷가에 자주 놀러 갔다",
    "요즘 새로 나온 과자가 정말 맛있다"
  ],
  "k.h2.revise.revise/a2": [
    "'미리'와 '예약'의 뜻이 겹친다"
  ],
  "k.h2.revise.revise/a3": [
    "큰 짜임부터 고쳐야 다듬은 문장이 헛되지 않는다"
  ],
  "k.h2.revise.revise/a4": [
    "글 전체의 주제와 짜임을 살핀다",
    "문단의 중심 내용과 통일성을 살핀다",
    "문장의 호응과 중의성을 고친다",
    "낱말과 맞춤법을 다듬는다"
  ],
  "k.h2.revise.revise/a5": [
    "재구성"
  ],
  "k.h2.revise.revise/d1": [
    "필자가 놓친 오해나 빈틈을 찾으려고"
  ],
  "k.h2.revise.revise/d2": [
    "글의 짜임과 근거는 점검하지 않았다"
  ],
  "k.h2.revise.revise/g1-1": [
    [
      "첨가",
      "빠진 근거를 더한다"
    ],
    [
      "삭제",
      "주제와 상관없는 문장을 뺀다"
    ],
    [
      "대체",
      "알맞지 않은 낱말을 바꾼다"
    ]
  ],
  "k.h2.revise.revise/g1-2": [
    "내 꿈은 과학자가 되는 것이다"
  ],
  "k.h2.revise.revise/g1-3": [
    "통일성"
  ],
  "k.h2.revise.revise/g2-1": [
    "아름다운 것이 그녀인지 목소리인지 헷갈려서"
  ],
  "k.h2.revise.revise/g2-2": [
    "역전 앞",
    "지난 과거"
  ],
  "k.h2.revise.revise/g2-3": [
    "시간 표현과 서술어의 시제가 맞지 않는다"
  ],
  "k.h2.revise.revise/g3-1": [
    "예상 반론과 그에 대한 답을 첨가한다"
  ],
  "k.h2.revise.revise/g3-2": [
    "친구에게 글을 읽고 의견을 적어 달라고 한다",
    "친구의 의견 가운데 받아들일 것을 고른다",
    "고른 의견을 반영해 고쳐 쓴다"
  ],
  "k.h2.revise.revise/g3-3": [
    "고친 부분이 더 나아졌는지 확인하려고"
  ],
  "k.h2.revise.theme/c1": [
    "소수 의견을 말하기 어려워진다"
  ],
  "k.h2.revise.theme/c2": [
    "개인",
    "개인 정보",
    "개인정보"
  ],
  "k.h2.revise.theme/p1": [
    "서로 다른 경험에서 다른 걱정을 해서"
  ],
  "k.h2.revise.theme/p2": [
    [
      "준서",
      "악성 댓글로 받는 상처"
    ],
    [
      "예린",
      "실명 비판에 따르는 두려움"
    ]
  ],
  "k.h2.revise.theme/r1": [
    "반대하는 쪽은 실명이 드러나면 보복이 두려워 정당한 비판이나 소수 의견을 말하기 어려워진다고 본다. 개인 정보가 새어 나갈 위험도 걱정한다. 우리나라에서도 비슷한 제도가 시행되다가 표현의 자유를 지나치게 막는다는 판단으로 없어진 적이 있다."
  ],
  "k.h2.revise.theme/r2": [
    "신고 제도 강화 같은 다른 방안도 있다"
  ],
  "k.h2.ut.revise/r1-01": [
    "내용 평가"
  ],
  "k.h2.ut.revise/r1-02": [
    "비유"
  ],
  "k.h2.ut.revise/r1-03": [
    "첨가"
  ],
  "k.h2.ut.revise/r1-04": [
    "시간",
    "시간 순서",
    "시간적 순서"
  ],
  "k.h2.ut.revise/r1-05": [
    "사회·문화적 이념"
  ],
  "k.h2.ut.revise/r1-06": [
    "원인·결과"
  ],
  "k.h2.ut.revise/r1-07": [
    "큰 짜임을 고친 뒤 마지막에"
  ],
  "k.h2.ut.revise/r1-08": [
    "중의성"
  ],
  "k.h2.ut.revise/r1-09": [
    "'혈세 낭비의 상징'",
    "'주민 모두의 숙원이 드디어 풀렸다'"
  ],
  "k.h2.ut.revise/r1-10": [
    "뒤 문장이 과장된 표현으로 인상을 키웠다"
  ],
  "k.h2.ut.revise/r1-11": [
    "독자의 관심을 끌어 생각하게 한다"
  ],
  "k.h2.ut.revise/r1-12": [
    "점검표로 글을 점검해 문제를 찾는다",
    "첨가·삭제·대체·재구성으로 고친다",
    "고친 글을 다시 읽어 확인한다"
  ],
  "k.h2.ut.revise/r1-13": [
    "누가 누구를 보고 싶은지 두 가지로 읽혀서"
  ],
  "k.h2.ut.revise/r1-14": [
    "삭제"
  ],
  "k.h2.ut.revise/r1-15": [
    "쉬운 비유와 친근한 예"
  ],
  "k.h2.ut.revise/r1-16": [
    "피해를 본 주민의 관점이 빠지지 않았는가"
  ],
  "k.h2.ut.revise/r1-17": [
    "공간 순서"
  ],
  "k.h2.ut.revise/r1-18": [
    [
      "첨가",
      "주장에 통계 근거를 더했다"
    ],
    [
      "대체",
      "'엄청 많다'를 '전체의 80%'로 바꿨다"
    ],
    [
      "재구성",
      "결론 문단을 맨 앞으로 옮겼다"
    ]
  ],
  "k.h2.ut.revise/r1-19": [
    "조사에 맞게 범위를 좁혀 바꾼다"
  ],
  "k.h2.ut.revise/r1-20": [
    "목적에 맞는 짜임과 전략"
  ],
  "k.h2.ut.revise/r1-21": [
    "성공을 특정 소비로 정의하는 이념이 깔렸다"
  ],
  "k.h2.ut.revise/r1-22": [
    "출처를 밝힌 통계를 첨가한다",
    "예상 반론에 대한 답을 첨가한다"
  ],
  "k.h2.ut.revise/r1-23": [
    "문제와 원인을 밝히고 해결책을 낸다"
  ],
  "k.h2.ut.revise/r1-24": [
    "첫 문장은 주어와 서술어가 호응하지 않는다",
    "셋째 문장은 주제와 상관없어 삭제한다",
    "'미리 예약'은 뜻이 겹친다"
  ],
  "k.h2.ut.revise/r1-25": [
    "남의 글을 따지던 기준으로 내 글도 점검한다"
  ],
  "k.h2.ut.revise/r2-01": [
    "기준을 세워 따지며 읽는다"
  ],
  "k.h2.ut.revise/r2-02": [
    "인용"
  ],
  "k.h2.ut.revise/r2-03": [
    "대체"
  ],
  "k.h2.ut.revise/r2-04": [
    "구분"
  ],
  "k.h2.ut.revise/r2-05": [
    "한 집단을 고정 관념으로 일반화했다"
  ],
  "k.h2.ut.revise/r2-06": [
    "문제·해결"
  ],
  "k.h2.ut.revise/r2-07": [
    "큰 부분을 고치면 작은 부분도 바뀌어서"
  ],
  "k.h2.ut.revise/r2-08": [
    "호응",
    "문장 호응"
  ],
  "k.h2.ut.revise/r2-09": [
    "'도로 개통으로 출근 시간이 10분 줄었다'",
    "'소음 피해를 호소하는 주민도 있다'"
  ],
  "k.h2.ut.revise/r2-10": [
    "두 관점을 견주어 판단한다"
  ],
  "k.h2.ut.revise/r2-11": [
    "수치 제시"
  ],
  "k.h2.ut.revise/r2-12": [
    "글의 주장이 분명한지 확인한다",
    "주장을 뒷받침하는 근거가 충분한지 살핀다",
    "치우치거나 과장된 낱말을 다듬는다"
  ],
  "k.h2.ut.revise/r2-13": [
    "웃은 사람이 그녀인지 친구인지 헷갈려서"
  ],
  "k.h2.ut.revise/r2-14": [
    "대조"
  ],
  "k.h2.ut.revise/r2-15": [
    "겪은 일을 생생한 일화로 쓴다"
  ],
  "k.h2.ut.revise/r2-16": [
    "소음이나 쓰레기로 불편했던 사람은 없었는가"
  ],
  "k.h2.ut.revise/r2-17": [
    "정의·예시"
  ],
  "k.h2.ut.revise/r2-18": [
    [
      "비유",
      "'책은 마음의 양식이다'"
    ],
    [
      "인용",
      "'한 과학자는 ‘질문이 답보다 중요하다’고 했다'"
    ],
    [
      "수치 제시",
      "'학생 10명 가운데 7명이 아침을 거른다'"
    ]
  ],
  "k.h2.ut.revise/r2-19": [
    "겹친 꾸밈말을 빼거나 정확히 바꾼다"
  ],
  "k.h2.ut.revise/r2-20": [
    "재미있는 일화와 쉬운 비유"
  ],
  "k.h2.ut.revise/r2-21": [
    "여성을 수동적으로 그리는 이념이 깔렸다"
  ],
  "k.h2.ut.revise/r2-22": [
    "필자는 누구의 입장에서 쓰는가?",
    "빠진 관점이나 목소리는 없는가?"
  ],
  "k.h2.ut.revise/r2-23": [
    "근거 문단을 결론 앞으로 옮겨 재구성한다"
  ],
  "k.h2.ut.revise/r2-24": [
    "두 사람의 사례로 세대 전체를 일반화했다",
    "'요즘 젊은이들'을 고정 관념으로 묶었다",
    "회사를 그만둔 다른 까닭은 살피지 않았다"
  ],
  "k.h2.ut.revise/r2-25": [
    "좋은 글의 전략을 찾아 내 초고를 고쳐 쓴다"
  ],
  "k.h2.ut.revise/r3-01": [
    "필자의 의도 평가"
  ],
  "k.h2.ut.revise/r3-02": [
    "일화 제시"
  ],
  "k.h2.ut.revise/r3-03": [
    "재구성"
  ],
  "k.h2.ut.revise/r3-04": [
    "공간",
    "공간 순서",
    "공간적 순서"
  ],
  "k.h2.ut.revise/r3-05": [
    "두 곳을 단순한 고정 관념으로 나눴다"
  ],
  "k.h2.ut.revise/r3-06": [
    "분류"
  ],
  "k.h2.ut.revise/r3-07": [
    "먼저 글 전체 짜임, 나중에 낱말"
  ],
  "k.h2.ut.revise/r3-08": [
    "비유"
  ],
  "k.h2.ut.revise/r3-09": [
    "우리 집 강아지는 간식을 좋아한다",
    "나는 저녁에 드라마를 즐겨 본다"
  ],
  "k.h2.ut.revise/r3-10": [
    "소비 선택을 애국심과 곧바로 묶었다"
  ],
  "k.h2.ut.revise/r3-11": [
    "문제의 크기를 구체적으로 보여 준다"
  ],
  "k.h2.ut.revise/r3-12": [
    "문단마다 중심 내용을 적는다",
    "문단과 문단이 어떤 관계로 이어지는지 따진다",
    "글 전체가 어떤 조직 방법으로 짜였는지 정리한다"
  ],
  "k.h2.ut.revise/r3-13": [
    "두 가지 비교로 읽힐 수 있어서"
  ],
  "k.h2.ut.revise/r3-14": [
    "첨가"
  ],
  "k.h2.ut.revise/r3-15": [
    "시간 순서"
  ],
  "k.h2.ut.revise/r3-16": [
    "개발로 터전을 잃은 사람은 없었는가"
  ],
  "k.h2.ut.revise/r3-17": [
    "문제·해결"
  ],
  "k.h2.ut.revise/r3-18": [
    [
      "글 전체",
      "주제와 목적이 분명한가"
    ],
    [
      "문단",
      "중심 내용이 하나로 모이는가"
    ],
    [
      "문장",
      "주어와 서술어가 호응하는가"
    ]
  ],
  "k.h2.ut.revise/r3-19": [
    "필요 없는 문장을 삭제해 간결하게 한다"
  ],
  "k.h2.ut.revise/r3-20": [
    "친근함을 주어 인상 깊게 하려고"
  ],
  "k.h2.ut.revise/r3-21": [
    "백성의 삶과 목소리가 빠졌을 수 있다"
  ],
  "k.h2.ut.revise/r3-22": [
    "모든 문단이 주제와 이어지는가",
    "주장을 뒷받침하는 근거가 있는가"
  ],
  "k.h2.ut.revise/r3-23": [
    "측정 기간과 방법을 다른 자료와 견준다"
  ],
  "k.h2.ut.revise/r3-24": [
    "설문 근거를 첨가했다",
    "문제를 더 구체적으로 밝혔다"
  ],
  "k.h2.ut.revise/r3-25": [
    "내 글의 과장된 표현을 공정한 말로 바꾼다"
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

const nodeIds = ["k.h2.revise.evaluate", "k.h2.revise.strategy", "k.h2.revise.revise", "k.h2.revise.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.revise");
if (!ut) throw new Error("k.h2.ut.revise 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(독서와 작문) 7단원 평가하며 읽고 고쳐 쓰기 (T435) 정답", () => {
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
