import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중2 국어 2단원 논증 방법 (T182) 정답 검증.
 * 고르기·순서·짝·고르기(문장) 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(귀납·연역·유추, 근거의 정확성·관련성·충분성·신뢰성, 논리적 오류 6가지)는
 * 2022 개정 성취기준 9국02-05와 중학교 국어 교과서에서 다루는 논증 방법·오류 개념으로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.m2.argument.method/c1": [
    "귀납"
  ],
  "k.m2.argument.method/c2": [
    "연역"
  ],
  "k.m2.argument.method/c3": [
    "유추"
  ],
  "k.m2.argument.method/p1": [
    [
      "귀납",
      "사례가 충분하고 고르게 모였는가"
    ],
    [
      "연역",
      "전제가 참인가"
    ],
    [
      "유추",
      "견주는 비슷한 점이 결론과 관계있는가"
    ]
  ],
  "k.m2.argument.method/p2": [
    "귀납의 결론은 반례 하나로도 흔들릴 수 있다"
  ],
  "k.m2.argument.method/r1": [
    "귀납"
  ],
  "k.m2.argument.method/r2": [
    "연역"
  ],
  "k.m2.argument.method/r3": [
    "핏줄과 바다"
  ],
  "k.m2.argument.method/a1": [
    "귀납 논증이며, 결론은 가능성이 높지만 반드시 참이라고 할 수는 없다"
  ],
  "k.m2.argument.method/a2": [
    "모든 식물은 빛이 필요하다. 선인장은 식물이다. 그러므로 선인장은 빛이 필요하다.",
    "모든 정사각형은 네 변의 길이가 같다. 이 도형은 정사각형이다. 그러므로 이 도형은 네 변의 길이가 같다."
  ],
  "k.m2.argument.method/a3": [
    "물은 생물에 꼭 필요하니 관계있는 비교지만, 다른 조건도 다를 수 있어 결론은 가능성에 그친다"
  ],
  "k.m2.argument.method/a4": [
    "더 많은 빵집을 고르게 조사한다"
  ],
  "k.m2.argument.method/a5": [
    "반례"
  ],
  "k.m2.argument.method/d1": [
    "전제가 참인지"
  ],
  "k.m2.argument.method/d2": [
    "귀납의 결론이 확실하지 않으니 연역의 결론도 확실하지 않을 수 있다"
  ],
  "k.m2.argument.method/g1-1": [
    [
      "사과, 배, 감은 씨가 있다. 그러므로 과일은 씨가 있다.",
      "귀납"
    ],
    [
      "모든 별은 스스로 빛을 낸다. 태양은 별이다. 그러므로 태양은 스스로 빛을 낸다.",
      "연역"
    ],
    [
      "나무에 물을 주면 자라듯, 아이에게 칭찬을 주면 자랄 것이다.",
      "유추"
    ]
  ],
  "k.m2.argument.method/g1-2": [
    "전제"
  ],
  "k.m2.argument.method/g1-3": [
    "귀납"
  ],
  "k.m2.argument.method/g2-1": [
    "모든 새는 날 수 있다"
  ],
  "k.m2.argument.method/g2-2": [
    "논증 형식은 바르지만 첫째 전제가 참이 아니어서 결론을 믿을 수 없다"
  ],
  "k.m2.argument.method/g2-3": [
    "둘 다 움직이는 데 에너지가 필요하다는, 결론과 관계있는 비슷한 점을 견주었기 때문에"
  ],
  "k.m2.argument.method/g3-1": [
    "털과 꼬리는 쥐를 잡는 능력과 관계없는 비슷한 점이다"
  ],
  "k.m2.argument.method/g3-2": [
    "규칙 찾기는 귀납, 결과 예측은 연역"
  ],
  "k.m2.argument.method/g3-3": [
    "우리 반에는 축구를 좋아하는 남학생이 있다"
  ],
  "k.m2.argument.valid/c1": [
    "주장과 관련이 없어서"
  ],
  "k.m2.argument.valid/c2": [
    "충분성"
  ],
  "k.m2.argument.valid/c3": [
    "그 분야의 전문 기관이나 전문가가 낸 최신 자료인지 본다"
  ],
  "k.m2.argument.valid/p1": [
    [
      "내 동생이 어제 거기서 넘어질 뻔했다",
      "한 사람의 경험뿐이라 충분하지 않다"
    ],
    [
      "누리 소통망에서 '거기 사고 많대'라는 글을 봤다",
      "출처가 분명하지 않다"
    ],
    [
      "학교 앞 문방구가 새로 생겼다",
      "주장과 관련이 없다"
    ]
  ],
  "k.m2.argument.valid/p2": [
    "보건 기관이 발표한 청소년 권장 수면 시간 자료",
    "잠이 부족하면 집중력이 떨어진다는 여러 연구 결과"
  ],
  "k.m2.argument.valid/r1": [
    "믿을 만한 기관의 자료이고 주장과 관련 있어서"
  ],
  "k.m2.argument.valid/r2": [
    "제품을 파는 회사가 낸 광고라 이익과 얽혀 있어서"
  ],
  "k.m2.argument.valid/r3": [
    "지난주 우리 반 한 친구가 기침을 했다.",
    "공기 청정기는 색깔이 예뻐서 교실이 밝아 보인다."
  ],
  "k.m2.argument.valid/a1": [
    "학생 300명을 조사했더니 절반 넘게 방과 후 도서관 이용을 원했다는 결과"
  ],
  "k.m2.argument.valid/a2": [
    "가수는 영양이나 의학의 전문가가 아니어서 믿을 만한 근거가 아니다"
  ],
  "k.m2.argument.valid/a3": [
    "우리 학교 급식실은 3층에 있다.",
    "채소는 초록색이 많다."
  ],
  "k.m2.argument.valid/a4": [
    "오래된 자료라 지금과 다를 수 있다"
  ],
  "k.m2.argument.valid/a5": [
    "관련성"
  ],
  "k.m2.argument.valid/d1": [
    "반대하는 사람이 어떤 점을 따질지 생각하며 근거를 살핀다"
  ],
  "k.m2.argument.valid/d2": [
    "조사 대상과 방법, 시기를 견주어 왜 다른지 살핀다"
  ],
  "k.m2.argument.valid/g1-1": [
    [
      "정확성",
      "근거가 사실인가?"
    ],
    [
      "충분성",
      "한두 사례가 아닌가?"
    ],
    [
      "신뢰성",
      "누가, 언제 낸 자료인가?"
    ]
  ],
  "k.m2.argument.valid/g1-2": [
    "옆집 사람이 그 식당 음식이 맛없다고 했다"
  ],
  "k.m2.argument.valid/g1-3": [
    "신뢰성"
  ],
  "k.m2.argument.valid/g2-1": [
    "사실이지만, 교실 식물 몇 개가 공기를 얼마나 바꾸는지까지 보여 주지는 않아 충분하지 않을 수 있다"
  ],
  "k.m2.argument.valid/g2-2": [
    "게임 회사가 '게임은 머리를 좋게 한다'고 발표한 자료",
    "학원 광고에 실린 '우리 학원 다니면 성적이 오른다'는 문구"
  ],
  "k.m2.argument.valid/g2-3": [
    "여러 해 동안의 동네별 사고 통계를 찾아 견준다"
  ],
  "k.m2.argument.valid/g3-1": [
    "환경 기관의 일회용 컵 쓰레기 통계와, 재사용 컵을 쓴 학교에서 쓰레기가 줄었다는 조사 결과"
  ],
  "k.m2.argument.valid/g3-2": [
    "설문을 누가, 어떻게 했는지 확인하고 다른 조사와 견준다"
  ],
  "k.m2.argument.valid/g3-3": [
    "독자가 중요하게 여기는 가치나 반대 근거를 다루었는지"
  ],
  "k.m2.argument.fallacy/c1": [
    "성급한 일반화"
  ],
  "k.m2.argument.fallacy/c2": [
    "인신공격"
  ],
  "k.m2.argument.fallacy/c3": [
    "잘못된 인과 관계"
  ],
  "k.m2.argument.fallacy/p1": [
    [
      "찬성하지 않으면 반대하는 거지.",
      "흑백 논리"
    ],
    [
      "인기 축구 선수가 추천했으니 이 수학 문제집은 좋아.",
      "부적절한 권위에 호소"
    ],
    [
      "우리 반 모두가 그 영화가 재밌대. 그러니 좋은 영화야.",
      "대중에 호소"
    ]
  ],
  "k.m2.argument.fallacy/p2": [
    "그 사람은 옷차림이 촌스러우니 그의 의견도 촌스럽다.",
    "이 줄이 제일 기니까 이 가게가 제일 싸고 좋은 가게다."
  ],
  "k.m2.argument.fallacy/r1": [
    "흑백 논리"
  ],
  "k.m2.argument.fallacy/r2": [
    "하준이의 주장이 아니라 하준이의 습관을 공격했기 때문에"
  ],
  "k.m2.argument.fallacy/r3": [
    "잘못된 인과 관계"
  ],
  "k.m2.argument.fallacy/a1": [
    "성급한 일반화"
  ],
  "k.m2.argument.fallacy/a2": [
    "대중에 호소"
  ],
  "k.m2.argument.fallacy/a3": [
    "시험 날 아침에 미역국을 먹어서 시험을 망쳤다.",
    "행운의 열쇠고리를 단 뒤로 축구 경기에서 이겼으니 열쇠고리 덕분이다."
  ],
  "k.m2.argument.fallacy/a4": [
    "축구 선수는 피부 관리의 전문가가 아니니 성분이나 시험 결과를 따로 확인해야 한다"
  ],
  "k.m2.argument.fallacy/a5": [
    "인신공격"
  ],
  "k.m2.argument.fallacy/d1": [
    "감염병 전문가들이 손 씻기가 감염을 줄인다고 했으니 손을 자주 씻자"
  ],
  "k.m2.argument.fallacy/d2": [
    "어느 부분에서 근거와 결론이 어긋났는지 설명하고 더 나은 근거를 함께 찾는다"
  ],
  "k.m2.argument.fallacy/g1-1": [
    [
      "성급한 일반화",
      "몇 개의 사례로 전체를 판단한다"
    ],
    [
      "흑백 논리",
      "여러 가능성 가운데 두 가지만 있다고 본다"
    ],
    [
      "대중에 호소",
      "많은 사람이 그렇다는 것에 기댄다"
    ]
  ],
  "k.m2.argument.fallacy/g1-2": [
    "부적절한 권위에 호소"
  ],
  "k.m2.argument.fallacy/g1-3": [
    "오류"
  ],
  "k.m2.argument.fallacy/g2-1": [
    "두 일이 함께 늘어나는 까닭은 더운 날씨라는 다른 원인일 수 있다"
  ],
  "k.m2.argument.fallacy/g2-2": [
    "1등을 못 하면 실패한 거야.",
    "고기를 안 먹으면 채식주의자야."
  ],
  "k.m2.argument.fallacy/g2-3": [
    "나이를 이유로 의견을 무시하는 인신공격이라, 의견의 근거를 따져야 한다"
  ],
  "k.m2.argument.fallacy/g3-1": [
    "청소년 독서량 조사 결과를 근거로 들어 결론을 말한다"
  ],
  "k.m2.argument.fallacy/g3-2": [
    "말한 사람의 행동과 주장이 맞는지는 따로 따져야 하는데, 행동을 이유로 주장을 틀렸다고 했다"
  ],
  "k.m2.argument.fallacy/g3-3": [
    "찬성이 많다는 것만으로 '이 규칙이 옳다, 사실이다'라고 주장할 때"
  ],
  "k.m2.argument.fallacy/g4-1": [
    "㉡ 아침을 먹지 않는 내 친구는 키가 작으니, 아침을 거르면 모두 키가 작아진다.",
    "㉣ 아침을 먹자는 의견에 반대하는 사람은 건강을 생각하지 않는 사람이다."
  ],
  "k.m2.argument.fallacy/g4-2": [
    [
      "모두가 이 앱을 쓰니까 이 앱이 가장 안전하다.",
      "보안 전문 기관의 평가 결과를 보면 이 앱이 안전한지 알 수 있다."
    ],
    [
      "이 운동화를 신고 처음 1등을 했으니 이 운동화가 실력을 높여 준다.",
      "이 운동화와 실력 사이에 관계가 있는지 여러 기록을 견주어 보아야 한다."
    ],
    [
      "내 의견에 반대하면 우리 반을 생각하지 않는 거야.",
      "내 의견과 다른 의견에도 까닭이 있는지 들어 보자."
    ]
  ],
  "k.m2.argument.fallacy/g4-3": [
    "친구 둘이 우유를 마신 뒤 키가 컸으니, 우유를 마시면 누구나 키가 큰다"
  ],
  "k.m2.argument.theme/c1": [
    "새로운 약이나 백신이 안전한지, 효과가 있는지 사람에게 쓰기 전에 확인하려고"
  ],
  "k.m2.argument.theme/c2": [
    "세포"
  ],
  "k.m2.argument.theme/p1": [
    "동물 실험을 어디까지 허용해야 하는가"
  ],
  "k.m2.argument.theme/p2": [
    [
      "지민",
      "사람의 목숨을 구하는 약을 만들려면 아직은 동물 실험이 필요하다"
    ],
    [
      "하람",
      "꼭 필요하지 않은 물건을 만들 때는 동물 실험을 하지 말아야 한다"
    ]
  ],
  "k.m2.argument.theme/r1": [
    "동물도 고통을 느끼는 생명이다.",
    "화장품처럼 꼭 필요하지 않은 물건도 있다."
  ],
  "k.m2.argument.theme/r2": [
    "반대하는 까닭 대신 사람을 깎아내린 인신공격이라 바른 근거가 아니다"
  ],
  "k.m2.ut.argument/r1-01": [
    "귀납"
  ],
  "k.m2.ut.argument/r1-02": [
    "귀납"
  ],
  "k.m2.ut.argument/r1-03": [
    "가능성이 높을 뿐 반드시 참이라고 할 수는 없다"
  ],
  "k.m2.ut.argument/r1-04": [
    "관련성"
  ],
  "k.m2.ut.argument/r1-05": [
    "기상청이 발표한 날씨 자료"
  ],
  "k.m2.ut.argument/r1-06": [
    "다른 믿을 만한 자료로 따로 확인한다"
  ],
  "k.m2.ut.argument/r1-07": [
    "인신공격"
  ],
  "k.m2.ut.argument/r1-08": [
    "잘못된 인과 관계"
  ],
  "k.m2.ut.argument/r1-09": [
    "월요일에도, 화요일에도, 수요일에도 급식에 김치가 나왔다. 그러므로 급식에는 날마다 김치가 나온다.",
    "우리 반 친구 열 명이 모두 강아지를 좋아했다. 그러므로 우리 반 친구들은 강아지를 좋아한다."
  ],
  "k.m2.ut.argument/r1-10": [
    [
      "어제 자전거 한 대가 보관대에 못 들어갔다는 친구의 말",
      "충분성이 부족하다"
    ],
    [
      "자전거는 두 바퀴로 굴러간다는 사실",
      "관련성이 부족하다"
    ],
    [
      "'자전거 도둑이 많대'라는 출처 없는 소문",
      "신뢰성이 부족하다"
    ]
  ],
  "k.m2.ut.argument/r1-11": [
    "인신공격"
  ],
  "k.m2.ut.argument/r1-12": [
    "견주는 두 대상의 비슷한 점이 결론과 관계있어야 한다"
  ],
  "k.m2.ut.argument/r1-13": [
    "아침을 먹으면 오전 집중력에 도움이 된다는 여러 연구 결과",
    "보건 기관이 청소년에게 아침 식사를 권하는 자료"
  ],
  "k.m2.ut.argument/r1-14": [
    "흑백 논리"
  ],
  "k.m2.ut.argument/r1-15": [
    "반례"
  ],
  "k.m2.ut.argument/r1-16": [
    "사례가 많은 귀납이라 설득력이 있지만, 조사하지 않은 학교는 다를 수 있다"
  ],
  "k.m2.ut.argument/r1-17": [
    "근거가 사실이어도 주장과 관계없으면 타당하지 않다.",
    "한 사람의 경험만으로는 충분한 근거가 되기 어렵다."
  ],
  "k.m2.ut.argument/r1-18": [
    "다른 까닭(공부 시간, 수업 태도 등)이 성적에 영향을 주었는지와 조사 대상이 충분한지"
  ],
  "k.m2.ut.argument/r1-19": [
    [
      "성급한 일반화",
      "사례가 충분하고 고르게 모였는가?"
    ],
    [
      "인신공격",
      "사람이 아니라 주장과 근거를 따지고 있는가?"
    ],
    [
      "부적절한 권위에 호소",
      "그 사람이 이 분야의 전문가인가?"
    ]
  ],
  "k.m2.ut.argument/r1-20": [
    "첫째 전제 '모든 포유류는 새끼를 낳는다'가 참이 아니기 때문에"
  ],
  "k.m2.ut.argument/r1-21": [
    "사례가 많아 설득력이 크지만, 흰 까마귀가 하나라도 발견되면 결론이 무너지는 귀납이다"
  ],
  "k.m2.ut.argument/r1-22": [
    "음료 회사가 낸 '우리 음료는 건강에 좋다'는 자료",
    "작성자가 없는 '이 약초가 모든 병을 고친다'는 글"
  ],
  "k.m2.ut.argument/r1-23": [
    "상대 팀의 실력, 선수의 부상처럼 다른 원인을 살피지 않고 먼저 일어난 일을 원인으로 보았다"
  ],
  "k.m2.ut.argument/r1-24": [
    "㉢",
    "㉣"
  ],
  "k.m2.ut.argument/r1-25": [
    "모든 짝수는 2로 나누어떨어진다. 18은 짝수이다. 그러므로 18은 2로 나누어떨어진다."
  ],
  "k.m2.ut.argument/r2-01": [
    "연역"
  ],
  "k.m2.ut.argument/r2-02": [
    "유추"
  ],
  "k.m2.ut.argument/r2-03": [
    "전제"
  ],
  "k.m2.ut.argument/r2-04": [
    "충분성"
  ],
  "k.m2.ut.argument/r2-05": [
    "충분하지 않다"
  ],
  "k.m2.ut.argument/r2-06": [
    "성급한 일반화"
  ],
  "k.m2.ut.argument/r2-07": [
    "대중에 호소"
  ],
  "k.m2.ut.argument/r2-08": [
    "잘못된 인과 관계"
  ],
  "k.m2.ut.argument/r2-09": [
    "모든 곤충은 다리가 여섯 개이다. 개미는 곤충이다. 그러므로 개미는 다리가 여섯 개이다.",
    "모든 사람은 숨을 쉰다. 지호는 사람이다. 그러므로 지호는 숨을 쉰다."
  ],
  "k.m2.ut.argument/r2-10": [
    [
      "인기 요리사가 추천했으니 이 수학 학원은 좋다.",
      "부적절한 권위에 호소"
    ],
    [
      "우리 반 두 명이 그 영화를 싫어하니 모두가 싫어할 것이다.",
      "성급한 일반화"
    ],
    [
      "운동을 하든지 공부를 하든지 하나만 해야 해.",
      "흑백 논리"
    ]
  ],
  "k.m2.ut.argument/r2-11": [
    "교실 밝기를 재어 보니 학습 공간 권장 밝기보다 어둡다는 측정 결과"
  ],
  "k.m2.ut.argument/r2-12": [
    "첫째 전제가 참이 아니어서 결론을 믿을 수 없다"
  ],
  "k.m2.ut.argument/r2-13": [
    "파란 펜으로 쓴 날 받아쓰기를 잘했으니 파란 펜이 받아쓰기를 잘하게 한다.",
    "까마귀가 울고 나서 비가 왔으니 까마귀가 비를 부른다."
  ],
  "k.m2.ut.argument/r2-14": [
    "조사 대상이 적고 한 동네에 치우쳐 충분하지 않다"
  ],
  "k.m2.ut.argument/r2-15": [
    "충분성"
  ],
  "k.m2.ut.argument/r2-16": [
    "원래 달리기가 빠른 친구들이 축구부에 들어갔을 수도 있어 원인을 단정할 수 없다"
  ],
  "k.m2.ut.argument/r2-17": [
    "그늘막은 초록색이 예쁘다.",
    "이웃 학교 학생 한 명이 그늘막이 좋다고 했다."
  ],
  "k.m2.ut.argument/r2-18": [
    "둘 다 액체를 밀어 보낸다는, 설명하려는 점과 관계있는 비슷한 점이 있어서"
  ],
  "k.m2.ut.argument/r2-19": [
    [
      "내 친구가 만화책을 좋아한다.",
      "전교생 설문으로 만화책 코너를 원하는 학생 수를 조사한다."
    ],
    [
      "만화책은 그림이 많다.",
      "그림이 많아 책을 어려워하는 학생도 읽기를 시작할 수 있다는 점과 이어 쓴다."
    ],
    [
      "누리 소통망에서 만화책이 공부에 좋다는 글을 봤다.",
      "어린이 독서 연구소의 만화 학습 효과 연구를 찾아본다."
    ]
  ],
  "k.m2.ut.argument/r2-20": [
    "인신공격이므로, 그 과학자가 든 실험 근거가 타당한지 따져야 한다"
  ],
  "k.m2.ut.argument/r2-21": [
    "날개가 있는 것이 모두 새는 아니어서, 전제가 참이어도 결론이 반드시 따라 나오지 않기 때문에"
  ],
  "k.m2.ut.argument/r2-22": [
    "국가 시설 안전 기관의 정밀 점검 결과",
    "토목 공학 연구소의 하중 시험 보고서"
  ],
  "k.m2.ut.argument/r2-23": [
    "정하는 방법을 미리 약속한 다수결이라 대중에 호소하는 오류가 아니다"
  ],
  "k.m2.ut.argument/r2-24": [
    [
      "한 반만 조사해 전교생 결론을 냈다",
      "여러 반을 고르게 조사한다"
    ],
    [
      "제품을 파는 회사의 자료만 근거로 들었다",
      "이익과 관계없는 기관의 자료로 확인한다"
    ],
    [
      "두 일이 함께 일어났다고 원인을 정했다",
      "다른 원인이 있는지 살피고 비교 자료를 찾는다"
    ]
  ],
  "k.m2.ut.argument/r2-25": [
    "함께 나타나는 관계를 원인으로 단정했으니, 생활 습관 같은 다른 까닭을 살피고 '도움이 될 수 있다' 정도로 말해야 한다"
  ],
  "k.m2.ut.argument/r3-01": [
    "연역"
  ],
  "k.m2.ut.argument/r3-02": [
    "연역"
  ],
  "k.m2.ut.argument/r3-03": [
    "정확성"
  ],
  "k.m2.ut.argument/r3-04": [
    "신뢰성"
  ],
  "k.m2.ut.argument/r3-05": [
    "지금도 그대로인지 최신 자료와 견준다"
  ],
  "k.m2.ut.argument/r3-06": [
    "흑백 논리"
  ],
  "k.m2.ut.argument/r3-07": [
    "부적절한 권위에 호소"
  ],
  "k.m2.ut.argument/r3-08": [
    "대중에 호소"
  ],
  "k.m2.ut.argument/r3-09": [
    "뿌리가 튼튼한 나무가 바람에 쓰러지지 않듯, 기초가 튼튼한 사람은 어려움에 흔들리지 않는다.",
    "컴퓨터에 바이러스가 들어오면 고장이 나듯, 몸에 병균이 들어오면 병이 날 수 있다."
  ],
  "k.m2.ut.argument/r3-10": [
    "말해서 이익을 얻는 쪽의 말이라 따로 확인해야 한다"
  ],
  "k.m2.ut.argument/r3-11": [
    [
      "다섯 번 실험한 결과로 일반 규칙을 정한 글",
      "실험 횟수와 조건이 충분한가"
    ],
    [
      "'모든 ~은 ~이다'로 시작하는 삼단 논법",
      "첫 전제가 참인가"
    ],
    [
      "두 도시를 견주어 결론을 낸 글",
      "견준 비슷한 점이 결론과 관계있는가"
    ]
  ],
  "k.m2.ut.argument/r3-12": [
    "키는 규칙에 대한 의견이 맞는지와 관계없으니 의견의 근거를 따져야 한다"
  ],
  "k.m2.ut.argument/r3-13": [
    "소방 전문가가 화재 때는 엘리베이터를 타지 말라고 했으니 계단으로 피하자.",
    "보건 기관 자료에 따르면 손 씻기가 감기 예방에 도움이 된다."
  ],
  "k.m2.ut.argument/r3-14": [
    "'물 마시는 친구가 많다'를 '쉬는 시간마다 음수대 앞에 줄이 몇 명 서는지 일주일 동안 센 결과'로 바꾼다"
  ],
  "k.m2.ut.argument/r3-15": [
    "흑백논리",
    "흑백 논리"
  ],
  "k.m2.ut.argument/r3-16": [
    "귀납 논증이다.",
    "성급한 일반화의 오류가 있다.",
    "24시간 여는 편의점 하나가 반례가 될 수 있다."
  ],
  "k.m2.ut.argument/r3-17": [
    "이용자가 많다는 것만으로 학습 효과가 좋다고 할 수 없으니, 효과를 보여 주는 조사 자료를 찾아본다"
  ],
  "k.m2.ut.argument/r3-18": [
    "독자가 받아들일 수 있는 참인 전제에서 출발한다"
  ],
  "k.m2.ut.argument/r3-19": [
    [
      "이 영화 안 보면 친구 아니야.",
      "이 영화를 보고 싶지 않은 까닭도 있을 수 있어."
    ],
    [
      "우리 반 한 명이 반대했으니 이 계획은 실패할 거야.",
      "반대한 까닭을 듣고 계획을 보완해 보자."
    ],
    [
      "새 모자를 쓴 날 이겼으니 모자 덕분이야.",
      "이긴 까닭을 경기 내용에서 찾아보자."
    ]
  ],
  "k.m2.ut.argument/r3-20": [
    "근거에서 결론으로 가는 연결이 지나치게 크게 뛰어넘을 때"
  ],
  "k.m2.ut.argument/r3-21": [
    "짝 한 명의 사례 대신 충분한 연구 자료를 들고, '누구나'처럼 지나친 결론을 근거가 보여 주는 만큼으로 줄인다"
  ],
  "k.m2.ut.argument/r3-22": [
    "아침을 먹을 만큼 일찍 일어나는 습관이 함께 작용했을 수 있다.",
    "조사 대상 1000명은 한 학교 학생이라 다른 학교와 다를 수 있다.",
    "'지각하지 않는다'는 결론은 '지각 횟수가 더 적다'보다 지나치게 크다."
  ],
  "k.m2.ut.argument/r3-23": [
    "지난번 일이 아니라 이번 주장과 근거를 따져 달라고 정중히 말하고, 근거를 다시 설명한다"
  ],
  "k.m2.ut.argument/r3-24": [
    "연역은 전제가 참이고 형식이 바르면 결론이 반드시 참이다.",
    "유추는 견주는 비슷한 점이 결론과 관계있을 때 설득력이 생긴다.",
    "다수결로 정하기로 약속한 결정은 대중에 호소하는 오류가 아니다."
  ],
  "k.m2.ut.argument/r3-25": [
    "근거를 모은다 → 네 기준으로 거른다 → 논리적 오류가 없는지 점검한다 → 결론을 근거가 보여 주는 만큼으로 다듬는다"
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

const nodeIds = ["k.m2.argument.method", "k.m2.argument.valid", "k.m2.argument.fallacy", "k.m2.argument.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.m2.ut.argument");
if (!ut) throw new Error("k.m2.ut.argument 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중2 국어 논증 방법 정답 (T182)", () => {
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

  it("고르기 문제의 힌트·풀이는 보기 자리(첫째·둘째…)를 가리키지 않는다", () => {
    const ordinal = /첫째|둘째|셋째|넷째|다섯째|첫 번째|두 번째|세 번째|네 번째/;
    for (const [key, p] of graded) {
      if (p.answer.kind !== "choice") continue;
      const text = [...(p.hints ?? []), p.solution ?? ""].join(" ");
      expect(ordinal.test(text), key).toBe(false);
    }
  });
});
