import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 국어(공통국어1) 4단원 문학 소통과 매체 제작 (T424) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(문학 소통과 창작·수용 맥락, 갈래별 형상화 방법과 시점, 극의 요소, 작품 구성 요소의 관계, 매체 자료 제작과 저작권)는 2022 개정 성취기준 10공국1-05-01·10공국1-05-02·10공국1-05-03·10공국1-06-02로 검토했다. 「진달래꽃」은 1925년 시집에 실린 작품이고, 그 밖의 시·소설·시나리오·회의 기록·해설은 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h1.literature.communication/c1": [
    "창작 맥락"
  ],
  "k.h1.literature.communication/c2": [
    "작품 속 근거가 있다면 두 해석 모두 의미 있는 해석이 될 수 있다"
  ],
  "k.h1.literature.communication/c3": [
    "수용 맥락",
    "수용맥락",
    "수용"
  ],
  "k.h1.literature.communication/p1": [
    "둥근 불빛을 한 장씩 깔아 준다",
    "아무도 고맙다 말하지 않아도"
  ],
  "k.h1.literature.communication/p2": [
    "작품을 꼼꼼히 읽으며 인상 깊은 구절에 표시한다",
    "표시한 구절을 근거로 나의 해석을 정한다",
    "해석과 근거, 나의 경험을 엮어 감상문을 쓴다",
    "쓴 감상문을 친구들과 나누고 다른 해석과 견주어 본다"
  ],
  "k.h1.literature.communication/r1": [
    [
      "[가]",
      "나의 경험(수용 맥락)과 연결해 읽었다"
    ],
    [
      "[나]",
      "근거 없이 느낌만 말했다"
    ],
    [
      "[다]",
      "작가의 창작 맥락을 참고해 읽었다"
    ],
    [
      "[라]",
      "작품 속 구절을 근거로 다른 해석을 내놓았다"
    ]
  ],
  "k.h1.literature.communication/r2": [
    "재미없다고 느낀 까닭을 작품 속 구절을 들어 밝힌다"
  ],
  "k.h1.literature.communication/r3": [
    "둘 다 구절을 근거로 들었으니 서로 다른 해석으로 나눌 만하다"
  ],
  "k.h1.literature.communication/a1": [
    "매체 덕분에 독자의 반응이 창작에 바로 영향을 줄 수 있다"
  ],
  "k.h1.literature.communication/a2": [
    "소설을 읽고 서평을 써서 학급 게시판에 올린다",
    "시를 읽고 친구들과 해석을 나누는 독서 토론을 한다",
    "작품의 결말을 바꿔 써서 친구들과 돌려 읽는다"
  ],
  "k.h1.literature.communication/a3": [
    "나라를 잃은 시대에 되찾고 싶은 자유나 희망을 나타낼 수 있다"
  ],
  "k.h1.literature.communication/a4": [
    "수용 맥락에 따라 작품의 의미가 새롭게 만들어질 수 있다"
  ],
  "k.h1.literature.communication/a5": [
    "서평"
  ],
  "k.h1.literature.communication/d1": [
    "작가의 말은 중요한 참고가 되지만, 작품 속 근거가 있다면 독자의 해석도 소통의 한 부분이 된다"
  ],
  "k.h1.literature.communication/d2": [
    "시대가 바뀌어도 독자들이 새로운 맥락에서 의미를 찾으며 계속 소통할 수 있기 때문이다"
  ],
  "k.h1.literature.communication/g1-1": [
    [
      "창작 맥락",
      "작가가 작품을 쓸 때의 시대와 처지"
    ],
    [
      "수용 맥락",
      "독자가 작품을 읽을 때의 시대와 경험"
    ],
    [
      "서평",
      "작품을 평가해 다른 독자에게 소개하는 글"
    ]
  ],
  "k.h1.literature.communication/g1-2": [
    "작가, 작품, 독자"
  ],
  "k.h1.literature.communication/g1-3": [
    "재창작",
    "바꿔 쓰기",
    "바꿔쓰기",
    "다시 쓰기"
  ],
  "k.h1.literature.communication/g2-1": [
    "별이 나오는 구절과 앞뒤 시어의 관계를 들어 설명한다"
  ],
  "k.h1.literature.communication/g2-2": [
    "감염병으로 집에 머물던 시기에 섬에 갇힌 사람의 소설을 읽고 거리 두기의 외로움을 떠올렸다",
    "반려견을 떠나보낸 경험 때문에 이별을 다룬 시가 더 슬프게 느껴졌다"
  ],
  "k.h1.literature.communication/g2-3": [
    "네 해석은 '혼자'라는 구절을 근거로 했구나.",
    "하지만 나는 다음 연의 '둥근 불빛을 한 장씩 깔아 준다'를 보면 외로움보다 돌봄이 더 크다고 봐.",
    "그래서 이 시는 외로움 속에서도 남을 돌보는 마음을 그렸다고 생각해."
  ],
  "k.h1.literature.communication/g3-1": [
    "서로 다른 반응이 오가면서 작품의 의미가 더 풍부해진다"
  ],
  "k.h1.literature.communication/g3-2": [
    "창작 맥락을 알면 해석이 깊어질 수 있지만, 작품 속 표현과 함께 따져야 한다"
  ],
  "k.h1.literature.communication/g3-3": [
    "'둥근 불빛을 한 장씩 깔아 준다'는 표현에서 남을 돌보는 마음이 느껴진다",
    "'아무도 고맙다 말하지 않아도'를 보면 보답을 바라지 않는 태도가 드러난다"
  ],
  "k.h1.literature.genre/c1": [
    "화자"
  ],
  "k.h1.literature.genre/c2": [
    "지문"
  ],
  "k.h1.literature.genre/c3": [
    "전지적",
    "전지적 작가 시점",
    "전지적작가시점",
    "전지적 작가"
  ],
  "k.h1.literature.genre/p1": [
    [
      "[시]",
      "화자의 정서를 압축된 시어와 심상으로 드러낸다"
    ],
    [
      "[소설]",
      "서술자가 사건과 인물의 속마음을 들려준다"
    ],
    [
      "[시나리오]",
      "장면 번호와 지문, 대사로 행동을 직접 보여 준다"
    ]
  ],
  "k.h1.literature.genre/p2": [
    "준호, 혼자 공을 찬다.",
    "고개를 저으며"
  ],
  "k.h1.literature.genre/r1": [
    "떠나는 임을 붙잡지 않고 보내겠다고 말하지만, 마음속에 깊은 슬픔을 품은 사람"
  ],
  "k.h1.literature.genre/r2": [
    "1연과 4연에서 '나 보기가 역겨워 / 가실 때에는'을 되풀이한다",
    "'-우리다'로 끝나는 말이 여러 연에 나온다"
  ],
  "k.h1.literature.genre/r3": [
    "눈물을 흘리지 않겠다고 말해 오히려 슬픔이 크다는 것을 드러낸다"
  ],
  "k.h1.literature.genre/a1": [
    "3인칭 관찰자 시점"
  ],
  "k.h1.literature.genre/a2": [
    [
      "내 마음은 고요한 호수",
      "은유"
    ],
    [
      "얼음처럼 차가운 손",
      "직유"
    ],
    [
      "바람이 창문을 두드린다",
      "의인"
    ],
    [
      "붉게 물든 저녁 하늘",
      "시각적 심상"
    ]
  ],
  "k.h1.literature.genre/a3": [
    "지문과 대사로 보여 주던 장면을 서술자가 들려주는 방식으로 바꾼다"
  ],
  "k.h1.literature.genre/a4": [
    "인물의 대사와 행동으로 사건을 직접 보여 준다",
    "공연이나 촬영을 위한 대본이라 무대·화면에 맞게 장면을 짠다",
    "지금 눈앞에서 일어나는 일처럼 보여 준다"
  ],
  "k.h1.literature.genre/a5": [
    "운율"
  ],
  "k.h1.literature.genre/d1": [
    "다른 인물들의 속마음까지 보여 줄 수 있지만, '나'의 고백 같은 친밀함은 줄어들 수 있다"
  ],
  "k.h1.literature.genre/d2": [
    "압축된 시어와 비유·상징이 여러 뜻을 함께 떠올리게 하기 때문이다"
  ],
  "k.h1.literature.genre/g1-1": [
    [
      "1인칭 주인공 시점",
      "'나'가 자기 이야기를 한다"
    ],
    [
      "1인칭 관찰자 시점",
      "'나'가 다른 인물의 이야기를 전한다"
    ],
    [
      "3인칭 관찰자 시점",
      "바깥의 서술자가 보이는 것만 전한다"
    ],
    [
      "전지적 작가 시점",
      "바깥의 서술자가 속마음까지 전한다"
    ]
  ],
  "k.h1.literature.genre/g1-2": [
    "해설"
  ],
  "k.h1.literature.genre/g1-3": [
    "상징"
  ],
  "k.h1.literature.genre/g2-1": [
    "전지적 작가 시점 - 서술자가 인물의 속마음을 전한다"
  ],
  "k.h1.literature.genre/g2-2": [
    "어른 시인이 어린아이의 목소리로 쓴 동시",
    "남성 시인이 여성 화자의 목소리로 쓴 시"
  ],
  "k.h1.literature.genre/g2-3": [
    "원작 소설에서 옮길 장면을 고른다",
    "고른 장면의 때와 곳을 정해 장면 번호를 붙인다",
    "소리 내어 읽으며 대사와 지문을 다듬는다"
  ],
  "k.h1.literature.genre/g3-1": [
    "장면 번호(S#)와 때·곳, 배우의 행동을 지시하는 지문"
  ],
  "k.h1.literature.genre/g3-2": [
    "밝은 꽃길 장면에 조용하고 쓸쓸한 음악을 겹쳐 겉과 속의 차이를 드러낸다"
  ],
  "k.h1.literature.genre/g3-3": [
    [
      "'-우리다'의 되풀이",
      "운율을 만들고 화자의 다짐을 강조한다"
    ],
    [
      "진달래꽃을 뿌리는 행동",
      "임에 대한 사랑과 정성을 드러낸다"
    ],
    [
      "'죽어도 아니 눈물 흘리우리다'",
      "말과 속마음을 반대로 하여 슬픔을 강조한다"
    ]
  ],
  "k.h1.literature.genre/g4-1": [
    "보이지 않는 시간인 밤을 자르고 넣고 펴는 물건처럼 나타냈다"
  ],
  "k.h1.literature.genre/g4-2": [
    "보내지 못한 말들이 수아의 가슴에 무겁게 남아 있었다.",
    "수아는 언니가 이 편지를 영영 읽지 않기를 바랐다."
  ],
  "k.h1.literature.genre/g4-3": [
    "\"형은 문 앞에서 한참 서 있었다. 형은 끝내 문을 두드리지 않았다.\""
  ],
  "k.h1.literature.create/c1": [
    "인물, 사건, 배경"
  ],
  "k.h1.literature.create/c2": [
    "스토리보드"
  ],
  "k.h1.literature.create/c3": [
    "출처"
  ],
  "k.h1.literature.create/p1": [
    "할머니를 기다리는 일의 무게가 줄어 배려의 의미가 약해진다"
  ],
  "k.h1.literature.create/p2": [
    [
      "비 오는 밤의 마지막 버스",
      "기다림을 더 절실하게 만든다"
    ],
    [
      "할머니가 늦은 까닭",
      "승객들의 마음이 바뀌는 계기가 된다"
    ],
    [
      "청년이 자리를 내줌",
      "말없는 배려라는 주제를 드러낸다"
    ]
  ],
  "k.h1.literature.create/r1": [
    "인기 가수의 노래 음원을 허락 없이 그대로 쓴다",
    "청년이 자리를 내주는 결말까지 모두 보여 준다",
    "휴대 전화로 보는데 작은 자막을 세 줄 넘게 넣는다"
  ],
  "k.h1.literature.create/r2": [
    "할머니가 버스에 오를 수 있을지 궁금하게 만드는 장면에서 끝낸다"
  ],
  "k.h1.literature.create/r3": [
    "이용 조건이 허락된 공유 음원을 쓰고 출처를 밝히거나, 직접 만든 소리를 쓴다"
  ],
  "k.h1.literature.create/a1": [
    "그림 속 표정과 배경, 말풍선, 짧은 내레이션 칸으로 나누어 보여 준다"
  ],
  "k.h1.literature.create/a2": [
    "한 장에 핵심 시구 하나와 어울리는 그림을 넣는다",
    "넘겨 보는 차례에 따라 시의 흐름을 나눈다"
  ],
  "k.h1.literature.create/a3": [
    "목적과 볼 사람을 정한다",
    "살릴 장면을 골라 스토리보드를 그린다",
    "촬영하고 자막·음악을 넣어 편집한다",
    "친구들의 반응을 듣고 고친다"
  ],
  "k.h1.literature.create/a4": [
    "인물의 선택과 그에 따른 사건의 흐름"
  ],
  "k.h1.literature.create/a5": [
    "자막"
  ],
  "k.h1.literature.create/d1": [
    "바뀐 결말이 영화 속 인물·사건과 어울리는지, 원작의 주제를 어떻게 새롭게 보여 주는지 따진다"
  ],
  "k.h1.literature.create/d2": [
    "오디오북은 목소리와 효과음으로, 웹툰은 그림과 칸 나누기로 장면을 살려야 한다"
  ],
  "k.h1.literature.create/g1-1": [
    [
      "스토리보드",
      "장면을 그림으로 미리 정리한 것"
    ],
    [
      "자막",
      "화면에 글자로 보여 주는 말"
    ],
    [
      "효과음",
      "장면의 분위기를 살리는 소리"
    ]
  ],
  "k.h1.literature.create/g1-2": [
    "쓸쓸한 시어, 어두운 심상, 느린 가락이 함께 슬픈 정서를 만든다"
  ],
  "k.h1.literature.create/g1-3": [
    "저작권"
  ],
  "k.h1.literature.create/g2-1": [
    "이야기가 할머니의 사정과 마음을 중심으로 펼쳐져 사건을 보는 눈이 달라진다"
  ],
  "k.h1.literature.create/g2-2": [
    "직접 찍은 운동장 영상",
    "이용 조건을 확인하고 출처를 밝힌 공유 음원",
    "친구가 그린 그림을 허락받고 이름을 밝혀 쓴 것"
  ],
  "k.h1.literature.create/g2-3": [
    "줄거리를 장면 단위로 나눈다",
    "칸 나누기와 말풍선 위치를 정한 콘티를 그린다",
    "그림을 그리고 대사를 넣어 완성한다"
  ],
  "k.h1.literature.create/g3-1": [
    "큰 자막과 또렷한 내레이션, 천천히 넘어가는 장면을 쓴다"
  ],
  "k.h1.literature.create/g3-2": [
    "꼭 필요한 짧은 문장만 넣고 작품 제목과 작가를 밝힌다"
  ],
  "k.h1.literature.create/g3-3": [
    [
      "학교 게시판에 붙여 오가며 읽게 하기",
      "포스터"
    ],
    [
      "앞이 잘 보이지 않는 친구와 작품 나누기",
      "오디오북"
    ],
    [
      "움직임과 소리로 장면을 생생하게 보여 주기",
      "영상"
    ]
  ],
  "k.h1.literature.theme/c1": [
    "윤동주가 세상을 떠난 뒤인 1948년"
  ],
  "k.h1.literature.theme/c2": [
    "별"
  ],
  "k.h1.literature.theme/p1": [
    "영상에 작가의 삶과 시대를 함께 담을까?"
  ],
  "k.h1.literature.theme/p2": [
    [
      "하은",
      "작가 이야기를 넣으면 시가 역사 공부처럼 느껴질 수 있다"
    ],
    [
      "도윤",
      "시대를 보여 주면 시 속 다짐의 무게가 더 잘 느껴진다"
    ]
  ],
  "k.h1.literature.theme/r1": [
    "윤동주는 일제 강점기에 일본에서 유학하던 중 독립운동을 했다는 혐의로 붙잡혔고, 1945년 2월 후쿠오카 형무소에서 스물일곱 살에 세상을 떠났다. 그래서 「서시」를 시대의 어둠 속에서 양심을 지키려 한 다짐으로 읽는 사람이 많다."
  ],
  "k.h1.literature.theme/r2": [
    "시의 정서와 이미지를 중심으로 만들고, 끝에 짧은 자막으로 작가와 쓴 때를 소개한다"
  ],
  "k.h1.ut.literature/r1-01": [
    "창작 맥락"
  ],
  "k.h1.ut.literature/r1-02": [
    "화자"
  ],
  "k.h1.ut.literature/r1-03": [
    "S#"
  ],
  "k.h1.ut.literature/r1-04": [
    "목적과 볼 사람"
  ],
  "k.h1.ut.literature/r1-05": [
    "수용",
    "수용 맥락",
    "수용맥락"
  ],
  "k.h1.ut.literature/r1-06": [
    "직유"
  ],
  "k.h1.ut.literature/r1-07": [
    "이용 조건을 확인하고 출처를 밝힌다"
  ],
  "k.h1.ut.literature/r1-08": [
    "소설"
  ],
  "k.h1.ut.literature/r1-09": [
    "어머니: 얘야, 밥 먹어라.",
    "아들: 금방 갈게요."
  ],
  "k.h1.ut.literature/r1-10": [
    [
      "1인칭 주인공 시점",
      "자기 이야기를 하는 '나'"
    ],
    [
      "3인칭 관찰자 시점",
      "겉모습만 전하는 바깥 서술자"
    ],
    [
      "전지적 작가 시점",
      "속마음까지 아는 바깥 서술자"
    ]
  ],
  "k.h1.ut.literature/r1-11": [
    "수미상관"
  ],
  "k.h1.ut.literature/r1-12": [
    "작품을 읽고 나의 해석과 근거를 정리한다",
    "토론에서 해석과 근거를 주고받는다",
    "토론이 끝난 뒤 들은 해석을 떠올리며 내 생각을 다듬어 정리한다"
  ],
  "k.h1.ut.literature/r1-13": [
    "그림과 칸, 말풍선"
  ],
  "k.h1.ut.literature/r1-14": [
    "반어"
  ],
  "k.h1.ut.literature/r1-15": [
    "인물의 행동과 사건의 의미도 함께 달라질 수 있다"
  ],
  "k.h1.ut.literature/r1-16": [
    "기후 위기 뉴스를 본 뒤 가뭄을 다룬 옛시조를 환경 문제와 이어 읽었다",
    "전학 온 경험이 있어서 낯선 곳에 간 주인공의 마음에 깊이 공감했다"
  ],
  "k.h1.ut.literature/r1-17": [
    "\"그는 웃었다. 잠시 뒤 그는 말없이 고개를 숙였다.\""
  ],
  "k.h1.ut.literature/r1-18": [
    [
      "의인",
      "나무가 팔을 벌려 아이를 안는다"
    ],
    [
      "상징",
      "평화를 뜻하는 비둘기"
    ],
    [
      "청각적 심상",
      "졸졸 흐르는 시냇물 소리"
    ]
  ],
  "k.h1.ut.literature/r1-19": [
    "보는 사람이 궁금증을 느껴 책을 직접 읽고 싶게 하려고"
  ],
  "k.h1.ut.literature/r1-20": [
    "시를 여러 번 읽고 정서와 장면을 떠올린다",
    "장면별 화면·자막·소리를 스토리보드로 정한다",
    "촬영·편집한 뒤 다시 보며 고친다"
  ],
  "k.h1.ut.literature/r1-21": [
    "떠나는 임을 보내 주겠다는 말 속에 이별의 아픔을 감추고 있다"
  ],
  "k.h1.ut.literature/r1-22": [
    "바람이 거세게 불어 창문이 덜컹거렸다.",
    "언니는 대답 없이 창문을 닫았다."
  ],
  "k.h1.ut.literature/r1-23": [
    "각 해석이 작품 속 사건과 인물의 변화를 근거로 잘 설명하는가"
  ],
  "k.h1.ut.literature/r1-24": [
    "시의 화자는 시인이 작품을 위해 만든 목소리로, 시인과 같지 않을 수 있다"
  ],
  "k.h1.ut.literature/r1-25": [
    [
      "주인공을 어린이에서 노인으로",
      "사건을 겪는 경험과 태도"
    ],
    [
      "배경을 조선 시대에서 오늘날로",
      "인물이 겪는 사회적 문제와 갈등"
    ],
    [
      "시점을 1인칭에서 전지적으로",
      "독자가 알 수 있는 속마음의 범위"
    ]
  ],
  "k.h1.ut.literature/r2-01": [
    "문학 소통"
  ],
  "k.h1.ut.literature/r2-02": [
    "방백"
  ],
  "k.h1.ut.literature/r2-03": [
    "의인"
  ],
  "k.h1.ut.literature/r2-04": [
    "1인칭 주인공 시점"
  ],
  "k.h1.ut.literature/r2-05": [
    "심상"
  ],
  "k.h1.ut.literature/r2-06": [
    "여러 장을 넘겨 보며 핵심을 짧게 전한다"
  ],
  "k.h1.ut.literature/r2-07": [
    "남이 찍은 사진"
  ],
  "k.h1.ut.literature/r2-08": [
    "화자, 시어, 운율, 심상"
  ],
  "k.h1.ut.literature/r2-09": [
    "작품이 쓰인 때의 사회 상황",
    "작가가 작품을 쓸 무렵 겪은 일"
  ],
  "k.h1.ut.literature/r2-10": [
    "3인칭 관찰자 시점"
  ],
  "k.h1.ut.literature/r2-11": [
    [
      "해설",
      "때: 여름 오후. 곳: 바닷가 마을"
    ],
    [
      "지문",
      "(조개껍데기를 주우며)"
    ],
    [
      "대사",
      "누나: 이거 봐, 진짜 예쁘다!"
    ]
  ],
  "k.h1.ut.literature/r2-12": [
    "감상문",
    "독후감"
  ],
  "k.h1.ut.literature/r2-13": [
    "소개할 작품의 핵심을 정한다",
    "장마다 들어갈 문구와 그림을 정한다",
    "만든 카드 뉴스를 올리고 반응을 살핀다"
  ],
  "k.h1.ut.literature/r2-14": [
    "배경이 인물의 정서와 분위기에 영향을 준다"
  ],
  "k.h1.ut.literature/r2-15": [
    "따옴표로 묶고 작가와 작품 이름을 밝힌다"
  ],
  "k.h1.ut.literature/r2-16": [
    "'얼어붙은 강'이라는 표현에서 화자의 막막한 마음이 느껴졌다",
    "주인공이 끝내 사과하는 장면에서 용기가 무엇인지 생각하게 되었다"
  ],
  "k.h1.ut.literature/r2-17": [
    "표정과 행동을 지시하는 지문, 인물의 대사로 드러낸다"
  ],
  "k.h1.ut.literature/r2-18": [
    [
      "오디오북",
      "목소리 연기와 효과음"
    ],
    [
      "웹툰",
      "칸 나누기와 말풍선"
    ],
    [
      "영상",
      "카메라 구도와 배경 음악"
    ]
  ],
  "k.h1.ut.literature/r2-19": [
    "하나의 해석만 정답으로 여겨, 스스로 근거를 찾아 의미를 만드는 소통을 놓칠 수 있다"
  ],
  "k.h1.ut.literature/r2-20": [
    "인물의 감정을 자세히 전한다"
  ],
  "k.h1.ut.literature/r2-21": [
    "서술자가 속마음을 말하지 않고 행동으로 보여 준다"
  ],
  "k.h1.ut.literature/r2-22": [
    "쉬운 말로 된 짧은 자막",
    "동화 속 장면을 담은 따뜻한 그림"
  ],
  "k.h1.ut.literature/r2-23": [
    "배경 묘사에 담긴 그리움이나 애정을 더 깊이 이해할 수 있다"
  ],
  "k.h1.ut.literature/r2-24": [
    "그리움의 대상과 정서가 달라져 작품 전체의 의미가 바뀐다"
  ],
  "k.h1.ut.literature/r2-25": [
    [
      "인기 웹툰의 그림을 영상에 넣고 싶을 때",
      "작가의 허락을 받거나 이용 조건을 확인한다"
    ],
    [
      "원작 문장을 자막으로 넣을 때",
      "꼭 필요한 만큼 짧게 쓰고 출처를 밝힌다"
    ],
    [
      "친구 목소리로 낭송을 녹음할 때",
      "친구에게 쓰임새를 알리고 동의를 받는다"
    ]
  ],
  "k.h1.ut.literature/r3-01": [
    "수용 맥락이 다르기 때문이다"
  ],
  "k.h1.ut.literature/r3-02": [
    "운율"
  ],
  "k.h1.ut.literature/r3-03": [
    "시나리오"
  ],
  "k.h1.ut.literature/r3-04": [
    "3인칭 관찰자 시점"
  ],
  "k.h1.ut.literature/r3-05": [
    "북트레일러",
    "북 트레일러"
  ],
  "k.h1.ut.literature/r3-06": [
    "작품 속 구절이나 장면"
  ],
  "k.h1.ut.literature/r3-07": [
    "이용 조건이 허락된 음원"
  ],
  "k.h1.ut.literature/r3-08": [
    "시각적 심상"
  ],
  "k.h1.ut.literature/r3-09": [
    "희곡",
    "시나리오"
  ],
  "k.h1.ut.literature/r3-10": [
    [
      "서평",
      "작품을 평가해 다른 독자에게 소개한다"
    ],
    [
      "독서 토론",
      "서로의 해석과 근거를 주고받는다"
    ],
    [
      "재창작",
      "작품의 일부를 바꾸어 새로 쓴다"
    ]
  ],
  "k.h1.ut.literature/r3-11": [
    "꾹 참고 있는 슬픔이나 분함"
  ],
  "k.h1.ut.literature/r3-12": [
    "독백"
  ],
  "k.h1.ut.literature/r3-13": [
    "원래 결말과 그 의미를 정리한다",
    "새 결말과 그에 맞게 바꿀 인물·사건을 정한다",
    "새 결말을 쓰고 앞부분과 어울리는지 살핀다"
  ],
  "k.h1.ut.literature/r3-14": [
    "움직임과 목소리, 소리"
  ],
  "k.h1.ut.literature/r3-15": [
    "공유 저작물을 이용 조건대로 쓰고 출처를 밝혔다"
  ],
  "k.h1.ut.literature/r3-16": [
    "가뭄이 든 마을이라는 배경 때문에 인물들이 물을 두고 다툰다",
    "주인공의 고집 센 성격이 결말의 비극을 부른다"
  ],
  "k.h1.ut.literature/r3-17": [
    "'나'의 속마음이 생생하게 드러나 독자가 가깝게 느낀다"
  ],
  "k.h1.ut.literature/r3-18": [
    [
      "나라를 잃은 시대에 쓰였다는 설명을 듣고 읽은 독자",
      "창작 맥락"
    ],
    [
      "이사로 친구와 헤어진 경험을 떠올린 독자",
      "수용 맥락"
    ]
  ],
  "k.h1.ut.literature/r3-19": [
    "고양이의 기다림 같은 정서를 압축된 시어와 심상으로 나타낸다"
  ],
  "k.h1.ut.literature/r3-20": [
    "무대에서 보여 줄 수 있는 장소와 인물 수에 맞게 장면을 줄이고 다듬는다"
  ],
  "k.h1.ut.literature/r3-21": [
    "임과 함께하는 밤을 길게 늘이고 싶은 그리움"
  ],
  "k.h1.ut.literature/r3-22": [
    "'바람'을 시련으로 본 해석이 새로웠어요. 저는 '변화'로 읽었어요.",
    "3연 장면의 음악이 시의 쓸쓸함과 잘 어울렸어요."
  ],
  "k.h1.ut.literature/r3-23": [
    "1인칭 관찰자 시점 - 누나의 속마음을 감추어 궁금증을 키운다"
  ],
  "k.h1.ut.literature/r3-24": [
    "낭송 영상 - 소리로 가락과 되풀이를 직접 들려줄 수 있어서"
  ],
  "k.h1.ut.literature/r3-25": [
    [
      "비 내리는 어두운 골목을 오래 비춘다",
      "배경과 분위기"
    ],
    [
      "주인공의 떨리는 손을 크게 보여 준다",
      "인물의 심리"
    ],
    [
      "두 인물이 마주 서서 언성을 높인다",
      "인물 사이의 갈등"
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

const nodeIds = ["k.h1.literature.communication", "k.h1.literature.genre", "k.h1.literature.create", "k.h1.literature.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h1.ut.literature");
if (!ut) throw new Error("k.h1.ut.literature 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 국어(공통국어1) 4단원 문학 소통과 매체 제작 (T424) 정답", () => {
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
