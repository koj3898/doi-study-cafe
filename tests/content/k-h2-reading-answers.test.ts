import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(독서와 작문) 6단원 자료 탐색과 추론하며 읽기 (T434) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(문어 의사소통의 특성과 의미 구성, 상위 인지, 자료 탐색 방법과 선별 기준, 사실적·추론적 읽기와 추론의 대상)는 2022 개정 성취기준 12독작01-01·02·03과 독서·작문 교과의 일반적 설명으로 검토했다. 공지·일지·기사·칼럼·해설은 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.reading.literacy/c1": [
    "기록으로 남아 다시 읽을 수 있다"
  ],
  "k.h2.reading.literacy/c2": [
    "상위 인지"
  ],
  "k.h2.reading.literacy/c3": [
    "성찰",
    "반성"
  ],
  "k.h2.reading.literacy/p1": [
    [
      "[나]",
      "상황에 기대는 말을 구체적으로 바꾼다"
    ],
    [
      "[다]",
      "독자의 질문을 예상해 미리 담는다"
    ],
    [
      "[라]",
      "고쳐 쓸 수 있고 오래 남는다"
    ]
  ],
  "k.h2.reading.literacy/p2": [
    "듣는 사람의 반응을 바로 확인한다"
  ],
  "k.h2.reading.literacy/r1": [
    "독자마다 배경지식과 맥락이 달라서"
  ],
  "k.h2.reading.literacy/r2": [
    "[다] 그래서 필자는 예상 독자가 누구인지 떠올리고, 오해가 생길 만한 말에는 설명을 덧붙인다. 독자 역시 필자가 어떤 상황에서 왜 썼을지 짐작하며 읽는다."
  ],
  "k.h2.reading.literacy/r3": [
    "필자와 독자가 글을 사이에 두고 의미를 주고받는다"
  ],
  "k.h2.reading.literacy/a1": [
    "시간과 공간의 제약을 덜 받는다",
    "기록으로 남아 다시 읽을 수 있다"
  ],
  "k.h2.reading.literacy/a2": [
    "이해가 안 되면 앞 문단으로 돌아가 다시 읽는다"
  ],
  "k.h2.reading.literacy/a3": [
    "어려운 낱말을 쉬운 말로 풀어 쓴다"
  ],
  "k.h2.reading.literacy/a4": [
    "읽기 전에 목적과 계획을 세운다",
    "읽는 중에 이해 정도를 점검한다",
    "읽은 뒤에 읽기 과정을 돌아보고 고칠 점을 찾는다"
  ],
  "k.h2.reading.literacy/a5": [
    "문어",
    "문어 의사소통",
    "문자",
    "문자 의사소통",
    "문자 언어",
    "문자 언어 의사소통"
  ],
  "k.h2.reading.literacy/d1": [
    "표정과 억양 없이 글자만으로 뜻을 전해서"
  ],
  "k.h2.reading.literacy/d2": [
    "경험에 따라 의미가 달리 구성된다"
  ],
  "k.h2.reading.literacy/g1-1": [
    [
      "구어",
      "상대의 반응을 바로 확인한다"
    ],
    [
      "문어",
      "기록으로 남아 오래 전해진다"
    ],
    [
      "상위 인지",
      "자신의 이해를 점검하고 조정한다"
    ]
  ],
  "k.h2.reading.literacy/g1-2": [
    "독자와 같은 자리에 있지 않아서"
  ],
  "k.h2.reading.literacy/g1-3": [
    "예상",
    "예상 독자"
  ],
  "k.h2.reading.literacy/g2-1": [
    "관용 표현에 대한 배경지식이 없어서"
  ],
  "k.h2.reading.literacy/g2-2": [
    "처음 나온 전문 용어에 짧은 풀이를 붙인다",
    "독자가 물을 만한 내용을 미리 적어 둔다"
  ],
  "k.h2.reading.literacy/g2-3": [
    "읽는 목적에 따라 주목하는 정보가 다르다"
  ],
  "k.h2.reading.literacy/g3-1": [
    "상위 인지"
  ],
  "k.h2.reading.literacy/g3-2": [
    "읽은 글과 걸린 시간, 느낀 점을 기록한다",
    "일지를 보고 내 읽기 습관의 문제를 찾는다",
    "찾은 문제를 고칠 실천 계획을 세운다"
  ],
  "k.h2.reading.literacy/g3-3": [
    "제대로 이해했는지 점검하려고"
  ],
  "k.h2.reading.select/c1": [
    "찾아 읽기"
  ],
  "k.h2.reading.select/c2": [
    "1차 자료"
  ],
  "k.h2.reading.select/c3": [
    "최신성"
  ],
  "k.h2.reading.select/p1": [
    [
      "[나]",
      "핵심어를 구체적으로 바꿔 검색한다"
    ],
    [
      "[다]",
      "최신성과 신뢰성으로 자료를 고른다"
    ],
    [
      "[라]",
      "직접 1차 자료를 만든다"
    ]
  ],
  "k.h2.reading.select/p2": [
    "쓰는 목적과 예상 독자"
  ],
  "k.h2.reading.select/r1": [
    "광고나 클릭 수의 영향을 받기도 한다"
  ],
  "k.h2.reading.select/r2": [
    "[다] 전문가들은 글을 고르기 전에 누가 언제 썼는지, 근거를 밝혔는지 확인하라고 조언한다. 같은 내용을 다른 출처에서도 확인하면 더 믿을 수 있다."
  ],
  "k.h2.reading.select/r3": [
    "숙제에 필요한 깊이를 갖춘 자료를 고른다"
  ],
  "k.h2.reading.select/a1": [
    "주제와 관련이 있는가",
    "출처가 믿을 만한가"
  ],
  "k.h2.reading.select/a2": [
    "미세 먼지 청소년 호흡기"
  ],
  "k.h2.reading.select/a3": [
    "책 뒤의 찾아보기(색인)를 본다"
  ],
  "k.h2.reading.select/a4": [
    "목적과 독자를 고려해 필요한 자료를 정한다",
    "핵심어로 자료를 검색한다",
    "기준에 따라 믿을 만한 자료를 고른다"
  ],
  "k.h2.reading.select/a5": [
    "2",
    "2차",
    "2차 자료",
    "이차",
    "이차 자료"
  ],
  "k.h2.reading.select/d1": [
    "출처를 확인하고 다른 자료로 사실을 검증한다"
  ],
  "k.h2.reading.select/d2": [
    "직접 얻은 사실과 해석을 함께 보여 줘서"
  ],
  "k.h2.reading.select/g1-1": [
    [
      "훑어 읽기",
      "제목과 소제목으로 전체 내용을 짐작한다"
    ],
    [
      "찾아 읽기",
      "필요한 정보만 골라 찾는다"
    ],
    [
      "찾아보기(색인)",
      "낱말이 나오는 쪽을 알려 준다"
    ]
  ],
  "k.h2.reading.select/g1-2": [
    "핵심어를 더해 범위를 좁힌다"
  ],
  "k.h2.reading.select/g1-3": [
    "관련성",
    "적합성"
  ],
  "k.h2.reading.select/g2-1": [
    "우리 반 친구들을 직접 설문한 결과",
    "일주일 동안 내 수면 시간을 기록한 표"
  ],
  "k.h2.reading.select/g2-2": [
    "공정성"
  ],
  "k.h2.reading.select/g2-3": [
    "전문 학회가 펴낸 연구 논문"
  ],
  "k.h2.reading.select/g3-1": [
    "쉬운 그림과 예가 담긴 기관의 어린이 자료"
  ],
  "k.h2.reading.select/g3-2": [
    "건의할 내용과 읽을 사람을 정한다",
    "모은 자료를 신뢰성·최신성으로 걸러 낸다",
    "걸러 낸 자료를 건의문의 근거로 배치한다"
  ],
  "k.h2.reading.select/g3-3": [
    "출처와 조사 시기·방법을 견주어 판단한다"
  ],
  "k.h2.reading.infer/c1": [
    "추론적 읽기"
  ],
  "k.h2.reading.infer/c2": [
    "숨겨진 전제"
  ],
  "k.h2.reading.infer/c3": [
    "사실적",
    "사실적 읽기"
  ],
  "k.h2.reading.infer/p1": [
    [
      "모든 시내버스를 저상 버스로 바꾼다",
      "[가]에 드러난 정보"
    ],
    [
      "그동안 휠체어 이용자는 혼자 버스를 타기 어려웠다",
      "[나]에서 추론한 정보"
    ],
    [
      "버스를 바꾸는 데 적지 않은 돈이 든다",
      "[라]에서 추론한 정보"
    ]
  ],
  "k.h2.reading.infer/p2": [
    "정류장 높이가 저상 버스와 맞아야 효과가 있다"
  ],
  "k.h2.reading.infer/r1": [
    "처음 온 사람은 앉을 곳을 찾기 어려웠다"
  ],
  "k.h2.reading.infer/r2": [
    "[라] 도서관이 모두에게 열린 곳이 되려면, 책만큼이나 빈 의자 하나가 필요한지도 모른다."
  ],
  "k.h2.reading.infer/r3": [
    "도서관은 처음 온 사람도 편히 머물러야 한다"
  ],
  "k.h2.reading.infer/a1": [
    "바깥 날씨가 추웠다",
    "아이는 추위를 피하고 싶었다"
  ],
  "k.h2.reading.infer/a2": [
    "그가 전에도 일찍 온 적이 있다"
  ],
  "k.h2.reading.infer/a3": [
    "도서관은 공부에 집중하기 좋은 곳이다"
  ],
  "k.h2.reading.infer/a4": [
    "글에 드러난 정보를 정확히 파악한다",
    "단서와 배경지식을 이어 드러나지 않은 정보를 짐작한다",
    "짐작한 내용이 글의 다른 부분과 맞는지 확인한다"
  ],
  "k.h2.reading.infer/a5": [
    "함축",
    "함축된 의미",
    "함축 의미"
  ],
  "k.h2.reading.infer/d1": [
    "단서보다 지나치게 넓혀 추론했다"
  ],
  "k.h2.reading.infer/d2": [
    "어떤 전문가를 어떻게 골랐는지 따져 본다"
  ],
  "k.h2.reading.infer/g1-1": [
    [
      "생략된 내용",
      "문장 사이에 빠진 연결"
    ],
    [
      "숨겨진 전제",
      "주장 뒤에 당연하게 깔린 생각"
    ],
    [
      "함축된 의미",
      "표현 속에 담긴 속뜻"
    ]
  ],
  "k.h2.reading.infer/g1-2": [
    "문단의 중심 문장을 찾는다"
  ],
  "k.h2.reading.infer/g1-3": [
    "단서",
    "근거"
  ],
  "k.h2.reading.infer/g2-1": [
    "밖에 비가 오고 있었다"
  ],
  "k.h2.reading.infer/g2-2": [
    "예전에는 학생회가 아닌 누군가가 기획했다",
    "올해 축제는 예전과 기획한 주체가 다르다"
  ],
  "k.h2.reading.infer/g2-3": [
    "손 편지를 쓰는 일이 드물어진 때"
  ],
  "k.h2.reading.infer/g3-1": [
    "물을 마시기 쉬우면 탄산음료를 덜 마신다"
  ],
  "k.h2.reading.infer/g3-2": [
    "반대하는 주민의 목소리가 빠졌을 수 있다"
  ],
  "k.h2.reading.infer/g3-3": [
    "글에 드러난 주장과 근거를 파악한다",
    "그 주장을 하필 이 매체와 이 시기에 낸 까닭을 따져 본다",
    "단서를 종합해 필자가 이 글을 쓴 의도를 짐작한다"
  ],
  "k.h2.reading.infer/g4-1": [
    "밤낮없는 노력이 성과로 이어졌음을 암시하려고"
  ],
  "k.h2.reading.infer/g4-2": [
    "예전에는 장마철에 학교에 가지 못한 아이들이 있었다",
    "올해 장마에 새 다리는 물에 잠기지 않았다"
  ],
  "k.h2.reading.infer/g4-3": [
    "배경지식이 글의 단서와 맞는지 함께 확인한다"
  ],
  "k.h2.reading.theme/c1": [
    "책장을 넘기며 앞뒤를 오가기 쉽다"
  ],
  "k.h2.reading.theme/c2": [
    "피로",
    "눈의 피로",
    "눈 피로",
    "피로감",
    "눈의 피로감",
    "피곤"
  ],
  "k.h2.reading.theme/p1": [
    "읽는 상황과 목적이 서로 달라서"
  ],
  "k.h2.reading.theme/p2": [
    [
      "하린",
      "들고 다니기 편하다"
    ],
    [
      "시우",
      "줄 긋고 앞뒤를 오가기 쉽다"
    ]
  ],
  "k.h2.reading.theme/r1": [
    "종이책을 지지하는 쪽은 책장을 넘기며 앞뒤를 오가기 쉽고, 화면 알림에 방해받지 않아 깊이 읽기에 좋다고 본다. 오래 화면을 보면 눈이 피로하다는 걱정도 있다."
  ],
  "k.h2.reading.theme/r2": [
    "목적과 상황에 맞게 둘을 골라 쓴다"
  ],
  "k.h2.ut.reading/r1-01": [
    "내보이기 전에 고쳐 다듬을 수 있다"
  ],
  "k.h2.ut.reading/r1-02": [
    "훑어 읽기"
  ],
  "k.h2.ut.reading/r1-03": [
    "추론적 읽기"
  ],
  "k.h2.ut.reading/r1-04": [
    "신뢰성",
    "신빙성"
  ],
  "k.h2.ut.reading/r1-05": [
    "글자의 크기와 글꼴"
  ],
  "k.h2.ut.reading/r1-06": [
    "2차 자료"
  ],
  "k.h2.ut.reading/r1-07": [
    "글 속의 단서"
  ],
  "k.h2.ut.reading/r1-08": [
    "성찰",
    "반성"
  ],
  "k.h2.ut.reading/r1-09": [
    "'저기', '그거' 같은 말을 구체적인 이름으로 바꾼다",
    "독자가 물어볼 만한 내용을 미리 적는다"
  ],
  "k.h2.ut.reading/r1-10": [
    "비슷한 말로 바꿔 검색한다"
  ],
  "k.h2.ut.reading/r1-11": [
    "영화가 슬픈 내용이었을 것이다"
  ],
  "k.h2.ut.reading/r1-12": [
    "예상 독자가 누구인지 정한다",
    "독자가 모를 만한 낱말에 풀이를 붙인다",
    "독자 자리에서 다시 읽으며 고친다"
  ],
  "k.h2.ut.reading/r1-13": [
    "최신성"
  ],
  "k.h2.ut.reading/r1-14": [
    "찾아보기",
    "색인"
  ],
  "k.h2.ut.reading/r1-15": [
    "독자의 경험에 따라 의미가 달리 구성된다"
  ],
  "k.h2.ut.reading/r1-16": [
    "할머니는 작은 글씨가 잘 안 보이신다"
  ],
  "k.h2.ut.reading/r1-17": [
    "참고 문헌을 찾아 원래 자료를 확인한다"
  ],
  "k.h2.ut.reading/r1-18": [
    [
      "훑어 읽기",
      "어떤 책인지 전체 내용을 먼저 짐작할 때"
    ],
    [
      "찾아 읽기",
      "시간표에서 내 수업 시간만 확인할 때"
    ],
    [
      "추론적 읽기",
      "등장인물의 행동에서 속마음을 짐작할 때"
    ]
  ],
  "k.h2.ut.reading/r1-19": [
    "나무를 심을 때는 장갑이 필요하다"
  ],
  "k.h2.ut.reading/r1-20": [
    "기초 설명을 줄이고 깊은 내용을 담는다"
  ],
  "k.h2.ut.reading/r1-21": [
    "독서 시간 덕분이라 암시하나 다른 원인도 있을 수 있다"
  ],
  "k.h2.ut.reading/r1-22": [
    "학생회가 직접 조사한 급식 만족도 설문",
    "영양 교사와 나눈 면담 기록"
  ],
  "k.h2.ut.reading/r1-23": [
    "다른 출처에서도 같은 내용을 확인한다"
  ],
  "k.h2.ut.reading/r1-24": [
    "자전거를 타고 도서관에 오는 사람이 많다",
    "거치대가 부족해 불편을 겪은 사람이 있었다"
  ],
  "k.h2.ut.reading/r1-25": [
    "다른 매체로 뉴스를 보는 경우를 빠뜨렸다"
  ],
  "k.h2.ut.reading/r2-01": [
    "궁금해할 내용을 미리 글에 담는다"
  ],
  "k.h2.ut.reading/r2-02": [
    "읽는 목적과 쓰는 맥락"
  ],
  "k.h2.ut.reading/r2-03": [
    "글 속 단서에 근거하지 않았다"
  ],
  "k.h2.ut.reading/r2-04": [
    "공정성",
    "객관성",
    "중립성"
  ],
  "k.h2.ut.reading/r2-05": [
    "글을 사이에 두고 뜻을 주고받아서"
  ],
  "k.h2.ut.reading/r2-06": [
    "신뢰성을 확인하기 어려워서"
  ],
  "k.h2.ut.reading/r2-07": [
    "그는 대답하기 곤란했다"
  ],
  "k.h2.ut.reading/r2-08": [
    "예상",
    "예상 독자"
  ],
  "k.h2.ut.reading/r2-09": [
    "억양과 표정으로 뜻을 보탠다",
    "상대의 반응을 보고 바로 말을 바꾼다"
  ],
  "k.h2.ut.reading/r2-10": [
    "공공 기관과 연구 자료를 골라 찾는다"
  ],
  "k.h2.ut.reading/r2-11": [
    "시험 문제가 어려워 보였다"
  ],
  "k.h2.ut.reading/r2-12": [
    "글의 주장과 근거를 찾는다",
    "근거에서 주장으로 가려면 빠진 생각을 짐작한다",
    "짐작한 전제가 받아들일 만한지 따진다"
  ],
  "k.h2.ut.reading/r2-13": [
    "가로등이 늘면 공원이 밝아진다"
  ],
  "k.h2.ut.reading/r2-14": [
    "생략",
    "생략된 내용"
  ],
  "k.h2.ut.reading/r2-15": [
    "글 밖의 상황을 독자와 나누지 못해서"
  ],
  "k.h2.ut.reading/r2-16": [
    "긴장했거나 감정이 북받쳤을 수 있다"
  ],
  "k.h2.ut.reading/r2-17": [
    "군청이 낸 축제 방문객 조사 보고서"
  ],
  "k.h2.ut.reading/r2-18": [
    [
      "생략된 내용",
      "'비가 왔다. 운동회가 미뤄졌다.' 사이의 까닭"
    ],
    [
      "함축된 의미",
      "'역시 너밖에 없다'에 담긴 고마움"
    ],
    [
      "필자의 의도",
      "광고 문구를 쓴 회사가 바라는 것"
    ]
  ],
  "k.h2.ut.reading/r2-19": [
    "문단마다 중심 내용을 메모하며 읽는다"
  ],
  "k.h2.ut.reading/r2-20": [
    "두 자료의 근거를 견주고 제3의 자료도 찾는다"
  ],
  "k.h2.ut.reading/r2-21": [
    "운영 시간 연장이 영향을 주었을 수 있다"
  ],
  "k.h2.ut.reading/r2-22": [
    "'이 문단을 내가 제대로 이해했나?' 스스로 묻는다",
    "글을 쓰다 '독자가 이 낱말을 알까?' 생각해 풀이를 넣는다"
  ],
  "k.h2.ut.reading/r2-23": [
    "누가 어떻게 조사했는지 밝혔는가"
  ],
  "k.h2.ut.reading/r2-24": [
    "서점의 독서 모임에 오는 사람이 늘었다",
    "모임을 할 공간이 부족해졌다"
  ],
  "k.h2.ut.reading/r2-25": [
    "인용의 신뢰성을 더 확인해야 한다"
  ],
  "k.h2.ut.reading/r3-01": [
    "글을 내보이기 전에 다듬을 시간이 있어서"
  ],
  "k.h2.ut.reading/r3-02": [
    "목차와 찾아보기"
  ],
  "k.h2.ut.reading/r3-03": [
    "사실적 읽기"
  ],
  "k.h2.ut.reading/r3-04": [
    "1",
    "1차",
    "1차 자료",
    "일차",
    "일차 자료"
  ],
  "k.h2.ut.reading/r3-05": [
    "독자의 배경지식과 목적이 달라서"
  ],
  "k.h2.ut.reading/r3-06": [
    "하천 플라스틱 쓰레기"
  ],
  "k.h2.ut.reading/r3-07": [
    "짐작이 글의 단서와 맞는지 확인한다"
  ],
  "k.h2.ut.reading/r3-08": [
    "풀이",
    "설명",
    "주석",
    "뜻풀이"
  ],
  "k.h2.ut.reading/r3-09": [
    "필자의 전문성과 소속을 확인한다",
    "같은 내용을 다른 출처에서도 찾는다"
  ],
  "k.h2.ut.reading/r3-10": [
    "직접 얻은 자료지만 대상이 적다"
  ],
  "k.h2.ut.reading/r3-11": [
    "아버지는 아들을 위로하거나 격려했다"
  ],
  "k.h2.ut.reading/r3-12": [
    "목록 검색으로 책의 분류 번호를 찾는다",
    "분류 번호를 따라 서가에서 책을 찾는다",
    "목차와 찾아보기로 필요한 쪽을 편다"
  ],
  "k.h2.ut.reading/r3-13": [
    "공기 청정기가 학생 건강에 도움이 된다"
  ],
  "k.h2.ut.reading/r3-14": [
    "의도",
    "필자의 의도"
  ],
  "k.h2.ut.reading/r3-15": [
    "읽는 목적에 따라 주목할 정보"
  ],
  "k.h2.ut.reading/r3-16": [
    "그 마을에 깊은 애정이 있었을 수 있다"
  ],
  "k.h2.ut.reading/r3-17": [
    "판매 목적이 있어 공정성을 의심한다"
  ],
  "k.h2.ut.reading/r3-18": [
    [
      "관련성",
      "내 주제와 목적에 맞는가?"
    ],
    [
      "최신성",
      "지금도 맞는 정보인가?"
    ],
    [
      "공정성",
      "한쪽 입장에만 치우치지 않았는가?"
    ]
  ],
  "k.h2.ut.reading/r3-19": [
    "짐작만 하지 말고 무슨 뜻인지 묻는다"
  ],
  "k.h2.ut.reading/r3-20": [
    "상위 인지"
  ],
  "k.h2.ut.reading/r3-21": [
    "밤에 조심해야 할 까닭이 있을 수 있다"
  ],
  "k.h2.ut.reading/r3-22": [
    "작성자도 날짜도 없는 메신저 캡처 사진",
    "제품을 파는 회사가 직접 만든 비교표"
  ],
  "k.h2.ut.reading/r3-23": [
    "근거가 있는지 따로 확인해 봐야 한다"
  ],
  "k.h2.ut.reading/r3-24": [
    "두 분은 아침 시간을 함께 보낸다",
    "할머니는 할아버지의 목소리로 신문 소식을 듣는다"
  ],
  "k.h2.ut.reading/r3-25": [
    "긴 글을 피하는 습관을 알고 고칠 계획을 세웠다"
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

const nodeIds = ["k.h2.reading.literacy", "k.h2.reading.select", "k.h2.reading.infer", "k.h2.reading.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.reading");
if (!ut) throw new Error("k.h2.ut.reading 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(독서와 작문) 6단원 자료 탐색과 추론하며 읽기 (T434) 정답", () => {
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
