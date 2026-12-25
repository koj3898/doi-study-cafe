import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 국어(공통국어2) 5단원 발표와 협상 (T425) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(청중 분석과 발표 구성, 질의응답 방법, 협상의 쟁점·입장·이해관계와 단계, 말의 영향력과 책임 있는 듣기·말하기)는 2022 개정 성취기준 10공국2-01-01·10공국2-01-02·10공국2-01-03으로 검토했다. 질의응답·협상 대화·대화방·기사 초안과 해설 「놀이터의 문, 닫을까 열까」는 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h1.presentation.audience/c1": [
    "청중 분석"
  ],
  "k.h1.presentation.audience/c2": [
    "핵심 내용을 요약하고 청중에게 당부한다"
  ],
  "k.h1.presentation.audience/c3": [
    "질의응답",
    "질의 응답"
  ],
  "k.h1.presentation.audience/p1": [
    [
      "초등학교 2학년 동생들",
      "하천 생물 사진과 쉬운 말로 관심을 끈다"
    ],
    [
      "구청 환경과 직원",
      "수질 조사 결과와 필요한 예산을 근거로 제안한다"
    ],
    [
      "동네 어르신 모임",
      "예전과 지금의 하천을 견주며 함께할 일을 부탁한다"
    ]
  ],
  "k.h1.presentation.audience/p2": [
    "청중의 관심과 배경지식을 알아본다",
    "청중에게 맞는 핵심 내용 두세 가지를 고른다",
    "처음·가운데·끝으로 내용을 짜고 자료를 만든다",
    "완성한 발표 내용을 바탕으로 예상 질문을 뽑아 답변을 준비한다"
  ],
  "k.h1.presentation.audience/r1": [
    "\"일주일 동안 날마다 잔반통 무게를 재서 평균을 냈어요.\"처럼 조사 방법을 밝힌다"
  ],
  "k.h1.presentation.audience/r2": [
    "질문을 반기며 '좋은 질문이에요'라고 말했다",
    "양을 줄이자는 게 아니라고 핵심부터 답했다"
  ],
  "k.h1.presentation.audience/r3": [
    "\"맛 때문에 남기는 경우도 많지요. 그래서 맛에 대한 의견도 모아 영양 선생님께 전해 볼게요.\""
  ],
  "k.h1.presentation.audience/a1": [
    "잎을 작은 공장에 빗대고 그림 한 장으로 설명한다"
  ],
  "k.h1.presentation.audience/a2": [
    "청중에게 짧은 질문을 던져 생각하게 한다",
    "청중의 생활과 이어지는 예를 든다",
    "목소리 크기와 말의 속도에 변화를 준다"
  ],
  "k.h1.presentation.audience/a3": [
    "모른다고 솔직히 말하고, 확인해서 알려 드리겠다고 한다"
  ],
  "k.h1.presentation.audience/a4": [
    "한 장에 핵심 하나와 그것을 보여 주는 그림이나 그래프를 넣는다"
  ],
  "k.h1.presentation.audience/a5": [
    "핵심",
    "핵심 메시지",
    "핵심메시지",
    "중심",
    "중심 메시지",
    "중심메시지"
  ],
  "k.h1.presentation.audience/d1": [
    "화상 발표에서는 반응이 잘 보이지 않으니 중간중간 채팅이나 질문으로 반응을 살핀다"
  ],
  "k.h1.presentation.audience/d2": [
    "청중은 궁금한 점을 풀고 발표자는 내용을 보완해, 서로 이해를 넓힐 수 있기 때문이다"
  ],
  "k.h1.presentation.audience/g1-1": [
    [
      "배경지식",
      "주제에 대해 이미 알고 있는 정도"
    ],
    [
      "관심",
      "청중이 흥미를 느끼는 부분"
    ],
    [
      "요구",
      "청중이 발표에서 얻고 싶어 하는 것"
    ]
  ],
  "k.h1.presentation.audience/g1-2": [
    "청중의 관심을 끌고 발표의 목적을 밝힌다"
  ],
  "k.h1.presentation.audience/g1-3": [
    "\"~라는 뜻인가요?\" 하고 질문의 뜻을 확인한다"
  ],
  "k.h1.presentation.audience/g2-1": [
    "교실에서 바로 할 수 있는 일 두세 가지를 구체적으로 말한다"
  ],
  "k.h1.presentation.audience/g2-2": [
    "청중의 생활과 가까운 예로 시작한다",
    "어려운 용어는 쉬운 말로 풀어 준다",
    "핵심을 두세 가지로 줄인다"
  ],
  "k.h1.presentation.audience/g2-3": [
    "질문을 끝까지 듣고 뜻을 확인한다",
    "질문에 대한 답의 핵심을 먼저 말한다",
    "근거나 예를 들어 보충한다",
    "\"답이 되었을까요?\" 하고 질문자의 반응을 살핀다"
  ],
  "k.h1.presentation.audience/g3-1": [
    "청중이 답을 떠올리며 주제에 관심을 갖게 한다"
  ],
  "k.h1.presentation.audience/g3-2": [
    "\"제 설명이 부족했던 것 같아요\"라고 말하며 그 부분을 다시 쉽게 설명한다"
  ],
  "k.h1.presentation.audience/g3-3": [
    [
      "화면 글자를 그대로 읽는다",
      "핵심만 화면에 두고 설명은 말로 한다"
    ],
    [
      "청중을 보지 않고 원고만 본다",
      "청중과 눈을 맞추며 반응을 살핀다"
    ],
    [
      "시간이 모자라 끝을 생략한다",
      "끝의 요약은 남기고 가운데를 줄인다"
    ]
  ],
  "k.h1.presentation.negotiate/c1": [
    "이해관계"
  ],
  "k.h1.presentation.negotiate/c2": [
    "찬반 판정이 아니라 서로 조정해 함께 실행할 합의안을 만든다"
  ],
  "k.h1.presentation.negotiate/c3": [
    "쟁점"
  ],
  "k.h1.presentation.negotiate/p1": [
    [
      "입장",
      "방과 후 운동장을 우리가 써야 한다"
    ],
    [
      "이해관계",
      "대회 전에 실제 경기장 크기로 연습해야 한다"
    ],
    [
      "대안",
      "계주팀이 먼저 30분 쓰고 그 뒤에 축구부가 쓴다"
    ]
  ],
  "k.h1.presentation.negotiate/p2": [
    "서로의 입장과 그 까닭을 확인한다",
    "여러 대안을 내고 양보할 점을 조정한다",
    "합의한 내용을 정리해 함께 확인한다"
  ],
  "k.h1.presentation.negotiate/r1": [
    "넓은 공간과 가까운 콘센트"
  ],
  "k.h1.presentation.negotiate/r2": [
    "학생회가 두 동아리에게 자리를 원하는 까닭을 물었다",
    "두 장소의 좋은 점과 아쉬운 점을 견주어 알려 주었다",
    "밴드부가 양보하는 대신 다른 것을 제안했다"
  ],
  "k.h1.presentation.negotiate/r3": [
    "두 동아리가 각자 꼭 필요한 것을 얻어 모두 만족하는 합의에 이르렀다"
  ],
  "k.h1.presentation.negotiate/a1": [
    "\"그 조건이 꼭 필요한 까닭이 무엇인가요?\"",
    "\"가장 걱정되는 점이 무엇인가요?\""
  ],
  "k.h1.presentation.negotiate/a2": [
    "\"한 달 동안 교통비와 학용품 값을 적어 보니 이만큼 들었어요.\""
  ],
  "k.h1.presentation.negotiate/a3": [
    "서로 꼭 지켜야 할 것과 양보할 수 있는 것을 나누어 다시 대안을 찾는다"
  ],
  "k.h1.presentation.negotiate/a4": [
    "합의 내용을 되짚어 서로 다르게 이해한 부분이 없는지 확인한다"
  ],
  "k.h1.presentation.negotiate/a5": [
    "중재자",
    "조정자"
  ],
  "k.h1.presentation.negotiate/d1": [
    "손해 본 쪽이 합의를 지킬 마음이 약해져 갈등이 다시 생기기 쉽기 때문이다"
  ],
  "k.h1.presentation.negotiate/d2": [
    "관계를 지키며 대화를 이어 가야 서로의 이해관계를 솔직히 나눌 수 있기 때문이다"
  ],
  "k.h1.presentation.negotiate/g1-1": [
    [
      "시작 단계",
      "문제를 확인하고 서로의 입장을 듣는다"
    ],
    [
      "조정 단계",
      "대안을 내고 양보하며 조율한다"
    ],
    [
      "해결 단계",
      "합의안을 정리하고 확인한다"
    ]
  ],
  "k.h1.presentation.negotiate/g1-2": [
    "입장은 겉으로 내세우는 요구이고, 이해관계는 그 밑에 깔린 필요와 까닭이다"
  ],
  "k.h1.presentation.negotiate/g1-3": [
    "맞교환"
  ],
  "k.h1.presentation.negotiate/g2-1": [
    "시험 기간에만 선생님과 보호자 자원봉사자가 지키며 9시까지 연다"
  ],
  "k.h1.presentation.negotiate/g2-2": [
    "\"둘 다 원하는 걸 얻을 방법이 있을지 같이 찾아봐요.\"",
    "\"서로 꼭 필요한 것부터 하나씩 말해 볼까요?\""
  ],
  "k.h1.presentation.negotiate/g2-3": [
    "두 사람의 이야기를 차례로 듣는다",
    "두 사람이 함께 바라는 점을 찾아 짚어 준다",
    "함께 받아들일 수 있는 대안을 묻는다"
  ],
  "k.h1.presentation.negotiate/g3-1": [
    "표정과 말투가 보이지 않으니 오해가 없도록 뜻을 분명히 확인한다"
  ],
  "k.h1.presentation.negotiate/g3-2": [
    "누가 언제까지 무엇을 하는지 구체적인 내용"
  ],
  "k.h1.presentation.negotiate/g3-3": [
    [
      "상대의 요구가 왜 필요한지 모를 때",
      "까닭을 묻는 질문하기"
    ],
    [
      "서로 주장하는 값이 다를 때",
      "시세 같은 객관적 기준 찾기"
    ],
    [
      "어느 쪽도 물러서지 않을 때",
      "새로운 대안 함께 만들기"
    ]
  ],
  "k.h1.presentation.negotiate/g4-1": [
    "입장만 나누지 말고 서로의 이해관계를 물었다면 둘 다 더 많이 얻을 수 있었다"
  ],
  "k.h1.presentation.negotiate/g4-2": [
    "주택가에서 먼 곳에 놀이터를 둔다",
    "이른 아침과 늦은 밤에는 이용하지 않도록 시간을 정한다",
    "놀이터 둘레에 나무를 심어 소리를 줄인다"
  ],
  "k.h1.presentation.negotiate/g4-3": [
    "배송 날짜, 수량, 덤처럼 함께 다룰 조건을 늘려 맞교환할 여지를 만든다"
  ],
  "k.h1.presentation.responsibility/c1": [
    "비판적 듣기"
  ],
  "k.h1.presentation.responsibility/c2": [
    "여러 사람에게 한꺼번에 퍼지고 기록으로 남기 때문이다"
  ],
  "k.h1.presentation.responsibility/c3": [
    "일반화"
  ],
  "k.h1.presentation.responsibility/p1": [
    "[가]",
    "[나]",
    "[라]"
  ],
  "k.h1.presentation.responsibility/p2": [
    "말의 출처와 사실 여부를 따지며 비판적으로 들었다"
  ],
  "k.h1.presentation.responsibility/r1": [
    "②",
    "③",
    "④"
  ],
  "k.h1.presentation.responsibility/r2": [
    "\"설문에 답한 학생 120명 가운데 70명이 맛에 불만이 있다고 답했다.\""
  ],
  "k.h1.presentation.responsibility/r3": [
    "확인되지 않은 소문은 빼고, 궁금한 점은 영양 선생님께 직접 취재해 답을 싣는다"
  ],
  "k.h1.presentation.responsibility/a1": [
    "출처와 날짜를 확인하고, 사실로 확인되기 전에는 공유하지 않는다"
  ],
  "k.h1.presentation.responsibility/a2": [
    "\"내 생각에는 이 방법이 더 나을 것 같아.\"",
    "\"아까 내가 잘못 알고 말했어. 바로잡을게.\"",
    "\"뉴스에서 봤다는데, 출처를 확인해 보고 알려 줄게.\""
  ],
  "k.h1.presentation.responsibility/a3": [
    "\"그 방법도 좋지만, 비용이 많이 들 것 같아서 다른 방법도 생각해 봤어.\""
  ],
  "k.h1.presentation.responsibility/a4": [
    "\"많이 속상했겠다. 그래서 어떻게 됐어?\""
  ],
  "k.h1.presentation.responsibility/a5": [
    "가짜 뉴스",
    "가짜뉴스",
    "허위 정보",
    "허위정보",
    "거짓 정보",
    "거짓정보",
    "가짜 정보",
    "가짜정보",
    "거짓 뉴스",
    "거짓뉴스",
    "허위 사실",
    "허위사실"
  ],
  "k.h1.presentation.responsibility/d1": [
    "많은 사람이 믿고 따라 할 수 있어 말의 영향력이 훨씬 크기 때문이다"
  ],
  "k.h1.presentation.responsibility/d2": [
    "자유롭게 말할 수 있지만, 그 말이 다른 사람에게 미치는 영향에도 책임을 져야 한다"
  ],
  "k.h1.presentation.responsibility/g1-1": [
    [
      "비판적 듣기",
      "근거와 출처가 믿을 만한지 따진다"
    ],
    [
      "공감적 듣기",
      "상대의 마음을 헤아리며 반응한다"
    ],
    [
      "사실적 듣기",
      "말한 내용을 정확하게 파악한다"
    ]
  ],
  "k.h1.presentation.responsibility/g1-2": [
    "'회의는 3시에 열렸다'는 사실, '회의가 지루했다'는 의견"
  ],
  "k.h1.presentation.responsibility/g1-3": [
    "같은 사람들에게 바로잡는 말을 전하고, 상처받은 사람에게 사과한다"
  ],
  "k.h1.presentation.responsibility/g2-1": [
    "\"한 조사에서는 청소년 독서량이 줄었다고 나왔다(출처: ○○ 조사).\"처럼 출처와 범위를 밝힌다"
  ],
  "k.h1.presentation.responsibility/g2-2": [
    "\"축제는 11월 3일 오후 1시, 강당에서 열립니다.\"",
    "\"자세한 내용은 학교 누리집 공지에서 확인할 수 있습니다.\""
  ],
  "k.h1.presentation.responsibility/g2-3": [
    "누가 언제 쓴 글인지 출처와 날짜를 본다",
    "믿을 만한 다른 곳에서도 같은 내용이 나오는지 찾는다",
    "사실로 확인된 것만 출처를 밝혀 공유한다"
  ],
  "k.h1.presentation.responsibility/g3-1": [
    "여럿이 듣는 방송에서 개인 의견을 사실처럼 말해, 급식을 만든 분들과 듣는 사람에게 영향을 줄 수 있다"
  ],
  "k.h1.presentation.responsibility/g3-2": [
    "어느 근거가 약하다고 보는지 묻고, 보충할 자료를 찾아 다시 말한다"
  ],
  "k.h1.presentation.responsibility/g3-3": [
    [
      "근거 없는 소문",
      "한 사람의 명예와 관계를 무너뜨린다"
    ],
    [
      "특정 지역을 깎아내리는 농담",
      "그 지역 사람들에게 상처와 편견을 남긴다"
    ],
    [
      "정확한 정보를 담은 안내",
      "많은 사람이 바르게 판단하도록 돕는다"
    ]
  ],
  "k.h1.presentation.theme/c1": [
    "아동이 쉬고 놀 권리"
  ],
  "k.h1.presentation.theme/c2": [
    "아동권리",
    "아동 권리",
    "아동권리협약",
    "유엔 아동권리협약",
    "아동의권리",
    "아동의 권리"
  ],
  "k.h1.presentation.theme/p1": [
    "바깥 아이가 놀이터에 들어오는 조건을 어떻게 정할까?"
  ],
  "k.h1.presentation.theme/p2": [
    [
      "서아",
      "관리 비용과 사고 책임이 분명해야 한다"
    ],
    [
      "준서",
      "사는 곳과 관계없이 아이들이 함께 놀아야 한다"
    ]
  ],
  "k.h1.presentation.theme/r1": [
    "반대하는 쪽은 놀이가 아이들의 권리라는 점을 든다. 유엔 아동권리협약에는 아동이 쉬고 놀 권리가 담겨 있다. 사는 곳에 따라 놀 수 있는 곳을 나누면 아이들 마음에 선이 그어지고, 이웃끼리의 관계도 멀어진다고 걱정한다."
  ],
  "k.h1.presentation.theme/r2": [
    "이용 시간과 규칙을 함께 정하고, 이웃 주민도 청소와 점검을 나누어 맡는다"
  ],
  "k.h1.ut.presentation/r1-01": [
    "발표자가 좋아하는 음식"
  ],
  "k.h1.ut.presentation/r1-02": [
    "서로의 이해관계를 조정해 합의에 이르는 것"
  ],
  "k.h1.ut.presentation/r1-03": [
    "그 말이 사실인지와 출처"
  ],
  "k.h1.ut.presentation/r1-04": [
    "핵심 내용과 그것을 뒷받침하는 근거·자료"
  ],
  "k.h1.ut.presentation/r1-05": [
    "이해관계"
  ],
  "k.h1.ut.presentation/r1-06": [
    "사실"
  ],
  "k.h1.ut.presentation/r1-07": [
    "질문을 끝까지 듣는다"
  ],
  "k.h1.ut.presentation/r1-08": [
    "둘 다 얻을 수 있는 대안을 함께 찾는다"
  ],
  "k.h1.ut.presentation/r1-09": [
    "청중에게 질문을 던져 관심을 끈다",
    "발표 주제와 목적을 밝힌다"
  ],
  "k.h1.ut.presentation/r1-10": [
    [
      "당번을 바꾸자는 형",
      "시험 기간이라 공부할 시간이 필요하다"
    ],
    [
      "반대하는 동생",
      "다음 주에 축구 대회가 있어 다음 주 당번은 맡기 어렵다"
    ],
    [
      "중재하는 엄마",
      "두 사람 모두 공평하다고 느끼길 바란다"
    ]
  ],
  "k.h1.ut.presentation/r1-11": [
    "말의 근거를 따져 들으며 궁금한 점은 묻는다"
  ],
  "k.h1.ut.presentation/r1-12": [
    "소문을 옮기지 않고 일단 멈춘다",
    "누가 한 말인지 출처를 확인한다",
    "사실이 아니면 친구들에게 바로잡는 말을 전한다"
  ],
  "k.h1.ut.presentation/r1-13": [
    "용돈으로 간식을 살지 학용품을 살지 고르는 일"
  ],
  "k.h1.ut.presentation/r1-14": [
    "리허설"
  ],
  "k.h1.ut.presentation/r1-15": [
    "\"내 말 때문에 속상했구나. 미안해.\""
  ],
  "k.h1.ut.presentation/r1-16": [
    "기초 개념 설명은 짧게 줄인다",
    "새로운 자료와 분석을 중심에 둔다"
  ],
  "k.h1.ut.presentation/r1-17": [
    "\"오늘 발표 범위와는 조금 다르지만, 관련 자료를 찾아 따로 알려 드릴게요.\""
  ],
  "k.h1.ut.presentation/r1-18": [
    [
      "\"그 시간이 꼭 필요한 까닭을 들어 볼 수 있을까요?\"",
      "상대의 이해관계 확인"
    ],
    [
      "\"그럼 요일을 나눠 쓰는 건 어때요?\"",
      "대안 제안"
    ],
    [
      "\"이 내용으로 합의문을 써서 함께 서명해요.\"",
      "합의 내용 정리"
    ]
  ],
  "k.h1.ut.presentation/r1-19": [
    "일부의 모습을 전체로 넓혀 단정한 성급한 일반화다"
  ],
  "k.h1.ut.presentation/r1-20": [
    "청중의 질문과 반응을 정리한다",
    "부족했던 부분과 그 까닭을 찾는다",
    "다음 발표 계획에 고칠 점을 반영한다"
  ],
  "k.h1.ut.presentation/r1-21": [
    "가게 앞에 줄 서는 곳을 표시하고 하교 시간에 학생회가 안내 도우미를 둔다"
  ],
  "k.h1.ut.presentation/r1-22": [
    "그래프 제목과 단위를 크게 적는다",
    "강조할 부분에 색을 달리해 표시한다"
  ],
  "k.h1.ut.presentation/r1-23": [
    "놀림에 함께하지 않고, 그만하자고 말하거나 믿을 만한 어른에게 알린다"
  ],
  "k.h1.ut.presentation/r1-24": [
    "한 달에 한 번, 30분이면 되는 참여 방법을 구체적으로 제시한다"
  ],
  "k.h1.ut.presentation/r1-25": [
    [
      "\"걔가 시험지를 훔쳤대.\"",
      "\"그 말이 사실인지 먼저 확인해 보자.\""
    ],
    [
      "\"너희 동네는 다 그래.\"",
      "\"몇몇 사례만으로 판단하긴 어려워.\""
    ],
    [
      "\"내가 잘못 안 거네, 뭐 어때.\"",
      "\"내가 잘못 알았어. 바로잡을게.\""
    ]
  ],
  "k.h1.ut.presentation/r2-01": [
    "쉬운 낱말로 또박또박 말한다"
  ],
  "k.h1.ut.presentation/r2-02": [
    "토론"
  ],
  "k.h1.ut.presentation/r2-03": [
    "공유하지 않고 사실을 확인한다"
  ],
  "k.h1.ut.presentation/r2-04": [
    "\"답이 되었을까요?\""
  ],
  "k.h1.ut.presentation/r2-05": [
    "합의문",
    "합의서"
  ],
  "k.h1.ut.presentation/r2-06": [
    "의견"
  ],
  "k.h1.ut.presentation/r2-07": [
    "청중이 내용을 쉽게 이해하도록 돕는다"
  ],
  "k.h1.ut.presentation/r2-08": [
    "상대의 뜻을 바르게 이해했는지 확인하려고"
  ],
  "k.h1.ut.presentation/r2-09": [
    "비슷한 물건의 시장 가격",
    "학교에서 정한 시설 이용 규칙"
  ],
  "k.h1.ut.presentation/r2-10": [
    [
      "학부모 모임",
      "가정에서 함께할 수 있는 독서 습관"
    ],
    [
      "도서부 친구들",
      "도서관 행사 운영 계획과 역할 나누기"
    ],
    [
      "1학년 신입생",
      "도서관 이용 방법과 재미있는 책 소개"
    ]
  ],
  "k.h1.ut.presentation/r2-11": [
    "이 글을 읽을 사람이 상처받거나 오해하지 않을지"
  ],
  "k.h1.ut.presentation/r2-12": [
    "청중을 떠올리며 원고를 소리 내어 읽는다",
    "소리 내어 읽다가 걸린 어려운 말과 긴 문장을 고친다",
    "고친 원고로 시간을 재며 연습한다"
  ],
  "k.h1.ut.presentation/r2-13": [
    "서로 다르게 이해한 부분이 없는지 확인하려고"
  ],
  "k.h1.ut.presentation/r2-14": [
    "공감",
    "공감적 듣기",
    "공감적듣기"
  ],
  "k.h1.ut.presentation/r2-15": [
    "청중의 반응을 살피며 소통하려고"
  ],
  "k.h1.ut.presentation/r2-16": [
    "\"이 공원은 2010년에 문을 열었다.\"",
    "\"이 공원의 넓이는 축구장 세 개 정도다.\""
  ],
  "k.h1.ut.presentation/r2-17": [
    "상대의 감정을 먼저 인정하고, 화가 난 까닭을 물어 이해관계를 확인한다"
  ],
  "k.h1.ut.presentation/r2-18": [
    [
      "질문의 뜻이 모호할 때",
      "질문의 뜻을 되물어 확인한다"
    ],
    [
      "답을 모를 때",
      "솔직히 말하고 확인 뒤 알려 준다"
    ],
    [
      "반대 의견이 담긴 질문일 때",
      "의견을 인정하고 근거를 들어 답한다"
    ]
  ],
  "k.h1.ut.presentation/r2-19": [
    "앞뒤 맥락이 빠져 말한 사람의 뜻과 다르게 전해질 수 있다"
  ],
  "k.h1.ut.presentation/r2-20": [
    "꼭 필요한 핵심만 남기고 나머지는 질의응답이나 자료로 돌린다"
  ],
  "k.h1.ut.presentation/r2-21": [
    "수업 시간에는 보관함에 두고 쉬는 시간에는 쓸 수 있게 한다"
  ],
  "k.h1.ut.presentation/r2-22": [
    "채팅 창에 짧은 질문을 올려 답하게 한다",
    "발표 중간에 반응 버튼을 누르게 한다"
  ],
  "k.h1.ut.presentation/r2-23": [
    "친구의 마음을 충분히 들어 주고, 친구가 원할 때 조심스럽게 의견을 말한다"
  ],
  "k.h1.ut.presentation/r2-24": [
    "그 요구가 꼭 필요한 까닭을 묻고, 그 까닭을 채울 다른 방법을 함께 찾는다"
  ],
  "k.h1.ut.presentation/r2-25": [
    [
      "\"무슨 말인지 어려웠어요.\"",
      "어려운 용어를 쉬운 말로 풀어 쓴다"
    ],
    [
      "\"자료가 잘 안 보였어요.\"",
      "화면 글자를 크게 하고 양을 줄인다"
    ],
    [
      "\"그래서 뭘 하라는 건지 모르겠어요.\"",
      "끝부분에서 당부를 분명히 말한다"
    ]
  ],
  "k.h1.ut.presentation/r3-01": [
    "요구 밑의 필요를 알아야 대안을 찾을 수 있어서"
  ],
  "k.h1.ut.presentation/r3-02": [
    "뒤에서도 들리는 목소리와 잘 보이는 자료"
  ],
  "k.h1.ut.presentation/r3-03": [
    "말은 퍼지고 기록으로 남아 많은 사람에게 닿기 때문이다"
  ],
  "k.h1.ut.presentation/r3-04": [
    "질문자가 원하는 답을 바로 알 수 있어서"
  ],
  "k.h1.ut.presentation/r3-05": [
    "협상"
  ],
  "k.h1.ut.presentation/r3-06": [
    "추측"
  ],
  "k.h1.ut.presentation/r3-07": [
    "핵심 하나와 그것을 돕는 그림"
  ],
  "k.h1.ut.presentation/r3-08": [
    "\"그랬구나, 정말 힘들었겠다.\""
  ],
  "k.h1.ut.presentation/r3-09": [
    "\"그건 절대 안 돼요. 더 할 말 없어요.\"",
    "\"당신은 늘 자기 생각만 하잖아요.\""
  ],
  "k.h1.ut.presentation/r3-10": [
    [
      "처음",
      "관심 끌기와 목적 밝히기"
    ],
    [
      "가운데",
      "핵심과 근거 전하기"
    ],
    [
      "끝",
      "요약과 당부"
    ]
  ],
  "k.h1.ut.presentation/r3-11": [
    "상대의 말을 끝까지 듣지 않아 뜻을 잘못 이해하고 존중하지 않게 된다"
  ],
  "k.h1.ut.presentation/r3-12": [
    "청중이 궁금해할 만한 질문을 예상한다",
    "질문마다 답의 핵심과 근거를 정리한다",
    "친구에게 질문을 받아 보며 답변을 연습한다"
  ],
  "k.h1.ut.presentation/r3-13": [
    "\"서로 불편한 점을 먼저 들어 보고 방법을 찾아보면 좋겠어요.\""
  ],
  "k.h1.ut.presentation/r3-14": [
    "비판",
    "비판적 듣기",
    "비판적듣기"
  ],
  "k.h1.ut.presentation/r3-15": [
    "청중이 주제를 가깝게 느끼게 한다"
  ],
  "k.h1.ut.presentation/r3-16": [
    "확인한 사실과 내 의견을 나누어 말한다",
    "정보를 전할 때 출처를 밝힌다",
    "잘못 말한 것은 곧바로 바로잡는다"
  ],
  "k.h1.ut.presentation/r3-17": [
    "\"좋은 지적이에요. 처음에는 비용이 들지만, 아낀 전기 요금으로 1년 안에 메울 수 있다는 자료가 있어요.\""
  ],
  "k.h1.ut.presentation/r3-18": [
    [
      "이해관계 묻기",
      "\"그 시간이 꼭 필요한 까닭이 있나요?\""
    ],
    [
      "대안 늘리기",
      "\"요일을 나누거나 장소를 바꾸는 방법도 있어요.\""
    ],
    [
      "객관적 기준 쓰기",
      "\"학교 규칙에 정해진 이용 시간을 기준으로 해요.\""
    ]
  ],
  "k.h1.ut.presentation/r3-19": [
    "다른 의견을 충분히 듣지 않아 더 나은 대안을 놓칠 수 있다"
  ],
  "k.h1.ut.presentation/r3-20": [
    "듣는 사람이 받아들이는 느낌과 판단이 달라질 수 있다"
  ],
  "k.h1.ut.presentation/r3-21": [
    "소리가 적은 기구만 밤에 쓰고, 기구 아래에 소음 방지 깔개를 깐다"
  ],
  "k.h1.ut.presentation/r3-22": [
    "신고 기능으로 알린다",
    "상처받은 사람에게 응원의 말을 남긴다"
  ],
  "k.h1.ut.presentation/r3-23": [
    "\"이 부분은 다들 아실 테니 짧게 넘어갈게요\"라고 말하고 새 내용으로 넘어간다"
  ],
  "k.h1.ut.presentation/r3-24": [
    "토론은 어느 주장이 타당한지 판정하고, 협상은 함께 실행할 합의안을 만들어서"
  ],
  "k.h1.ut.presentation/r3-25": [
    [
      "학교 방송 진행자",
      "많은 사람에게 행사 날짜와 장소를 정확히 알린다"
    ],
    [
      "학급 대화방 참여자",
      "소문을 옮기지 않고 상대를 존중한다"
    ],
    [
      "발표자",
      "질문에 성실하게 답하고 모르면 솔직히 말한다"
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

const nodeIds = ["k.h1.presentation.audience", "k.h1.presentation.negotiate", "k.h1.presentation.responsibility", "k.h1.presentation.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h1.ut.presentation");
if (!ut) throw new Error("k.h1.ut.presentation 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 국어(공통국어2) 5단원 발표와 협상 (T425) 정답", () => {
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
