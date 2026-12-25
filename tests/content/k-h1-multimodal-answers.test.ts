import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 국어(공통국어2) 6단원 복합양식 읽기와 매체 비평 (T426) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(복합양식 글의 관점·의도·표현 방법 평가, 그래프 읽기, 주제 통합적 읽기와 신뢰성, 사회적 독서와 매체 비평의 기준)는 2022 개정 성취기준 10공국2-02-01·10공국2-02-02·10공국2-02-03·10공국2-06-01로 검토했다. 포스터·카드 뉴스·자료·비평·독서 모임 기록과 해설은 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h1.multimodal.multimodal/c1": [
    "복합양식 글"
  ],
  "k.h1.multimodal.multimodal/c2": [
    "어떤 장면을 고르고 잘랐는지에 만든 사람의 관점이 담긴다"
  ],
  "k.h1.multimodal.multimodal/c3": [
    "출처"
  ],
  "k.h1.multimodal.multimodal/p1": [
    "세로축이 30에서 시작해 실제보다 늘어난 정도가 크게 보인다"
  ],
  "k.h1.multimodal.multimodal/p2": [
    "갈라진 논바닥 사진을 화면 가득 넣었다",
    "'마실 물이 없다?'를 큰 글씨로 썼다"
  ],
  "k.h1.multimodal.multimodal/r1": [
    "청소년에게 음료를 팔려는 것"
  ],
  "k.h1.multimodal.multimodal/r2": [
    "고카페인 함유",
    "카페인 민감자는 섭취에 주의"
  ],
  "k.h1.multimodal.multimodal/r3": [
    "잠을 음료로 대신할 수 있는 것처럼 말해, 충분한 잠이 필요한 청소년에게 잘못된 생각을 줄 수 있다"
  ],
  "k.h1.multimodal.multimodal/a1": [
    "사진 선택에 따라 독자가 사건을 받아들이는 느낌이 달라질 수 있다"
  ],
  "k.h1.multimodal.multimodal/a2": [
    "막대그래프는 세로축이 0에서 시작하는지",
    "단위와 기간이 무엇인지",
    "자료를 누가 조사했는지"
  ],
  "k.h1.multimodal.multimodal/a3": [
    "보는 사람의 마음을 움직여 쓰레기 줄이기에 참여하게 하려고"
  ],
  "k.h1.multimodal.multimodal/a4": [
    "조사한 사람이 매우 적다는 점을 감춰 결과를 부풀려 보이게 한다"
  ],
  "k.h1.multimodal.multimodal/a5": [
    "인포그래픽"
  ],
  "k.h1.multimodal.multimodal/d1": [
    "출처와 만든 방법을 확인하고, 다른 믿을 만한 자료와 견주어 본다"
  ],
  "k.h1.multimodal.multimodal/d2": [
    "그래프는 한눈에 강한 인상을 주므로 축과 단위를 정확히 그려야 한다"
  ],
  "k.h1.multimodal.multimodal/g1-1": [
    [
      "사진",
      "장면을 생생하게 보여 주고 감정을 일으킨다"
    ],
    [
      "그래프",
      "수량의 변화와 차이를 한눈에 보여 준다"
    ],
    [
      "큰 글씨 문구",
      "핵심 메시지를 강조해 기억에 남긴다"
    ]
  ],
  "k.h1.multimodal.multimodal/g1-2": [
    "만든 쪽이 덜 드러내고 싶은 중요한 정보가 담겨 있을 수 있어서"
  ],
  "k.h1.multimodal.multimodal/g1-3": [
    "크게",
    "커",
    "커보인다",
    "크게 보인다"
  ],
  "k.h1.multimodal.multimodal/g2-1": [
    "제목과 그림이 본문 내용보다 변화를 크게 느끼게 만든다"
  ],
  "k.h1.multimodal.multimodal/g2-2": [
    "막대그래프의 세로축이 0에서 시작한다",
    "단위와 조사 기간을 밝혔다",
    "출처를 적었다"
  ],
  "k.h1.multimodal.multimodal/g2-3": [
    "누가 무엇을 위해 만들었는지 확인한다",
    "사진·그래프·문구가 어떤 효과를 내는지 따진다",
    "그 효과가 의도에 맞게 정확한지 평가한다"
  ],
  "k.h1.multimodal.multimodal/g3-1": [
    "감정을 움직여 관심을 끄는 효과가 크지만, 구체적인 자료가 함께 있으면 더 설득력이 생긴다"
  ],
  "k.h1.multimodal.multimodal/g3-2": [
    "누가 왜 만들었는지 확인하고, 광고라면 좋은 점만 골라 보여 줄 수 있음을 생각한다"
  ],
  "k.h1.multimodal.multimodal/g3-3": [
    [
      "의문형 제목 '마실 물이 없다?'",
      "단정을 피하면서 위기감을 준다"
    ],
    [
      "세로축을 중간 값에서 시작한 그래프",
      "작은 차이를 크게 보이게 한다"
    ],
    [
      "작은 회색 글씨의 주의 문구",
      "중요한 정보를 덜 눈에 띄게 한다"
    ]
  ],
  "k.h1.multimodal.compare/c1": [
    "주제 통합적 읽기"
  ],
  "k.h1.multimodal.compare/c2": [
    "글쓴이의 관점과 목적, 쓰는 형식이 다르기 때문이다"
  ],
  "k.h1.multimodal.compare/c3": [
    "신뢰성",
    "신뢰도"
  ],
  "k.h1.multimodal.compare/p1": [
    [
      "[자료 가]",
      "조사 결과를 근거로 제한의 효과를 알림"
    ],
    [
      "[자료 나]",
      "학생의 자율적인 규칙 만들기를 강조함"
    ],
    [
      "[자료 다]",
      "우리 학교 학생들의 의견 분포를 숫자로 보여 줌"
    ]
  ],
  "k.h1.multimodal.compare/p2": [
    "[자료 라]"
  ],
  "k.h1.multimodal.compare/r1": [
    "①",
    "③",
    "④"
  ],
  "k.h1.multimodal.compare/r2": [
    "다른 믿을 만한 자료와 견주어 같은 내용인지 확인한 뒤, 필요한 부분만 출처를 밝혀 쓴다"
  ],
  "k.h1.multimodal.compare/r3": [
    "어디가 같고 어디가 다른지, 왜 다른지를 정리해 나의 관점을 세운다"
  ],
  "k.h1.multimodal.compare/a1": [
    "영양 전문가 글, 찬성·반대 학생 칼럼, 다른 학교 운영 사례 기사"
  ],
  "k.h1.multimodal.compare/a2": [
    "읽기 목적을 정한다",
    "관점과 형식이 다른 자료를 모은다",
    "같은 점과 다른 점을 견주어 정리한다",
    "근거를 엮어 나의 관점을 세운다"
  ],
  "k.h1.multimodal.compare/a3": [
    "쓴 사람과 기관을 밝혔다",
    "근거로 쓴 자료의 출처가 있다",
    "언제 쓴 자료인지 알 수 있다"
  ],
  "k.h1.multimodal.compare/a4": [
    "두 주장의 근거를 견주고, 그것을 바탕으로 나의 관점을 밝힌다"
  ],
  "k.h1.multimodal.compare/a5": [
    "관점",
    "시각",
    "입장"
  ],
  "k.h1.multimodal.compare/d1": [
    "다른 관점을 만나지 못해 생각이 한쪽으로 치우칠 수 있다"
  ],
  "k.h1.multimodal.compare/d2": [
    "여러 관점을 견주어 스스로 판단할 수 있어야 공동의 문제를 함께 결정할 수 있기 때문이다"
  ],
  "k.h1.multimodal.compare/g1-1": [
    [
      "보도 자료",
      "기관이 알리고 싶은 내용을 정리해 언론에 낸 글"
    ],
    [
      "칼럼",
      "글쓴이가 자기 생각과 주장을 펼친 글"
    ],
    [
      "인포그래픽",
      "정보를 그림과 도표로 한눈에 보여 주는 자료"
    ]
  ],
  "k.h1.multimodal.compare/g1-2": [
    "기관이 알리고 싶은 내용 위주로 썼을 수 있으니 다른 자료와 견준다"
  ],
  "k.h1.multimodal.compare/g1-3": [
    "종합",
    "통합"
  ],
  "k.h1.multimodal.compare/g2-1": [
    "의견이 크게 갈려 있어, 어느 한쪽으로 정하기 전에 더 이야기해 볼 필요가 있다"
  ],
  "k.h1.multimodal.compare/g2-2": [
    "\"두 자료 모두 학생에게 더 나은 학교생활을 바란다는 점은 같다.\"",
    "\"그래서 나는 규칙을 학생이 함께 정하되 시범 기간을 두자고 제안한다.\""
  ],
  "k.h1.multimodal.compare/g2-3": [
    "바로 퍼뜨리지 않고 일단 멈춘다",
    "처음 나온 곳과 믿을 만한 다른 자료를 찾아 견준다",
    "확인된 내용만 출처와 함께 쓴다"
  ],
  "k.h1.multimodal.compare/g3-1": [
    "원래 연구가 무엇을 조사했는지 찾아 두 기사가 어느 부분을 강조했는지 견준다"
  ],
  "k.h1.multimodal.compare/g3-2": [
    "공공 누리집의 직업 전망 자료와 현직 전문가 인터뷰를 함께 든다"
  ],
  "k.h1.multimodal.compare/g3-3": [
    [
      "자료마다 결론이 다를 때",
      "같은 점과 다른 점, 다른 까닭을 정리한다"
    ],
    [
      "출처가 없는 글을 만났을 때",
      "처음 출처와 다른 자료를 찾아 확인한다"
    ],
    [
      "내 생각과 같은 자료만 모였을 때",
      "반대 관점의 자료를 일부러 찾아 읽는다"
    ]
  ],
  "k.h1.multimodal.compare/g4-1": [
    "찬성 글이 많아 보여도 근거는 한 곳에서 나왔으니, 독립된 다른 자료를 더 찾아야 한다"
  ],
  "k.h1.multimodal.compare/g4-2": [
    "더위로 관람객이 줄었다는 시청 통계",
    "가을에는 수확 일로 일손이 모자란다는 농민 인터뷰",
    "여름 방학에 맞춰 가족 방문이 많다는 상인회 자료"
  ],
  "k.h1.multimodal.compare/g4-3": [
    "어떤 조건에서 어느 쪽이 더 알맞은지 근거를 들어 나의 판단을 밝혀 보라"
  ],
  "k.h1.multimodal.critique/c1": [
    "매체 비평"
  ],
  "k.h1.multimodal.critique/c2": [
    "좋은 점과 아쉬운 점을 근거를 들어 평가하는 것이다"
  ],
  "k.h1.multimodal.critique/c3": [
    "사회",
    "사회적 독서",
    "사회적독서"
  ],
  "k.h1.multimodal.critique/p1": [
    "대사 대신 긴 장면과 자연의 소리로 감정을 전한다",
    "느린 호흡이 외로움과 기다림이라는 주제와 어울린다",
    "후반부에 음악이 갑자기 커지며 앞의 연출과 어긋난다"
  ],
  "k.h1.multimodal.critique/p2": [
    "평가의 기준과 근거가 드러나지 않는다"
  ],
  "k.h1.multimodal.critique/r1": [
    "다른 사람의 해석을 듣고 근거를 다시 살피며 생각이 넓어진다"
  ],
  "k.h1.multimodal.critique/r2": [
    "장면을 근거로 자기 해석을 말했다",
    "다른 해석을 듣고 그 장면을 다시 살폈다",
    "다음 모임을 위한 활동을 제안했다"
  ],
  "k.h1.multimodal.critique/r3": [
    "책에서 시작한 생각을 각자의 삶과 지역의 이야기로 이어 나누게 한다"
  ],
  "k.h1.multimodal.critique/a1": [
    "정보가 정확한지, 표현이 과장되거나 누군가를 차별하지 않는지"
  ],
  "k.h1.multimodal.critique/a2": [
    "평가 기준을 밝힌다",
    "구체적인 장면이나 사례를 근거로 든다",
    "좋은 점과 아쉬운 점을 함께 다룬다"
  ],
  "k.h1.multimodal.critique/a3": [
    "여러 입장을 고루 다루었는지, 즉 보도의 균형"
  ],
  "k.h1.multimodal.critique/a4": [
    "어떤 독자에게 맞을지, 인상 깊은 장면과 아쉬운 점을 근거와 함께 쓴다"
  ],
  "k.h1.multimodal.critique/a5": [
    "기준",
    "평가 기준",
    "평가기준",
    "척도",
    "평가 척도",
    "평가척도"
  ],
  "k.h1.multimodal.critique/d1": [
    "비평가의 기준과 근거가 타당한지 따져 보고, 나의 관점으로 다시 판단한다"
  ],
  "k.h1.multimodal.critique/d2": [
    "근거 없는 평가가 쌓여 다른 사람의 판단을 흐리고 작품과 만든 사람에게 피해를 준다"
  ],
  "k.h1.multimodal.critique/g1-1": [
    [
      "광고",
      "정보의 정확성과 과장 여부"
    ],
    [
      "뉴스",
      "여러 입장을 고루 다룬 균형"
    ],
    [
      "영화",
      "장면 연출이 주제와 어울리는지"
    ]
  ],
  "k.h1.multimodal.critique/g1-2": [
    "같은 책을 읽은 친구들과 온라인 게시판에서 감상을 나눈다"
  ],
  "k.h1.multimodal.critique/g1-3": [
    "비평문",
    "비평글",
    "평론문",
    "평론글"
  ],
  "k.h1.multimodal.critique/g2-1": [
    "서로 다른 기준(사실성, 사회적 영향)으로 평가해 결론이 달라졌다"
  ],
  "k.h1.multimodal.critique/g2-2": [
    "어린이에게 알맞은 표현인지",
    "특정 집단을 우스꽝스럽게 그리지 않는지"
  ],
  "k.h1.multimodal.critique/g2-3": [
    "평가 기준을 정한다",
    "기준에 비추어 장면이나 사례를 근거로 모은다",
    "좋은 점과 아쉬운 점을 정리해 나의 관점으로 쓴다"
  ],
  "k.h1.multimodal.critique/g3-1": [
    "다양한 사람에 대한 배려와 편견을 퍼뜨리지 않는지"
  ],
  "k.h1.multimodal.critique/g3-2": [
    "근거를 들어 보고, 동의하는 점과 생각이 다른 점을 나의 근거로 말한다"
  ],
  "k.h1.multimodal.critique/g3-3": [
    [
      "\"화면 전환이 빨라 주인공의 망설임이 잘 느껴지지 않는다.\"",
      "근거를 든 아쉬운 점"
    ],
    [
      "\"음악과 빛이 쓸쓸한 분위기를 잘 살렸다.\"",
      "근거를 든 좋은 점"
    ],
    [
      "\"그냥 별로다.\"",
      "근거 없는 느낌"
    ]
  ],
  "k.h1.multimodal.theme/c1": [
    "내가 다니는 학교의 이름"
  ],
  "k.h1.multimodal.theme/c2": [
    "필터",
    "필터 버블",
    "필터버블"
  ],
  "k.h1.multimodal.theme/p1": [
    "추천 알고리즘이 취향을 좁힐까, 쓰는 사람에 따라 달라질까?"
  ],
  "k.h1.multimodal.theme/p2": [
    [
      "지민",
      "요즘 자신도 같은 종류의 영상만 보게 되었다"
    ],
    [
      "현우",
      "알고리즘 덕분에 새로운 음악을 좋아하게 되었다"
    ]
  ],
  "k.h1.multimodal.theme/r1": [
    "반대로 알고리즘 덕분에 혼자서는 몰랐을 새로운 음악이나 분야를 알게 되었다는 사람도 많다. 연구에 따라 추천이 취향을 얼마나 좁히는지에 대한 결과도 서로 다르게 나온다."
  ],
  "k.h1.multimodal.theme/r2": [
    "추천의 원리와 설정 방법을 배우고, 일주일에 한 번은 새로운 분야를 찾아보는 습관을 들인다"
  ],
  "k.h1.ut.multimodal/r1-01": [
    "복합양식 글"
  ],
  "k.h1.ut.multimodal/r1-02": [
    "누가 무엇을 위해 만들었는지"
  ],
  "k.h1.ut.multimodal/r1-03": [
    "관점과 형식이 다른 자료를 고루 모은다"
  ],
  "k.h1.ut.multimodal/r1-04": [
    "평가 기준과 근거"
  ],
  "k.h1.ut.multimodal/r1-05": [
    "세로",
    "세로축"
  ],
  "k.h1.ut.multimodal/r1-06": [
    "낮다고 보고 확인이 필요하다"
  ],
  "k.h1.ut.multimodal/r1-07": [
    "내 생각을 넓히려고"
  ],
  "k.h1.ut.multimodal/r1-08": [
    "찍을 장면을 고르고 잘라 내기 때문에"
  ],
  "k.h1.ut.multimodal/r1-09": [
    "누가 만들었을까?",
    "어떤 정보를 작게 썼을까?",
    "숫자의 출처는 어디일까?"
  ],
  "k.h1.ut.multimodal/r1-10": [
    [
      "급식 업체 홍보물",
      "자기 회사 급식의 장점을 강조함"
    ],
    [
      "영양 교사 안내문",
      "학생 건강을 위한 식습관을 알림"
    ],
    [
      "학생 설문 결과",
      "학생들이 좋아하는 메뉴를 보여 줌"
    ]
  ],
  "k.h1.ut.multimodal/r1-11": [
    "작은 차이가 크게 보인다"
  ],
  "k.h1.ut.multimodal/r1-12": [
    "책을 읽고 인상 깊은 장면을 표시한다",
    "모임에서 해석과 근거를 나눈다",
    "모임 뒤 넓어진 생각을 기록한다"
  ],
  "k.h1.ut.multimodal/r1-13": [
    "표현의 효과"
  ],
  "k.h1.ut.multimodal/r1-14": [
    "관점",
    "시각",
    "입장"
  ],
  "k.h1.ut.multimodal/r1-15": [
    "왜 다른지 근거를 견준다"
  ],
  "k.h1.ut.multimodal/r1-16": [
    "울고 있는 아이 사진",
    "'지금 당장!'이라는 붉은 큰 글씨"
  ],
  "k.h1.ut.multimodal/r1-17": [
    "한 반의 결과를 전국으로 넓혀 해석했다"
  ],
  "k.h1.ut.multimodal/r1-18": [
    [
      "공익 광고",
      "메시지가 정확하고 공정한가"
    ],
    [
      "다큐멘터리",
      "사실을 여러 면에서 다루었는가"
    ],
    [
      "예능 프로그램",
      "웃음이 누군가를 깎아내리지 않는가"
    ]
  ],
  "k.h1.ut.multimodal/r1-19": [
    "기관의 관점만 반영된다"
  ],
  "k.h1.ut.multimodal/r1-20": [
    "만든 쪽과 목적을 확인한다",
    "글·그림·숫자가 내는 효과를 따진다",
    "표현이 정확하고 공정한지 평가한다"
  ],
  "k.h1.ut.multimodal/r1-21": [
    "각 신문이 정책의 다른 면을 부각했다"
  ],
  "k.h1.ut.multimodal/r1-22": [
    "\"두 자료의 근거를 견주어 보니, 시범 운영 뒤 결정하는 것이 알맞다고 본다.\"",
    "\"양쪽이 함께 걱정하는 안전 문제를 먼저 해결하자고 제안한다.\""
  ],
  "k.h1.ut.multimodal/r1-23": [
    "\"어느 장면에서 그렇게 느꼈는지 궁금해!\""
  ],
  "k.h1.ut.multimodal/r1-24": [
    "숫자보다 '게으름'이라는 인상을 강하게 남긴다"
  ],
  "k.h1.ut.multimodal/r1-25": [
    [
      "세로축을 중간에서 시작함",
      "막대그래프의 세로축을 0에서 시작한다"
    ],
    [
      "출처를 밝히지 않음",
      "조사 기관과 날짜를 적는다"
    ],
    [
      "한쪽 관점만 실음",
      "다른 관점의 자료도 함께 싣는다"
    ]
  ],
  "k.h1.ut.multimodal/r2-01": [
    "정보를 그림과 도표로 보여 준다"
  ],
  "k.h1.ut.multimodal/r2-02": [
    "쓴 사람과 출처"
  ],
  "k.h1.ut.multimodal/r2-03": [
    "관점과 목적이 달라서"
  ],
  "k.h1.ut.multimodal/r2-04": [
    "비평은 근거를 든다"
  ],
  "k.h1.ut.multimodal/r2-05": [
    "종합",
    "통합"
  ],
  "k.h1.ut.multimodal/r2-06": [
    "중요한 조건이 있을 수 있어서"
  ],
  "k.h1.ut.multimodal/r2-07": [
    "사회적 독서"
  ],
  "k.h1.ut.multimodal/r2-08": [
    "숫자의 크기를 알 수 없다"
  ],
  "k.h1.ut.multimodal/r2-09": [
    "정보가 정확한가",
    "과장된 표현은 없는가",
    "누군가를 차별하지 않는가"
  ],
  "k.h1.ut.multimodal/r2-10": [
    [
      "정책의 효과를 알고 싶을 때",
      "공공 기관 통계와 전문가 분석"
    ],
    [
      "학생들의 생각을 알고 싶을 때",
      "학생 설문 결과"
    ],
    [
      "실제 경험을 듣고 싶을 때",
      "당사자 인터뷰"
    ]
  ],
  "k.h1.ut.multimodal/r2-11": [
    "누구를 몇 명 조사했는지"
  ],
  "k.h1.ut.multimodal/r2-12": [
    "평가 기준을 정한다",
    "기준에 맞는 장면을 근거로 모은다",
    "근거를 바탕으로 나의 평가를 쓴다"
  ],
  "k.h1.ut.multimodal/r2-13": [
    "관점의 균형이 부족하다"
  ],
  "k.h1.ut.multimodal/r2-14": [
    "비평문",
    "비평글",
    "평론문",
    "평론글"
  ],
  "k.h1.ut.multimodal/r2-15": [
    "그 근거가 된 장면을 다시 읽어 본다"
  ],
  "k.h1.ut.multimodal/r2-16": [
    "찬성 칼럼과 반대 칼럼을 함께 읽었다",
    "보도 자료와 현장 인터뷰를 함께 보았다"
  ],
  "k.h1.ut.multimodal/r2-17": [
    "제목이 본문보다 변화를 크게 느끼게 한다"
  ],
  "k.h1.ut.multimodal/r2-18": [
    [
      "\"조명이 인물의 외로움을 잘 살렸다.\"",
      "근거 있는 좋은 점"
    ],
    [
      "\"결말이 앞의 복선과 이어지지 않아 어색하다.\"",
      "근거 있는 아쉬운 점"
    ],
    [
      "\"별로임.\"",
      "근거 없는 느낌"
    ]
  ],
  "k.h1.ut.multimodal/r2-19": [
    "믿을 만한 다른 자료와 견주어 확인한다"
  ],
  "k.h1.ut.multimodal/r2-20": [
    "점수가 높은 까닭을 알 수 있어서"
  ],
  "k.h1.ut.multimodal/r2-21": [
    "근거가 되는 연구가 있는지, 과장은 아닌지 따진다"
  ],
  "k.h1.ut.multimodal/r2-22": [
    "일부러 다른 분야를 검색해 본다",
    "반대 관점의 영상도 찾아본다"
  ],
  "k.h1.ut.multimodal/r2-23": [
    "어떤 장면이 원작과 어떻게 다른지 근거를 든다"
  ],
  "k.h1.ut.multimodal/r2-24": [
    "같은 결과에서 서로 다른 부분을 강조했다"
  ],
  "k.h1.ut.multimodal/r2-25": [
    [
      "광고에 놀라운 숫자가 나올 때",
      "조사 대상과 방법을 확인한다"
    ],
    [
      "자료끼리 결론이 다를 때",
      "근거와 관점을 견주어 정리한다"
    ],
    [
      "비평이 별점만 있을 때",
      "기준과 근거가 있는 비평을 더 찾는다"
    ]
  ],
  "k.h1.ut.multimodal/r3-01": [
    "장면을 생생하게 보여 준다"
  ],
  "k.h1.ut.multimodal/r3-02": [
    "기관이나 회사"
  ],
  "k.h1.ut.multimodal/r3-03": [
    "읽기 목적 정하기"
  ],
  "k.h1.ut.multimodal/r3-04": [
    "광고, 뉴스, 영화"
  ],
  "k.h1.ut.multimodal/r3-05": [
    "신뢰성",
    "신뢰도"
  ],
  "k.h1.ut.multimodal/r3-06": [
    "조사한 사람 수와 방법"
  ],
  "k.h1.ut.multimodal/r3-07": [
    "결말까지 모두 밝히기"
  ],
  "k.h1.ut.multimodal/r3-08": [
    "근거가 있다면 여러 해석이 가능하다"
  ],
  "k.h1.ut.multimodal/r3-09": [
    "쓴 사람이 분명하다",
    "근거의 출처가 있다",
    "만든 날짜를 알 수 있다"
  ],
  "k.h1.ut.multimodal/r3-10": [
    [
      "그래프",
      "축과 단위"
    ],
    [
      "사진",
      "어떤 장면을 골랐는지"
    ],
    [
      "작은 글씨",
      "숨은 조건이나 주의 사항"
    ]
  ],
  "k.h1.ut.multimodal/r3-11": [
    "정확한 자료와 출처"
  ],
  "k.h1.ut.multimodal/r3-12": [
    "공유하기 전에 잠깐 멈춘다",
    "같은 내용을 믿을 만한 곳에서 찾아본다",
    "확인된 내용만 출처를 밝혀 쓴다"
  ],
  "k.h1.ut.multimodal/r3-13": [
    "연출의 효과"
  ],
  "k.h1.ut.multimodal/r3-14": [
    "기준",
    "척도"
  ],
  "k.h1.ut.multimodal/r3-15": [
    "다른 관점을 만나기 어려워진다"
  ],
  "k.h1.ut.multimodal/r3-16": [
    "0이 아닌 값에서 시작한 막대그래프",
    "'단 하루 만에 완벽 변신!'이라는 문구"
  ],
  "k.h1.ut.multimodal/r3-17": [
    "사실상 하나"
  ],
  "k.h1.ut.multimodal/r3-18": [
    [
      "\"나는 마지막 장면을 근거로 이렇게 읽었어.\"",
      "근거 있는 해석 나누기"
    ],
    [
      "\"네 말을 듣고 그 장면을 다시 보니 달라 보여.\"",
      "다른 해석으로 생각 넓히기"
    ],
    [
      "\"다음엔 각자 경험을 하나씩 가져오자.\"",
      "삶으로 이어 나누기"
    ]
  ],
  "k.h1.ut.multimodal/r3-19": [
    "기준과 근거를 따져 내 판단과 견준다"
  ],
  "k.h1.ut.multimodal/r3-20": [
    "조건을 들어 나의 판단을 밝힌다"
  ],
  "k.h1.ut.multimodal/r3-21": [
    "화면 크기 선택이 규모와 감정 가운데 무엇을 부각할지를 바꾼다"
  ],
  "k.h1.ut.multimodal/r3-22": [
    "칸 나누기가 긴장감을 살린 장면",
    "인물을 깎아내리는 말투가 반복되는 장면"
  ],
  "k.h1.ut.multimodal/r3-23": [
    "원래 연구를 찾아 기사들이 강조한 부분을 견준다"
  ],
  "k.h1.ut.multimodal/r3-24": [
    "관람객·일손·상권을 함께 고려한 시기와 운영 방식을 제안한다"
  ],
  "k.h1.ut.multimodal/r3-25": [
    [
      "음료 회사 카드 뉴스",
      "제품을 팔기"
    ],
    [
      "물 절약 캠페인 포스터",
      "물을 아끼게 하기"
    ],
    [
      "영화 비평문",
      "작품을 근거로 평가하기"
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

const nodeIds = ["k.h1.multimodal.multimodal", "k.h1.multimodal.compare", "k.h1.multimodal.critique", "k.h1.multimodal.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h1.ut.multimodal");
if (!ut) throw new Error("k.h1.ut.multimodal 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 국어(공통국어2) 6단원 복합양식 읽기와 매체 비평 (T426) 정답", () => {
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
