import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(화법과 언어) 4단원 대화·발표·연설 (T432) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(자아 개념과 조하리의 창, 자기 노출과 나-전달법, 언어·준언어·비언어 표현, 설득 전략과 공신력)는 2022 개정 성취기준 12화언01-08·09·10과 화법 교과의 일반적 설명으로 검토했다. 대화·원고·연설·칼럼·기사는 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.speech.self/c1": [
    "자아 개념"
  ],
  "k.h2.speech.self/c2": [
    "숨겨진 창"
  ],
  "k.h2.speech.self/c3": [
    "자기",
    "자기 노출",
    "자기노출"
  ],
  "k.h2.speech.self/p1": [
    [
      "[나] 태오의 말",
      "보이지 않는 창이 줄어든다"
    ],
    [
      "[다] 서진의 고백",
      "숨겨진 창이 줄어든다"
    ],
    [
      "[가] 서진의 말",
      "스스로에 대한 생각이 드러난다"
    ]
  ],
  "k.h2.speech.self/p2": [
    "말할 기회를 스스로 줄였다"
  ],
  "k.h2.speech.self/r1": [
    "처음부터 깊은 고민을 다 털어놓는다"
  ],
  "k.h2.speech.self/r2": [
    "[다] 갈등 상황에서 \"너는 왜 맨날 그래?\"라고 말하면 상대는 방어하게 된다. \"네가 연락 없이 늦어서 나는 걱정했어.\"처럼 나의 감정을 중심으로 말하면 대화가 이어진다."
  ],
  "k.h2.speech.self/r3": [
    "대화가 자아 개념을 바꿀 수 있다"
  ],
  "k.h2.speech.self/a1": [
    "\"네가 말없이 내 책을 가져가서 나는 당황했어.\"",
    "\"음악 소리가 커서 내가 공부에 집중하기 어려워.\""
  ],
  "k.h2.speech.self/a2": [
    "나를 드러내고 남의 피드백을 듣는다"
  ],
  "k.h2.speech.self/a3": [
    "좋아하는 운동처럼 가벼운 이야기부터 한다"
  ],
  "k.h2.speech.self/a4": [
    "네가 약속 시간에 연락 없이 늦어서",
    "나 혼자 삼십 분을 기다렸어.",
    "그래서 나는 속상했어.",
    "다음엔 미리 알려 주면 좋겠어."
  ],
  "k.h2.speech.self/a5": [
    "미지",
    "미지의 창"
  ],
  "k.h2.speech.self/d1": [
    "작은 발표부터 해 보며 친구의 피드백을 듣는다"
  ],
  "k.h2.speech.self/d2": [
    "듣는 사람과 범위를 생각해 노출을 조절한다"
  ],
  "k.h2.speech.self/g1-1": [
    [
      "열린 창",
      "나도 알고 남도 아는 나"
    ],
    [
      "보이지 않는 창",
      "나는 모르고 남은 아는 나"
    ],
    [
      "미지의 창",
      "나도 남도 모르는 나"
    ]
  ],
  "k.h2.speech.self/g1-2": [
    "그날의 날씨"
  ],
  "k.h2.speech.self/g1-3": [
    "피드백"
  ],
  "k.h2.speech.self/g2-1": [
    "서로를 더 잘 알게 되어 믿음이 생겨서"
  ],
  "k.h2.speech.self/g2-2": [
    "면접관에게 개인적인 연애 고민을 길게 말한다",
    "처음 본 사람에게 가족의 비밀을 모두 말한다"
  ],
  "k.h2.speech.self/g2-3": [
    "자료가 늦어 정리할 시간이 부족해 걱정됐어."
  ],
  "k.h2.speech.self/g3-1": [
    "보이지 않는 창이 줄었다"
  ],
  "k.h2.speech.self/g3-2": [
    "내 감정을 나-전달법으로 말한다",
    "친구의 대답을 끝까지 듣고 마음을 헤아린다",
    "서로 바라는 것을 맞춰 해결 방법을 정한다"
  ],
  "k.h2.speech.self/g3-3": [
    "지난번에 그 문제를 끝까지 푼 거 기억나?"
  ],
  "k.h2.speech.present/c1": [
    "준언어적 표현"
  ],
  "k.h2.speech.present/c2": [
    "청중을 고르게 바라보는 시선"
  ],
  "k.h2.speech.present/c3": [
    "휴지",
    "쉼",
    "멈춤"
  ],
  "k.h2.speech.present/p1": [
    [
      "[가] 청중을 고르게 바라보며",
      "비언어적 표현"
    ],
    [
      "[나] 잠시 쉬고, 힘주어",
      "준언어적 표현"
    ],
    [
      "[다] '교실 천장보다 높다'는 비교",
      "언어적 표현"
    ]
  ],
  "k.h2.speech.present/p2": [
    "놀라운 수치에 청중이 주목하게 한다"
  ],
  "k.h2.speech.present/r1": [
    "핵심어에서 억양과 속도에 변화를 준다"
  ],
  "k.h2.speech.present/r2": [
    "[다] \"'따라서 본 연구의 결과로 미루어 보건대' 같은 글말은 귀로 들으면 어려워. '그래서 이 결과를 보면'처럼 바꿔 봐.\""
  ],
  "k.h2.speech.present/r3": [
    "비언어적 표현은 내용과 어울려야 한다"
  ],
  "k.h2.speech.present/a1": [
    "말의 빠르기",
    "목소리의 크기"
  ],
  "k.h2.speech.present/a2": [
    "성량을 키우고 뒷자리까지 고르게 본다"
  ],
  "k.h2.speech.present/a3": [
    "조사 결과를 모아 보면"
  ],
  "k.h2.speech.present/a4": [
    "원고에 쉼과 강세를 표시한다",
    "영상을 보며 시선과 속도를 점검한다",
    "점검한 내용을 고쳐 다시 연습한다"
  ],
  "k.h2.speech.present/a5": [
    "강세"
  ],
  "k.h2.speech.present/d1": [
    "카메라를 보며 말해 눈을 맞추는 효과를 낸다"
  ],
  "k.h2.speech.present/d2": [
    "청중이 집중하지 않아 내용이 덜 전달된다"
  ],
  "k.h2.speech.present/g1-1": [
    [
      "언어적 표현",
      "쉬운 낱말과 짧은 문장"
    ],
    [
      "준언어적 표현",
      "억양과 어조"
    ],
    [
      "비언어적 표현",
      "표정과 자세"
    ]
  ],
  "k.h2.speech.present/g1-2": [
    "비언어적 표현"
  ],
  "k.h2.speech.present/g1-3": [
    "억양"
  ],
  "k.h2.speech.present/g2-1": [
    "속도를 늦추고 핵심어 앞에서 쉰다"
  ],
  "k.h2.speech.present/g2-2": [
    "\"이 그래프를 보시면 사용량이 해마다 늘었습니다.\"",
    "\"핵심은 두 가지입니다. 줄이기와 다시 쓰기입니다.\""
  ],
  "k.h2.speech.present/g2-3": [
    "차분한 어조로 천천히, 절제된 몸짓을 쓴다"
  ],
  "k.h2.speech.present/g3-1": [
    "'이길 수'를 힘주어 또렷하게 말한다"
  ],
  "k.h2.speech.present/g3-2": [
    "잠시 멈추고 쉬운 예를 들어 다시 설명한다"
  ],
  "k.h2.speech.present/g3-3": [
    "'상기한 바와 같이' → '앞에서 말한 것처럼'",
    "'즉' → '다시 말해'"
  ],
  "k.h2.speech.ethos/c1": [
    "이성적 설득"
  ],
  "k.h2.speech.ethos/c2": [
    "전문성"
  ],
  "k.h2.speech.ethos/c3": [
    "공신력"
  ],
  "k.h2.speech.ethos/p1": [
    [
      "[가]",
      "인성적 설득"
    ],
    [
      "[나]",
      "이성적 설득"
    ],
    [
      "[다]",
      "감성적 설득"
    ]
  ],
  "k.h2.speech.ethos/p2": [
    "관련 경험을 밝혀 전문성을 보였다"
  ],
  "k.h2.speech.ethos/r1": [
    "말솜씨만 보고 공약을 믿는 것"
  ],
  "k.h2.speech.ethos/r2": [
    "[라] 또 다른 학생은 후보가 연설 도중 질문에 솔직하게 \"그 부분은 더 알아보겠다\"고 답한 것을 보고 오히려 믿음이 커졌다고 했다."
  ],
  "k.h2.speech.ethos/r3": [
    "공약을 뒷받침하는 근거"
  ],
  "k.h2.speech.ethos/a1": [
    "\"아픈 동생을 돌보던 친구의 눈물을 잊을 수 없습니다.\"",
    "\"함께라면 우리 학교는 더 따뜻해질 수 있습니다.\""
  ],
  "k.h2.speech.ethos/a2": [
    "\"확인해서 정확히 알려 드리겠습니다.\""
  ],
  "k.h2.speech.ethos/a3": [
    "인신공격이라 오히려 공신력을 잃는다"
  ],
  "k.h2.speech.ethos/a4": [
    "급식을 남기는 학생이 하루 이백 명이 넘습니다.",
    "그래서 저는 급식 메뉴 투표제를 약속합니다.",
    "여러분의 목소리로 급식을 바꿔 주십시오."
  ],
  "k.h2.speech.ethos/a5": [
    "초기",
    "초기 공신력"
  ],
  "k.h2.speech.ethos/d1": [
    "호감은 높아도 그 분야 전문성은 없다"
  ],
  "k.h2.speech.ethos/d2": [
    "근거 없이 감정만 움직여 판단을 흐린다"
  ],
  "k.h2.speech.ethos/g1-1": [
    [
      "전문성",
      "주제에 대한 지식과 경험"
    ],
    [
      "신뢰성",
      "정직하고 믿을 만함"
    ],
    [
      "호감",
      "청중이 느끼는 친근함"
    ]
  ],
  "k.h2.speech.ethos/g1-2": [
    "감성적 설득"
  ],
  "k.h2.speech.ethos/g1-3": [
    "최종",
    "최종 공신력"
  ],
  "k.h2.speech.ethos/g2-1": [
    "과정 공신력"
  ],
  "k.h2.speech.ethos/g2-2": [
    "\"교육청 조사에 따르면 수면 시간이 평균 6시간입니다.\"",
    "\"다른 학교에서 시행한 뒤 지각이 절반으로 줄었습니다.\""
  ],
  "k.h2.speech.ethos/g2-3": [
    "신뢰성"
  ],
  "k.h2.speech.ethos/g3-1": [
    "반대자를 근거 없이 깎아내렸다"
  ],
  "k.h2.speech.ethos/g3-2": [
    "공약의 내용을 정확히 정리한다",
    "필요한 예산과 절차를 확인한다",
    "확인한 내용으로 실현 가능성을 판단한다"
  ],
  "k.h2.speech.ethos/g3-3": [
    "주제에 대한 전문성이 다르게 느껴져서"
  ],
  "k.h2.speech.ethos/g4-1": [
    "화자는 믿게 해도 주장을 따질 근거가 없다"
  ],
  "k.h2.speech.ethos/g4-2": [
    "\"경력은 화려하지만 이 주제와 관련 있는 경력일까?\"",
    "\"말한 수치의 출처를 확인해 봐야겠어.\""
  ],
  "k.h2.speech.ethos/g4-3": [
    "솔직함과 친근함으로 공신력을 높인다"
  ],
  "k.h2.speech.theme/c1": [
    "예산과 절차"
  ],
  "k.h2.speech.theme/c2": [
    "목소리"
  ],
  "k.h2.speech.theme/p1": [
    "말하는 태도인가, 공약의 근거인가"
  ],
  "k.h2.speech.theme/p2": [
    [
      "다은",
      "소통하는 태도와 자신감"
    ],
    [
      "시우",
      "공약의 근거와 실현 가능성"
    ]
  ],
  "k.h2.speech.theme/r1": [
    "반면 공약이 실제로 실현될 수 있는지가 가장 중요하다는 의견도 있다. 예산과 절차를 따져 보지 않은 화려한 공약은 선거가 끝난 뒤 지켜지지 않을 수 있다는 것이다."
  ],
  "k.h2.speech.theme/r2": [
    "소통하는 태도와 공약의 근거를 함께 본다"
  ],
  "k.h2.ut.speech/r1-01": [
    "열린 창"
  ],
  "k.h2.ut.speech/r1-02": [
    "비언어적 표현"
  ],
  "k.h2.ut.speech/r1-03": [
    "인성적 설득"
  ],
  "k.h2.ut.speech/r1-04": [
    "성량",
    "음량"
  ],
  "k.h2.ut.speech/r1-05": [
    "나-전달법"
  ],
  "k.h2.ut.speech/r1-06": [
    "신뢰성"
  ],
  "k.h2.ut.speech/r1-07": [
    "귀로 듣기에 더 쉬워서"
  ],
  "k.h2.ut.speech/r1-08": [
    "감성",
    "감성적",
    "감성적 설득",
    "정서",
    "정서적",
    "정서적 설득"
  ],
  "k.h2.ut.speech/r1-09": [
    "청중을 보는 시선",
    "단정한 자세"
  ],
  "k.h2.ut.speech/r1-10": [
    "보이지 않는 창이 줄어든다"
  ],
  "k.h2.ut.speech/r1-11": [
    "인신공격이라 공정하지 않다"
  ],
  "k.h2.ut.speech/r1-12": [
    "상대의 행동이나 상황",
    "그 때문에 생긴 나의 감정과 영향",
    "나의 바람"
  ],
  "k.h2.ut.speech/r1-13": [
    "모두가 편히 들을 만한 보통 크기"
  ],
  "k.h2.ut.speech/r1-14": [
    "과정",
    "과정 공신력"
  ],
  "k.h2.ut.speech/r1-15": [
    "서로 주고받을 때 관계가 가까워진다"
  ],
  "k.h2.ut.speech/r1-16": [
    "'막 엄청 좋아요' → '매우 효과적입니다'",
    "'그 뭐냐, 그거' → '분리배출 표시'"
  ],
  "k.h2.ut.speech/r1-17": [
    "전문성"
  ],
  "k.h2.ut.speech/r1-18": [
    [
      "다른 사람의 반응",
      "선생님께 '꼼꼼하다'는 말을 자주 들었다"
    ],
    [
      "남과의 비교",
      "친구들보다 달리기가 빠르다고 느꼈다"
    ],
    [
      "스스로 돌아보기",
      "일기를 쓰며 내가 끈기 있다고 깨달았다"
    ]
  ],
  "k.h2.ut.speech/r1-19": [
    "말과 표정이 어긋나 청중이 혼란을 느낀다"
  ],
  "k.h2.ut.speech/r1-20": [
    "이성적 설득"
  ],
  "k.h2.ut.speech/r1-21": [
    "자아 개념이 의사소통을 거쳐 굳어진다"
  ],
  "k.h2.ut.speech/r1-22": [
    "모르는 질문에 아는 척 지어낸다",
    "반대 의견을 비웃으며 무시한다"
  ],
  "k.h2.ut.speech/r1-23": [
    "억양과 어조"
  ],
  "k.h2.ut.speech/r1-24": [
    "'다른 후보는 거짓말쟁이입니다' → '제 공약의 근거를 말씀드리겠습니다'",
    "'예산은 어떻게든 됩니다' → '학생회 예산 일부와 학교 지원금을 씁니다'"
  ],
  "k.h2.ut.speech/r1-25": [
    "\"좋은 생각이다, 조금 더 말해 줄래?\""
  ],
  "k.h2.ut.speech/r2-01": [
    "나와 남이 아는지 모르는지"
  ],
  "k.h2.ut.speech/r2-02": [
    "준언어적 표현"
  ],
  "k.h2.ut.speech/r2-03": [
    "전문성"
  ],
  "k.h2.ut.speech/r2-04": [
    "너",
    "너-전달법",
    "너 전달법"
  ],
  "k.h2.ut.speech/r2-05": [
    "친해진 친구에게 고민을 조금 털어놓는다"
  ],
  "k.h2.ut.speech/r2-06": [
    "이성적 설득"
  ],
  "k.h2.ut.speech/r2-07": [
    "시선",
    "눈맞춤",
    "눈 맞춤"
  ],
  "k.h2.ut.speech/r2-08": [
    "주장을 요약하고 행동을 촉구한다"
  ],
  "k.h2.ut.speech/r2-09": [
    "\"말을 끊으니 내 생각을 다 못 말해서 답답해.\"",
    "\"휴대 전화 소리가 커서 내가 잠들기 어려워.\""
  ],
  "k.h2.ut.speech/r2-10": [
    "듣는 청중이 따라가기 쉬워서"
  ],
  "k.h2.ut.speech/r2-11": [
    "최종 공신력"
  ],
  "k.h2.ut.speech/r2-12": [
    "청중과 장소를 분석한다",
    "원고에 강세와 쉼을 표시해 연습한다",
    "청중 앞에서 시선과 쉼을 살려 발표한다"
  ],
  "k.h2.ut.speech/r2-13": [
    "숨겨진 창"
  ],
  "k.h2.ut.speech/r2-14": [
    "초기",
    "초기 공신력"
  ],
  "k.h2.ut.speech/r2-15": [
    "감성적 설득"
  ],
  "k.h2.ut.speech/r2-16": [
    "병문안 가서 큰 소리로 장난치며 말한다",
    "졸업식 축사에서 짝다리를 짚고 말한다"
  ],
  "k.h2.ut.speech/r2-17": [
    "\"그러면 공공 서비스는 어떻게 운영하죠?\""
  ],
  "k.h2.ut.speech/r2-18": [
    [
      "이성적 설득",
      "연구 결과를 인용한다"
    ],
    [
      "감성적 설득",
      "청중의 추억을 떠올리게 한다"
    ],
    [
      "인성적 설득",
      "자신의 관련 경력을 밝힌다"
    ]
  ],
  "k.h2.ut.speech/r2-19": [
    "구체적인 행동과 내 느낌을 말한다"
  ],
  "k.h2.ut.speech/r2-20": [
    "청중의 주의를 모으려고"
  ],
  "k.h2.ut.speech/r2-21": [
    "호감과 그 주제의 전문성은 따로 따진다"
  ],
  "k.h2.ut.speech/r2-22": [
    "\"네 말은 그러니까 이런 뜻이지?\"",
    "\"그런 생각은 처음 들어 봐서 신기하다.\""
  ],
  "k.h2.ut.speech/r2-23": [
    "청중이 느끼는 공신력과 전달 방식이 달라서"
  ],
  "k.h2.ut.speech/r2-24": [
    "\"핵심 수치 앞에서 쉬어서 귀에 쏙 들어왔어.\"",
    "\"시선이 한쪽에만 머물러서 뒷자리는 소외감을 느꼈을 것 같아.\""
  ],
  "k.h2.ut.speech/r2-25": [
    "믿음, 근거, 공감이 함께해야 해서"
  ],
  "k.h2.ut.speech/r3-01": [
    "미지의 창"
  ],
  "k.h2.ut.speech/r3-02": [
    "비언어적 표현"
  ],
  "k.h2.ut.speech/r3-03": [
    "호감"
  ],
  "k.h2.ut.speech/r3-04": [
    "억양"
  ],
  "k.h2.ut.speech/r3-05": [
    "나의 바람"
  ],
  "k.h2.ut.speech/r3-06": [
    "알맞게 하면 서로를 더 잘 알게 된다"
  ],
  "k.h2.ut.speech/r3-07": [
    "이성",
    "이성적",
    "이성적 설득",
    "논리",
    "논리적",
    "논리적 설득"
  ],
  "k.h2.ut.speech/r3-08": [
    "이번 행사를 여는 까닭은"
  ],
  "k.h2.ut.speech/r3-09": [
    "또렷한 발음과 어조",
    "핵심어 강세"
  ],
  "k.h2.ut.speech/r3-10": [
    "청중이 친근함을 느껴 호감이 커진다"
  ],
  "k.h2.ut.speech/r3-11": [
    "긴장해 실제로 더 위축될 수 있다"
  ],
  "k.h2.ut.speech/r3-12": [
    "여러분, 하루에 계단을 몇 층이나 오르시나요?",
    "연구에 따르면 계단을 오르면 심장이 튼튼해집니다.",
    "그러니 오늘부터 계단 이용을 함께 실천해 주십시오."
  ],
  "k.h2.ut.speech/r3-13": [
    "열린",
    "열린 창"
  ],
  "k.h2.ut.speech/r3-14": [
    "곧바로 바로잡고 정확히 다시 말한다"
  ],
  "k.h2.ut.speech/r3-15": [
    "청중의 관심이 떨어졌다는 비언어 신호"
  ],
  "k.h2.ut.speech/r3-16": [
    "단체 대화방에 내 고민을 모두가 보게 자세히 올린다",
    "처음 만난 모둠원에게 가정사를 길게 말한다"
  ],
  "k.h2.ut.speech/r3-17": [
    "내용은 좋아도 전달력이 떨어진다"
  ],
  "k.h2.ut.speech/r3-18": [
    [
      "초기 공신력",
      "연설 전에 들은 후보의 평판"
    ],
    [
      "과정 공신력",
      "연설 중 솔직한 답변"
    ],
    [
      "최종 공신력",
      "연설이 끝난 뒤 남은 인상"
    ]
  ],
  "k.h2.ut.speech/r3-19": [
    "반대자를 낙인찍어 토론을 막는다"
  ],
  "k.h2.ut.speech/r3-20": [
    "\"자료가 안 와서 준비가 막혀 걱정돼. 오늘 줄래?\""
  ],
  "k.h2.ut.speech/r3-21": [
    "신분 말고 근거로 따져 달라고 한다"
  ],
  "k.h2.ut.speech/r3-22": [
    "어린이에게 동화를 읽어 줄 때 목소리를 다양하게 바꾼다",
    "넓은 운동장에서 성량을 키운다"
  ],
  "k.h2.ut.speech/r3-23": [
    "끝까지 듣고 고칠 점을 정리한다"
  ],
  "k.h2.ut.speech/r3-24": [
    "공약을 이룰 예산과 방법이 제시되었는가",
    "근거의 출처가 분명한가",
    "다른 후보를 존중하며 말했는가"
  ],
  "k.h2.ut.speech/r3-25": [
    "작은 자리에서 성공 경험을 쌓아 보자"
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

const nodeIds = ["k.h2.speech.self", "k.h2.speech.present", "k.h2.speech.ethos", "k.h2.speech.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.speech");
if (!ut) throw new Error("k.h2.ut.speech 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(화법과 언어) 4단원 대화·발표·연설 (T432) 정답", () => {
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
