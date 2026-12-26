import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(화법과 언어) 5단원 토의·토론·협상 (T433) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(토의의 절차와 형태, 자료 분석, 반대 신문식 토론의 절차와 논증 검토 기준, 협상 전략과 담화 관습)는 2022 개정 성취기준 12화언01-11·12·13·15와 화법 교과의 일반적 설명으로 검토했다. 토의·토론·협상 장면과 기사·해설은 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.debate.discuss/c1": [
    "심포지엄"
  ],
  "k.h2.debate.discuss/c2": [
    "문제를 확인하고 분석한다"
  ],
  "k.h2.debate.discuss/c3": [
    "원탁",
    "원탁 토의"
  ],
  "k.h2.debate.discuss/p1": [
    [
      "[나]",
      "문제 확인과 분석"
    ],
    [
      "[다]",
      "해결 방안 탐색"
    ],
    [
      "[라]",
      "방안 평가와 선택"
    ]
  ],
  "k.h2.debate.discuss/p2": [
    "통계 자료와 설문 결과"
  ],
  "k.h2.debate.discuss/r1": [
    "포럼"
  ],
  "k.h2.debate.discuss/r2": [
    "[다] 토의 중 \"공원 근처 주민 열 명에게 물었더니 모두 시간을 줄이자고 했다\"는 자료가 나왔지만, 사회자는 조사 대상이 너무 적고 한쪽에 치우쳤을 수 있다고 짚었다."
  ],
  "k.h2.debate.discuss/r3": [
    "서로 다른 필요를 함께 살린 방안이다"
  ],
  "k.h2.debate.discuss/a1": [
    "조사 대상이 전체를 대표하는가",
    "출처와 조사 시기가 분명한가"
  ],
  "k.h2.debate.discuss/a2": [
    "함께 일어난 일을 원인으로 단정했다"
  ],
  "k.h2.debate.discuss/a3": [
    "몇몇 전문가가 청중 앞에서 의견을 나눈다"
  ],
  "k.h2.debate.discuss/a4": [
    "문제를 확인하고 원인을 분석한다",
    "여러 해결 방안을 낸다",
    "방안을 기준에 따라 평가해 고른다",
    "실행 계획을 세운다"
  ],
  "k.h2.debate.discuss/a5": [
    "포럼"
  ],
  "k.h2.debate.discuss/d1": [
    "다른 참여자에게도 고르게 발언 기회를 준다"
  ],
  "k.h2.debate.discuss/d2": [
    "한계를 밝히고 다른 자료와 함께 쓴다"
  ],
  "k.h2.debate.discuss/g1-1": [
    [
      "원탁 토의",
      "평등하게 둥글게 앉아 자유롭게 말한다"
    ],
    [
      "심포지엄",
      "전문가들이 차례로 발표한 뒤 질의응답"
    ],
    [
      "포럼",
      "처음부터 청중이 질문과 의견으로 참여"
    ]
  ],
  "k.h2.debate.discuss/g1-2": [
    "누가 먼저 말했는가"
  ],
  "k.h2.debate.discuss/g1-3": [
    "사회자"
  ],
  "k.h2.debate.discuss/g2-1": [
    "관련은 있어도 원인인지는 더 따져야 한다"
  ],
  "k.h2.debate.discuss/g2-2": [
    "학교 누리집에 올라온 학생 설문 결과",
    "보건실의 최근 3년 방문 기록"
  ],
  "k.h2.debate.discuss/g2-3": [
    "심포지엄"
  ],
  "k.h2.debate.discuss/g3-1": [
    "나온 방안을 정리하고 평가 기준을 제안한다"
  ],
  "k.h2.debate.discuss/g3-2": [
    "각 방안이 해결하려는 필요를 확인한다",
    "두 방안의 장점을 살린 절충안을 만든다",
    "절충안을 기준에 비추어 다시 평가한다"
  ],
  "k.h2.debate.discuss/g3-3": [
    "누가, 언제까지, 어떻게 할지"
  ],
  "k.h2.debate.cross/c1": [
    "반대 신문"
  ],
  "k.h2.debate.cross/c2": [
    "신뢰성"
  ],
  "k.h2.debate.cross/c3": [
    "타당성"
  ],
  "k.h2.debate.cross/p1": [
    [
      "[나]",
      "신뢰성"
    ],
    [
      "[다]",
      "타당성"
    ],
    [
      "[라]",
      "공정성"
    ]
  ],
  "k.h2.debate.cross/p2": [
    "조사 대상이 적고 한 반뿐이라 대표성이 낮다"
  ],
  "k.h2.debate.cross/r1": [
    "질문 대신 자기 주장을 길게 펼쳐서"
  ],
  "k.h2.debate.cross/r2": [
    "[라] 또 반박 시간에 처음 듣는 새로운 주장을 꺼낸 참가자는 감점을 받았다. 반박은 이미 나온 쟁점을 다루는 단계이기 때문이다."
  ],
  "k.h2.debate.cross/r3": [
    "상대 말을 인용해 근거를 정확히 물어서"
  ],
  "k.h2.debate.cross/a1": [
    "\"그 통계는 어느 기관이 언제 낸 것입니까?\"",
    "\"방금 말씀하신 사례가 전국에 다 해당합니까?\""
  ],
  "k.h2.debate.cross/a2": [
    "이 정책으로 불편을 겪는 학생의 처지는 살폈습니까?"
  ],
  "k.h2.debate.cross/a3": [
    "묻는 말에 짧고 정확하게 답한다"
  ],
  "k.h2.debate.cross/a4": [
    "입론으로 주장과 근거를 세운다",
    "반대 신문으로 상대 입론의 허점을 드러낸다",
    "반박으로 상대 논증을 꺾고 주장을 다시 세운다"
  ],
  "k.h2.debate.cross/a5": [
    "공정성"
  ],
  "k.h2.debate.cross/d1": [
    "허점이 검증되지 않은 채 남는다"
  ],
  "k.h2.debate.cross/d2": [
    "논증이 아닌 사람을 겨눠 토론을 흐린다"
  ],
  "k.h2.debate.cross/g1-1": [
    [
      "입론",
      "주장과 근거를 처음 세운다"
    ],
    [
      "반대 신문",
      "질문으로 상대 허점을 드러낸다"
    ],
    [
      "반박",
      "상대 논증을 꺾고 주장을 다시 세운다"
    ]
  ],
  "k.h2.debate.cross/g1-2": [
    "새로운 주장을 꺼내지 않는다"
  ],
  "k.h2.debate.cross/g1-3": [
    "반대",
    "반대 신문"
  ],
  "k.h2.debate.cross/g2-1": [
    "타당성"
  ],
  "k.h2.debate.cross/g2-2": [
    "10년 전 통계를 오늘의 상황으로 소개한다",
    "출처를 밝히지 않은 '어떤 전문가'의 말을 인용한다"
  ],
  "k.h2.debate.cross/g2-3": [
    "보행 학생의 안전은 어떻게 고려하셨습니까?"
  ],
  "k.h2.debate.cross/g3-1": [
    "지금은 제 질문 시간이니 답해 달라고 한다"
  ],
  "k.h2.debate.cross/g3-2": [
    "\"그 조사는 몇 명을 대상으로 했습니까?\"",
    "\"그 서른 명은 모두 한 학교 학생입니까?\"",
    "\"그렇다면 그 조사로 전국 학생의 생각을 말할 수 있습니까?\""
  ],
  "k.h2.debate.cross/g3-3": [
    "답변자가 말을 돌리기 어려워 허점이 드러난다"
  ],
  "k.h2.debate.cross/g4-1": [
    "이용률도 70%라면 게임 탓이라 할 수 있습니까?"
  ],
  "k.h2.debate.cross/g4-2": [
    "\"그런 생각은 상식이 없는 사람이나 하는 것 아닙니까?\"",
    "\"제가 지금부터 3분 동안 제 생각을 말씀드리겠습니다.\""
  ],
  "k.h2.debate.cross/g4-3": [
    "반대 신문으로 찬성 근거의 허점을 드러냈다"
  ],
  "k.h2.debate.negotiate/c1": [
    "조건부 제안"
  ],
  "k.h2.debate.negotiate/c2": [
    "담화 관습"
  ],
  "k.h2.debate.negotiate/c3": [
    "객관적",
    "객관적 기준"
  ],
  "k.h2.debate.negotiate/p1": [
    [
      "[나]",
      "요구 밑의 필요를 밝힌다"
    ],
    [
      "[다]",
      "조건을 붙여 상호 이익안을 낸다"
    ],
    [
      "[라]",
      "결렬에 대비한 대안을 생각해 두었다"
    ]
  ],
  "k.h2.debate.negotiate/p2": [
    "겉의 요구가 아닌 실제 필요를 견주어서"
  ],
  "k.h2.debate.negotiate/r1": [
    "거절을 표현하는 담화 관습이 달라서"
  ],
  "k.h2.debate.negotiate/r2": [
    "[다] 또 상대 측은 회의 중 말이 끊기면 의견이 없다는 뜻으로 여겼지만, 한국 측에게 침묵은 신중하게 생각하는 시간이었다."
  ],
  "k.h2.debate.negotiate/r3": [
    "서로 관습을 알고 확인해 오해를 줄인다"
  ],
  "k.h2.debate.negotiate/a1": [
    "상대가 그 요구를 하는 까닭을 묻는다",
    "둘 다 얻을 수 있는 방안을 여러 개 낸다"
  ],
  "k.h2.debate.negotiate/a2": [
    "\"같은 모델 중고 시세를 확인하자.\""
  ],
  "k.h2.debate.negotiate/a3": [
    "그 문화의 뜻을 알아보고 분명히 다시 묻는다"
  ],
  "k.h2.debate.negotiate/a4": [
    "서로의 요구와 그 밑의 필요를 확인한다",
    "둘 다 얻을 수 있는 방안을 함께 만든다",
    "합의한 내용을 정리해 함께 확인한다"
  ],
  "k.h2.debate.negotiate/a5": [
    "조건부",
    "조건부 제안"
  ],
  "k.h2.debate.negotiate/d1": [
    "불리한 조건도 받아들이게 될 수 있다"
  ],
  "k.h2.debate.negotiate/d2": [
    "오해를 줄이고 함께 사는 신뢰를 쌓으려고"
  ],
  "k.h2.debate.negotiate/g1-1": [
    [
      "객관적 기준",
      "같은 모델의 중고 시세를 확인하자"
    ],
    [
      "조건부 제안",
      "청소를 맡아 주면 자리를 양보할게"
    ],
    [
      "결렬 대비 대안",
      "합의가 안 되면 다른 가게를 알아볼 거야"
    ]
  ],
  "k.h2.debate.negotiate/g1-2": [
    "둘 다 얻는 방안을 놓치기 쉽다"
  ],
  "k.h2.debate.negotiate/g1-3": [
    "담화",
    "담화 관습"
  ],
  "k.h2.debate.negotiate/g2-1": [
    "양쪽이 받아들일 객관적 기준이 된다"
  ],
  "k.h2.debate.negotiate/g2-2": [
    "\"너희 지역에서는 어떻게 부르는지 알려 줄래?\"",
    "\"내가 혹시 실례한 말이 있으면 알려 줘.\""
  ],
  "k.h2.debate.negotiate/g2-3": [
    "결렬 대비 대안과 견주어 차분히 판단한다"
  ],
  "k.h2.debate.negotiate/g3-1": [
    "요구 밑의 필요를 알면 둘 다 더 얻는다"
  ],
  "k.h2.debate.negotiate/g3-2": [
    "상대 공동체의 담화 관습을 미리 알아본다",
    "협상 중 애매한 표현은 뜻을 다시 묻는다",
    "합의한 내용을 글로 정리해 서로 확인한다"
  ],
  "k.h2.debate.negotiate/g3-3": [
    "세대에 따른 담화 관습"
  ],
  "k.h2.debate.theme/c1": [
    "일할 사람을 더 구해야 한다"
  ],
  "k.h2.debate.theme/c2": [
    "병원",
    "공장"
  ],
  "k.h2.debate.theme/p1": [
    "모든 일터에 주 4일제가 맞을까?"
  ],
  "k.h2.debate.theme/p2": [
    [
      "지안",
      "시범 운영에서 집중력이 높아졌다"
    ],
    [
      "도윤",
      "쉴 수 없는 일터도 있다"
    ]
  ],
  "k.h2.debate.theme/r1": [
    "반대하는 쪽은 업종마다 사정이 달라 모든 일터에 맞기 어렵다고 본다. 병원이나 공장처럼 쉬지 않고 돌아가야 하는 곳은 일할 사람을 더 구해야 해 비용이 늘고, 소득이 줄어들 수 있다는 걱정도 있다."
  ],
  "k.h2.debate.theme/r2": [
    "업종별 사정에 맞게 시범 도입한다"
  ],
  "k.h2.ut.debate/r1-01": [
    "패널 토의"
  ],
  "k.h2.ut.debate/r1-02": [
    "입론"
  ],
  "k.h2.ut.debate/r1-03": [
    "조건부 제안"
  ],
  "k.h2.ut.debate/r1-04": [
    "신뢰성"
  ],
  "k.h2.ut.debate/r1-05": [
    "토의는 함께 최선의 방안을 찾는다"
  ],
  "k.h2.ut.debate/r1-06": [
    "짧고 분명한 질문으로 허점을 묻는다"
  ],
  "k.h2.ut.debate/r1-07": [
    "상대의 담화 관습을 알아보고 존중한다"
  ],
  "k.h2.ut.debate/r1-08": [
    "실행",
    "실행 계획"
  ],
  "k.h2.ut.debate/r1-09": [
    "출처가 밝혀진 최근 공식 통계",
    "연구 기관의 올해 보고서"
  ],
  "k.h2.ut.debate/r1-10": [
    "함께 나타난 현상을 원인으로 단정했다"
  ],
  "k.h2.ut.debate/r1-11": [
    "토론 단계의 규칙을 어겼다"
  ],
  "k.h2.ut.debate/r1-12": [
    "설문·통계 같은 자료를 모은다",
    "자료의 출처와 대표성을 따진다",
    "분석한 결과로 문제의 원인을 밝힌다"
  ],
  "k.h2.ut.debate/r1-13": [
    "심포지엄"
  ],
  "k.h2.ut.debate/r1-14": [
    "반박"
  ],
  "k.h2.ut.debate/r1-15": [
    "그 침묵의 뜻을 단정하지 않고 확인한다"
  ],
  "k.h2.ut.debate/r1-16": [
    "\"이 정책으로 손해를 보는 사람의 입장도 고려했습니까?\"",
    "\"찬성하지 않는 주민의 의견은 들었습니까?\""
  ],
  "k.h2.ut.debate/r1-17": [
    "양쪽 의견의 공통점과 차이를 정리한다"
  ],
  "k.h2.ut.debate/r1-18": [
    [
      "타당성",
      "근거에서 주장이 이어지는가?"
    ],
    [
      "신뢰성",
      "자료의 출처가 분명한가?"
    ],
    [
      "공정성",
      "여러 처지를 고르게 고려했는가?"
    ]
  ],
  "k.h2.ut.debate/r1-19": [
    "공동 주택 관리 규약의 시간 기준을 따르자"
  ],
  "k.h2.ut.debate/r1-20": [
    "대상이 적고 치우쳐 대표성이 낮다"
  ],
  "k.h2.ut.debate/r1-21": [
    "회사 자체 조사라 치우침은 없었습니까?"
  ],
  "k.h2.ut.debate/r1-22": [
    "독서 동아리는 서가 쪽, 토론 동아리는 회의 탁자 쪽을 함께 쓴다",
    "필요한 자리를 나누고 정리는 함께 맡는다"
  ],
  "k.h2.ut.debate/r1-23": [
    "실행할 사람과 기한, 방법을 정한다"
  ],
  "k.h2.ut.debate/r1-24": [
    "반대 신문 때 질문자가 짧은 질문을 차례로 던졌다",
    "반박 때 앞서 나온 쟁점을 정리하며 반박했다"
  ],
  "k.h2.ut.debate/r1-25": [
    "칭찬에 답하는 담화 관습이 다르다"
  ],
  "k.h2.ut.debate/r2-01": [
    "포럼"
  ],
  "k.h2.ut.debate/r2-02": [
    "입론 → 반대 신문 → 반박"
  ],
  "k.h2.ut.debate/r2-03": [
    "객관적 기준"
  ],
  "k.h2.ut.debate/r2-04": [
    "공정성"
  ],
  "k.h2.ut.debate/r2-05": [
    "효과와 실현 가능성"
  ],
  "k.h2.ut.debate/r2-06": [
    "묻는 범위 안에서만 답한다"
  ],
  "k.h2.ut.debate/r2-07": [
    "둘 다 얻는 방안을 놓친다"
  ],
  "k.h2.ut.debate/r2-08": [
    "평가",
    "평가 기준",
    "판단 기준",
    "선택 기준"
  ],
  "k.h2.ut.debate/r2-09": [
    "\"그 자료는 몇 명을 조사한 것입니까?\"",
    "\"방금 '항상'이라고 하셨는데 예외는 없습니까?\""
  ],
  "k.h2.ut.debate/r2-10": [
    "소수의 특정 집단으로 전체를 판단했다"
  ],
  "k.h2.ut.debate/r2-11": [
    [
      "조건부 제안",
      "설거지를 해 주면 청소를 맡을게"
    ],
    [
      "객관적 기준",
      "학교 규칙에 정해진 대로 하자"
    ],
    [
      "결렬 대비 대안",
      "안 되면 다른 장소를 빌릴 거야"
    ]
  ],
  "k.h2.ut.debate/r2-12": [
    "타당성"
  ],
  "k.h2.ut.debate/r2-13": [
    "설문으로 문제의 원인을 조사한다",
    "여러 해결 방안을 낸다",
    "방안들을 비용과 효과로 견준다",
    "실행할 사람과 기한을 정한다"
  ],
  "k.h2.ut.debate/r2-14": [
    "결렬",
    "협상 결렬"
  ],
  "k.h2.ut.debate/r2-15": [
    "정말 식사 여부를 묻는다고 여긴다"
  ],
  "k.h2.ut.debate/r2-16": [
    "\"아직 말씀 안 하신 분의 의견도 들어 볼까요?\"",
    "\"지금까지 나온 방안을 정리해 보겠습니다.\""
  ],
  "k.h2.ut.debate/r2-17": [
    "정중히 끊고 질문에 대한 답만 요청한다"
  ],
  "k.h2.ut.debate/r2-18": [
    [
      "원탁 토의",
      "반 친구들이 둥글게 앉아 축제 계획을 나눈다"
    ],
    [
      "패널 토의",
      "전문가 셋이 무대에서 대화한 뒤 질문을 받는다"
    ],
    [
      "포럼",
      "시민 누구나 손을 들고 의견을 말한다"
    ]
  ],
  "k.h2.ut.debate/r2-19": [
    "\"각자 원하는 걸 함께 넣어 보자.\""
  ],
  "k.h2.ut.debate/r2-20": [
    "한 반의 결과임을 밝히고 범위를 한정한다"
  ],
  "k.h2.ut.debate/r2-21": [
    "원래 성적이 좋은 학생이 앱을 쓴 것 아닙니까?"
  ],
  "k.h2.ut.debate/r2-22": [
    "다른 지역 친구의 낱말 뜻을 물어본다",
    "다른 문화의 인사 방식을 물어보고 따라 해 본다"
  ],
  "k.h2.ut.debate/r2-23": [
    "다른 구매자를 떠올려 차분히 거절한다"
  ],
  "k.h2.ut.debate/r2-24": [
    "\"그 연구는 어느 나라, 몇 개 학교를 대상으로 했습니까?\"",
    "\"등교가 늦어지면 맞벌이 가정의 아침 돌봄은 어떻게 됩니까?\""
  ],
  "k.h2.ut.debate/r2-25": [
    "근거를 들어 말하고 상대를 존중해야 한다"
  ],
  "k.h2.ut.debate/r3-01": [
    "원탁 토의"
  ],
  "k.h2.ut.debate/r3-02": [
    "앞서 나온 쟁점을 정리해 다시 반박한다"
  ],
  "k.h2.ut.debate/r3-03": [
    "상호 이익 찾기"
  ],
  "k.h2.ut.debate/r3-04": [
    "타당성"
  ],
  "k.h2.ut.debate/r3-05": [
    "조사 대상의 대표성"
  ],
  "k.h2.ut.debate/r3-06": [
    "답이 짧게 정해지는 질문"
  ],
  "k.h2.ut.debate/r3-07": [
    "담화",
    "담화 관습"
  ],
  "k.h2.ut.debate/r3-08": [
    "해결 방안 탐색"
  ],
  "k.h2.ut.debate/r3-09": [
    "\"우리 반 반장이 키가 크니, 키 큰 사람이 리더가 된다.\"",
    "\"어제 비가 왔고 오늘 시험을 망쳤으니 비 때문이다.\""
  ],
  "k.h2.ut.debate/r3-10": [
    "그 공동체의 뜻을 알아보고 글로 확인한다"
  ],
  "k.h2.ut.debate/r3-11": [
    "심포지엄"
  ],
  "k.h2.ut.debate/r3-12": [
    "\"그 연구는 학교 몇 곳을 조사했습니까?\"",
    "\"방금 말씀하신 그 학교들은 모두 도시에 있었습니까?\"",
    "\"그렇다면 그 결과를 모든 학교에 적용할 수 있습니까?\""
  ],
  "k.h2.ut.debate/r3-13": [
    "원탁",
    "원탁 토의"
  ],
  "k.h2.ut.debate/r3-14": [
    "합의가 안 되면 빈 교실 사용을 신청한다"
  ],
  "k.h2.ut.debate/r3-15": [
    "실행 계획을 세운다"
  ],
  "k.h2.ut.debate/r3-16": [
    "\"그 통계는 몇 년도 자료입니까?\"",
    "\"인용한 전문가는 어느 기관 소속입니까?\""
  ],
  "k.h2.ut.debate/r3-17": [
    "상호 이익을 찾은 합의"
  ],
  "k.h2.ut.debate/r3-18": [
    [
      "입론",
      "주장과 근거를 분명히 세운다"
    ],
    [
      "반대 신문",
      "질문자가 짧은 질문으로 주도한다"
    ],
    [
      "반박",
      "이미 나온 쟁점만 다룬다"
    ]
  ],
  "k.h2.ut.debate/r3-19": [
    "뒷받침할 자료를 함께 찾자고 한다"
  ],
  "k.h2.ut.debate/r3-20": [
    "비언어 표현의 뜻도 공동체마다 다르다"
  ],
  "k.h2.ut.debate/r3-21": [
    "그 회원들이 청소년 전체를 대표합니까?"
  ],
  "k.h2.ut.debate/r3-22": [
    "시청이 발표한 최근 자전거 사고 통계",
    "자전거 이용자 면담을 정리한 기록"
  ],
  "k.h2.ut.debate/r3-23": [
    "합의 내용을 글로 정리해 함께 확인한다"
  ],
  "k.h2.ut.debate/r3-24": [
    "사회자가 발언 기회를 고르게 나누었다",
    "방안을 비용과 효과로 견주었다",
    "결론에 실행할 사람과 기한을 정했다"
  ],
  "k.h2.ut.debate/r3-25": [
    "허점은 짚었으나 존중하는 태도가 부족했다"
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

const nodeIds = ["k.h2.debate.discuss", "k.h2.debate.cross", "k.h2.debate.negotiate", "k.h2.debate.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.debate");
if (!ut) throw new Error("k.h2.ut.debate 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(화법과 언어) 5단원 토의·토론·협상 (T433) 정답", () => {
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
