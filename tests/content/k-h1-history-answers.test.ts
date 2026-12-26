import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 국어(공통국어2) 8단원 국어의 변화와 한국 문학사 (T428) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(국어의 시대별 변화와 의미 변화, 한글 맞춤법 총칙·두음 법칙·사이시옷·띄어쓰기, 한국 문학사의 갈래와 흐름)는 2022 개정 성취기준 10공국2-04-01·10공국2-04-02·10공국2-05-01·10공국2-05-02와 한글 맞춤법(문화체육관광부 고시)으로 검토했다. 해설·대화·그림일기는 새로 지은 글이고, 옛 작품은 1929년 이전 작품을 현대 표기로 옮겼다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h1.history.change/c1": [
    "이어적기"
  ],
  "k.h1.history.change/c2": [
    "의미 이동"
  ],
  "k.h1.history.change/c3": [
    "방점"
  ],
  "k.h1.history.change/p1": [
    "받침을 뒤로 넘겨 적는 이어적기",
    "글자 왼쪽에 찍은 점",
    "지금은 쓰지 않는 ㆍ(아래아)"
  ],
  "k.h1.history.change/p2": [
    "훈민정음이 만들어진다",
    "방점이 사라진다",
    "ㆍ(아래아)가 표기에서 빠진다"
  ],
  "k.h1.history.change/r1": [
    "친구끼리는 쓰되 공공 안내문엔 쉬운 말을 쓴다"
  ],
  "k.h1.history.change/r2": [
    "'어리다'가 '나이가 적다'로 바뀐 것"
  ],
  "k.h1.history.change/r3": [
    "언어는 어느 시대에나 변해 왔다"
  ],
  "k.h1.history.change/a1": [
    [
      "얼굴: 몸 전체의 형체 → 낯",
      "의미 축소"
    ],
    [
      "다리: 사람의 다리 → 물건의 다리도",
      "의미 확대"
    ],
    [
      "어엿브다: 불쌍하다 → 예쁘다",
      "의미 이동"
    ]
  ],
  "k.h1.history.change/a2": [
    "'무인 안내기에서 발급하세요'"
  ],
  "k.h1.history.change/a3": [
    "지금보다 모음 조화가 잘 지켜졌다",
    "방점으로 성조를 나타냈다"
  ],
  "k.h1.history.change/a4": [
    "지금 쓰는 말도 옛말이 바뀌어 생긴 것이다"
  ],
  "k.h1.history.change/a5": [
    "통일안",
    "한글 맞춤법 통일안",
    "한글맞춤법통일안"
  ],
  "k.h1.history.change/d1": [
    "줄임말이 늘었고, 쉬운 말 다듬기 노력도 있었다"
  ],
  "k.h1.history.change/d2": [
    "외래어를 쉬운 말로 바꾸자는 제안에 의견을 낸다"
  ],
  "k.h1.history.change/g1-1": [
    [
      "ㆍ",
      "아래아"
    ],
    [
      "ㅿ",
      "반치음"
    ],
    [
      "ㆁ",
      "옛이응"
    ]
  ],
  "k.h1.history.change/g1-2": [
    "중세 국어"
  ],
  "k.h1.history.change/g1-3": [
    "축소",
    "의미 축소",
    "의미축소"
  ],
  "k.h1.history.change/g2-1": [
    "뜻이 전혀 다른 것으로 옮겨 간 의미 이동이다"
  ],
  "k.h1.history.change/g2-2": [
    "새로운 물건과 기술이 생겨 이름이 필요해졌다",
    "다른 나라와의 교류로 새 낱말이 들어왔다",
    "사회의 생각과 문화가 달라졌다"
  ],
  "k.h1.history.change/g2-3": [
    "누니"
  ],
  "k.h1.history.change/g3-1": [
    "뜻이 좋고, 다듬은 말이 실제로 쓰이는지도 살핀다"
  ],
  "k.h1.history.change/g3-2": [
    "안내문에서 알기 어려운 낱말을 찾는다",
    "뜻을 살리는 쉬운 말을 찾아 바꾼다",
    "다듬은 안내문을 여러 사람에게 보여 알아듣는지 확인한다"
  ],
  "k.h1.history.change/g3-3": [
    "\"할아버지, 오늘 생일잔치에 오세요?\""
  ],
  "k.h1.history.spelling/c1": [
    "어법에 맞도록 적는다"
  ],
  "k.h1.history.spelling/c2": [
    "역사"
  ],
  "k.h1.history.spelling/c3": [
    "사이시옷"
  ],
  "k.h1.history.spelling/p1": [
    "② 횟집 앞 잔디밭에서 친구와 피자를 먹을수있었다.",
    "③ 돌아오는 길에 동생이 '이 장난감 갯수가 몇 개야?' 하고 물었다.",
    "④ 집에 와서 백분률 계산 숙제를 했다."
  ],
  "k.h1.history.spelling/p2": [
    [
      "먹을수있었다",
      "먹을 수 있었다"
    ],
    [
      "갯수",
      "개수"
    ],
    [
      "백분률",
      "백분율"
    ]
  ],
  "k.h1.history.spelling/r1": [
    "피자값"
  ],
  "k.h1.history.spelling/r2": [
    "뒷말이 이미 거센소리라서"
  ],
  "k.h1.history.spelling/r3": [
    "전셋집",
    "순댓국"
  ],
  "k.h1.history.spelling/a1": [
    "노인",
    "예의"
  ],
  "k.h1.history.spelling/a2": [
    "\"할 수 있는 만큼 해 보자.\""
  ],
  "k.h1.history.spelling/a3": [
    "'률' 앞이 모음이나 ㄴ 받침이 아니라서"
  ],
  "k.h1.history.spelling/a4": [
    "순우리말이 하나라도 들어 있는지 본다",
    "앞말이 모음으로 끝나는지 본다",
    "뒷말이 된소리로 나거나 ㄴ 소리가 덧나는지 본다"
  ],
  "k.h1.history.spelling/a5": [
    "숫자"
  ],
  "k.h1.history.spelling/d1": [
    "낱말 모양이 일정해야 뜻을 쉽게 알아보기 때문이다"
  ],
  "k.h1.history.spelling/d2": [
    "놀리지 말고 바른 표기를 정중히 알려 준다"
  ],
  "k.h1.history.spelling/g1-1": [
    [
      "낙원",
      "두음 법칙"
    ],
    [
      "냇가",
      "사이시옷"
    ],
    [
      "꽃이",
      "원래 모양 밝혀 적기"
    ]
  ],
  "k.h1.history.spelling/g1-2": [
    "띄어"
  ],
  "k.h1.history.spelling/g1-3": [
    "두음",
    "두음 법칙",
    "두음법칙"
  ],
  "k.h1.history.spelling/g2-1": [
    "코+날 [콘날]",
    "깨+잎 [깬닙]"
  ],
  "k.h1.history.spelling/g2-2": [
    "한자어끼리이고 예외 여섯에도 들지 않아서"
  ],
  "k.h1.history.spelling/g2-3": [
    "'연도별'은 '년'이 첫머리라서"
  ],
  "k.h1.history.spelling/g3-1": [
    "둘 다 바르다"
  ],
  "k.h1.history.spelling/g3-2": [
    "\"학교에서처럼 조용히 해.\"",
    "\"사과 세 개를 샀다.\""
  ],
  "k.h1.history.spelling/g3-3": [
    "끝소리가 분명히 [이]로 나서"
  ],
  "k.h1.history.spelling/g4-1": [
    "소리가 [머리말]로 덧나지 않아서"
  ],
  "k.h1.history.spelling/g4-2": [
    "찻잔",
    "곳간"
  ],
  "k.h1.history.spelling/g4-3": [
    "\"그 일은 아직 안 됐어.\" / \"혼자 남은 동생이 참 안됐다.\""
  ],
  "k.h1.history.literary/c1": [
    "향가"
  ],
  "k.h1.history.literary/c2": [
    "고려 가요"
  ],
  "k.h1.history.literary/c3": [
    "주체",
    "주체적",
    "주체적 해석"
  ],
  "k.h1.history.literary/p1": [
    [
      "[가]",
      "고려 가요"
    ],
    [
      "[나]",
      "시조"
    ],
    [
      "[다]",
      "신체시"
    ]
  ],
  "k.h1.history.literary/p2": [
    "첫 음보 '임 향한'이 세 음절이다"
  ],
  "k.h1.history.literary/r1": [
    "수아: 화자는 시름이 많아서 괴로운 현실을 떠나 청산으로 가고 싶어 하는 것 같아. '너보다 시름 많은 나'가 근거야.",
    "태민: 나는 청산을 자연 속 이상적인 삶으로 읽었어. 머루와 다래를 먹으며 소박하게 살고 싶은 마음이지."
  ],
  "k.h1.history.literary/r2": [
    "자기 삶과 이어 읽으며 문학을 생활화했다"
  ],
  "k.h1.history.literary/r3": [
    "해설서도 참고하되, 다른 해석도 따져 보자"
  ],
  "k.h1.history.literary/a1": [
    "향가",
    "고려 가요",
    "신체시"
  ],
  "k.h1.history.literary/a2": [
    "판소리계 소설"
  ],
  "k.h1.history.literary/a3": [
    "신체시를 읽으며 개화기 사람들의 새 시대에 대한 기대를 떠올렸다",
    "「단심가」를 고려 말 왕조가 바뀌던 때와 이어 읽었다"
  ],
  "k.h1.history.literary/a4": [
    "「홍길동전」"
  ],
  "k.h1.history.literary/a5": [
    "가사"
  ],
  "k.h1.history.literary/d1": [
    "옛사람의 마음을 이해하고 지금의 나를 돌아본다"
  ],
  "k.h1.history.literary/d2": [
    "서로의 근거를 듣고 함께 따져 본다"
  ],
  "k.h1.history.literary/g1-1": [
    [
      "「구지가」",
      "고대"
    ],
    [
      "「가시리」",
      "고려"
    ],
    [
      "「관동별곡」",
      "조선"
    ]
  ],
  "k.h1.history.literary/g1-2": [
    "3장 6구, 종장 첫 음보는 세 음절"
  ],
  "k.h1.history.literary/g1-3": [
    "신소설"
  ],
  "k.h1.history.literary/g2-1": [
    "새 시대를 열 젊은 세대에 대한 기대를 담았다"
  ],
  "k.h1.history.literary/g2-2": [
    "판소리로 불리던 이야기가 소설로 정착했다",
    "말을 재치 있게 늘어놓는 표현과 해학이 많다"
  ],
  "k.h1.history.literary/g2-3": [
    "지은이와 시대를 알면 '임'을 달리 읽을 수 있다"
  ],
  "k.h1.history.literary/g3-1": [
    "재물에 눈먼 조선 후기 사람들을 비춘 인물로 본다"
  ],
  "k.h1.history.literary/g3-2": [
    "작품을 꼼꼼히 읽고 눈에 띄는 구절을 표시한다",
    "표시한 구절을 근거로 나의 첫 해석을 세운다",
    "다른 사람의 해석과 견주어 내 해석을 다듬는다"
  ],
  "k.h1.history.literary/g3-3": [
    "기록한 사람들의 눈도 담겼을 수 있음을 생각한다"
  ],
  "k.h1.history.theme/c1": [
    "판소리로 불리다 소설로 정착했다"
  ],
  "k.h1.history.theme/c2": [
    "암행어사",
    "어사",
    "어사또"
  ],
  "k.h1.history.theme/p1": [
    "원작을 살릴까, 새롭게 바꿀까?"
  ],
  "k.h1.history.theme/p2": [
    [
      "수빈",
      "고전의 매력은 원작을 살릴 때 잘 드러난다"
    ],
    [
      "준호",
      "시대가 바뀌면 인물도 새롭게 해석할 수 있다"
    ]
  ],
  "k.h1.history.theme/r1": [
    "몽룡이 한양으로 떠난 뒤 새로 온 사또 변학도는 춘향에게 자기 뜻을 따르라고 강요한다. 춘향은 끝까지 거절하다 옥에 갇힌다."
  ],
  "k.h1.history.theme/r2": [
    "판소리 말맛은 살리고, 춘향이 직접 잘못을 알리는 장면을 더한다"
  ],
  "k.h1.ut.history/r1-01": [
    "ㆆ"
  ],
  "k.h1.ut.history/r1-02": [
    "표준어를 소리대로 적되, 어법에 맞도록 한다"
  ],
  "k.h1.ut.history/r1-03": [
    "향찰"
  ],
  "k.h1.ut.history/r1-04": [
    "전봇대"
  ],
  "k.h1.ut.history/r1-05": [
    "종장"
  ],
  "k.h1.ut.history/r1-06": [
    "의미 축소"
  ],
  "k.h1.ut.history/r1-07": [
    "신소설"
  ],
  "k.h1.ut.history/r1-08": [
    "니믈"
  ],
  "k.h1.ut.history/r1-09": [
    "'어리다': 의미 이동",
    "'얼굴': 의미 축소"
  ],
  "k.h1.ut.history/r1-10": [
    "\"사과 두 개\""
  ],
  "k.h1.ut.history/r1-11": [
    "남녀"
  ],
  "k.h1.ut.history/r1-12": [
    "「청산별곡」",
    "「춘향전」",
    "「혈의 누」"
  ],
  "k.h1.ut.history/r1-13": [
    "\"눈여겨본 구절로 네 생각을 말해 봐.\""
  ],
  "k.h1.ut.history/r1-14": [
    "모음",
    "홀소리"
  ],
  "k.h1.ut.history/r1-15": [
    "'스스로 입실 확인'"
  ],
  "k.h1.ut.history/r1-16": [
    "횟수",
    "나뭇잎"
  ],
  "k.h1.ut.history/r1-17": [
    "누니 → 눈이",
    "니믈 → 님을"
  ],
  "k.h1.ut.history/r1-18": [
    [
      "「단심가」",
      "고려 말 왕조가 바뀌던 때"
    ],
    [
      "「해에게서 소년에게」",
      "개화기 새 시대에 대한 기대"
    ],
    [
      "「흥부전」",
      "조선 후기 재물을 중시하는 사회"
    ]
  ],
  "k.h1.ut.history/r1-19": [
    "예외 여섯 낱말에 들기 때문이다"
  ],
  "k.h1.ut.history/r1-20": [
    "근거가 있다면 둘 다 인정할 수 있다"
  ],
  "k.h1.ut.history/r1-21": [
    "소리가 [인사말]로 덧나지 않아서"
  ],
  "k.h1.ut.history/r1-22": [
    "\"신분 차별에 맞선 춘향의 의지는 오늘날 평등의 가치와도 이어진다.\"",
    "\"몽룡의 도움으로만 문제가 풀리는 결말은 아쉽다. 춘향이 스스로 맞서는 장면이 더 있었으면 한다.\""
  ],
  "k.h1.ut.history/r1-23": [
    "마지막 두 구가 감탄사로 시작해 정서를 모은다"
  ],
  "k.h1.ut.history/r1-24": [
    "뒷편",
    "오후 세시에",
    "준비할수"
  ],
  "k.h1.ut.history/r1-25": [
    "가: 작품 속 구절을 근거로 해석했다"
  ],
  "k.h1.ut.history/r2-01": [
    "1933년 통일안의 띄어쓰기"
  ],
  "k.h1.ut.history/r2-02": [
    "노인"
  ],
  "k.h1.ut.history/r2-03": [
    "후렴구",
    "후렴",
    "여음구",
    "여음"
  ],
  "k.h1.ut.history/r2-04": [
    "'불쌍하다'에서 '예쁘다'로 바뀌었다"
  ],
  "k.h1.ut.history/r2-05": [
    "뒷말이 이미 거센소리일 때"
  ],
  "k.h1.ut.history/r2-06": [
    "3",
    "세",
    "3음절",
    "세 음절",
    "셋"
  ],
  "k.h1.ut.history/r2-07": [
    "\"아는 것이 힘이다.\""
  ],
  "k.h1.ut.history/r2-08": [
    "허균"
  ],
  "k.h1.ut.history/r2-09": [
    "방점이 쓰이지 않게 되었다",
    "ㆍ(아래아)의 소리가 다른 모음으로 바뀌어 갔다"
  ],
  "k.h1.ut.history/r2-10": [
    "'출석률'. '률' 앞이 ㄱ 받침이라서"
  ],
  "k.h1.ut.history/r2-11": [
    [
      "「가시리」",
      "고려 가요"
    ],
    [
      "「관동별곡」",
      "가사"
    ],
    [
      "「혈의 누」",
      "신소설"
    ]
  ],
  "k.h1.ut.history/r2-12": [
    "새말은 늘 생겨 왔고, 상황에 맞게 쓰면 된다"
  ],
  "k.h1.ut.history/r2-13": [
    "고려 말 시조 형식이 생겨났다",
    "조선 전기에 사대부를 중심으로 널리 지어졌다",
    "조선 후기에는 길이가 길어진 사설시조도 나타났다"
  ],
  "k.h1.ut.history/r2-14": [
    "셋방"
  ],
  "k.h1.ut.history/r2-15": [
    "\"할머니, 점심 메뉴 좀 추천해 주세요.\""
  ],
  "k.h1.ut.history/r2-16": [
    "\"오늘은 왠지 설렌다.\"",
    "\"웬일로 일찍 왔니?\""
  ],
  "k.h1.ut.history/r2-17": [
    "의미 확대"
  ],
  "k.h1.ut.history/r2-18": [
    "리듬과 흥을 더하고 연을 나눈다"
  ],
  "k.h1.ut.history/r2-19": [
    "\"「혈의 누」는 개화기 새 교육과 문물에 대한 관심을 담았다.\"",
    "\"판소리계 소설의 해학에는 양반을 꼬집는 서민의 목소리가 담겼다.\""
  ],
  "k.h1.ut.history/r2-20": [
    "'-ㄹ게'. 소리와 달리 예사소리로 적는 어미라서"
  ],
  "k.h1.ut.history/r2-21": [
    "'고랭지'의 '랭'은 첫머리가 아니라서"
  ],
  "k.h1.ut.history/r2-22": [
    "\"착한 사람이 복을 받는 결말은 시원하지만, 가난을 개인의 착함만으로 풀어 아쉽다.\"",
    "\"놀부의 욕심은 오늘날 이웃을 돌보지 않는 모습과도 닮았다.\""
  ],
  "k.h1.ut.history/r2-23": [
    "여러 사람이 다듬었을 가능성을 놓친다"
  ],
  "k.h1.ut.history/r2-24": [
    "뒷뜰",
    "만두국"
  ],
  "k.h1.ut.history/r2-25": [
    "사랑과 저항의 주제가 시대를 넘어 공감을 얻기 때문이다"
  ],
  "k.h1.ut.history/r3-01": [
    "근대 국어"
  ],
  "k.h1.ut.history/r3-02": [
    "조사"
  ],
  "k.h1.ut.history/r3-03": [
    "확대",
    "의미 확대",
    "의미확대"
  ],
  "k.h1.ut.history/r3-04": [
    "시조"
  ],
  "k.h1.ut.history/r3-05": [
    "년세"
  ],
  "k.h1.ut.history/r3-06": [
    "생활"
  ],
  "k.h1.ut.history/r3-07": [
    "ㆍ(아래아)"
  ],
  "k.h1.ut.history/r3-08": [
    "뒷말 첫소리가 거센소리다"
  ],
  "k.h1.ut.history/r3-09": [
    "해설서의 해석을 참고만 하고 내 근거를 세운다",
    "다른 해석과 견주어 내 해석을 다듬는다"
  ],
  "k.h1.ut.history/r3-10": [
    "'예약 부도 막기'"
  ],
  "k.h1.ut.history/r3-11": [
    "고대 국어",
    "중세 국어",
    "근대 국어",
    "현대 국어"
  ],
  "k.h1.ut.history/r3-12": [
    "콧등"
  ],
  "k.h1.ut.history/r3-13": [
    "고수"
  ],
  "k.h1.ut.history/r3-14": [
    "그 시대의 표기 원칙이 지금과 달랐을 뿐이다"
  ],
  "k.h1.ut.history/r3-15": [
    "각 시대 맥락을 살피고 공통 주제를 찾는다"
  ],
  "k.h1.ut.history/r3-16": [
    "낙원",
    "남녀",
    "내일"
  ],
  "k.h1.ut.history/r3-17": [
    "방점으로 성조를 표시했다"
  ],
  "k.h1.ut.history/r3-18": [
    [
      "두음 법칙",
      "양심"
    ],
    [
      "사이시옷",
      "나뭇잎"
    ],
    [
      "의존 명사 띄어쓰기",
      "할 수 있다"
    ]
  ],
  "k.h1.ut.history/r3-19": [
    "'시름 많은 나'로 화자 처지를 다시 보자"
  ],
  "k.h1.ut.history/r3-20": [
    "다듬은 말이 정말 쉬운지 확인해 고친다"
  ],
  "k.h1.ut.history/r3-21": [
    "소리가 덧나지 않아서"
  ],
  "k.h1.ut.history/r3-22": [
    "옛 정형시에서 벗어나 자유시로 가는 길목에 놓인 작품이다",
    "새 시대와 젊은 세대에 대한 기대를 담았다"
  ],
  "k.h1.ut.history/r3-23": [
    "고유어 수 표현을 바르게 알린다"
  ],
  "k.h1.ut.history/r3-24": [
    "\"춘향이 끝까지 거절하는 장면을 보면, 이 작품은 사랑만큼이나 부당한 권력에 맞서는 용기를 말한다.\"",
    "\"암행어사 출두 장면의 통쾌함은 백성을 괴롭히는 관리를 벌하고 싶던 사람들의 바람을 보여 준다.\""
  ],
  "k.h1.ut.history/r3-25": [
    "근거를 따지면 두 해석 모두 의미가 있다"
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

const nodeIds = ["k.h1.history.change", "k.h1.history.spelling", "k.h1.history.literary", "k.h1.history.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h1.ut.history");
if (!ut) throw new Error("k.h1.ut.history 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 국어(공통국어2) 8단원 국어의 변화와 한국 문학사 (T428) 정답", () => {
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
