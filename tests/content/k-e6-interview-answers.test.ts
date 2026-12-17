import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 국어 8단원 면담으로 궁금한 점 해결하기 (T172) 정답 검증.
 * 고르기·순서·짝·고르기(문장) 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(면담 절차와 예절, 목적에 맞는 질문, 면담 결과 정리와 발표)는
 * 2022 개정 성취기준 6국01-04·6국01-05와 국정 교과서 6-2 2단원 내용으로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.e6.interview.steps/c1": [
    "도서관 사서 선생님"
  ],
  "k.e6.interview.steps/c2": [
    "면담 목적을 정했다",
    "질문을 만들고 역할을 나누었다",
    "사서 선생님께 질문했다",
    "기록한 내용을 정리해 발표했다"
  ],
  "k.e6.interview.steps/c3": [
    "녹음해도 되는지 허락을 받았다"
  ],
  "k.e6.interview.steps/p1": [
    [
      "면담 전",
      "약속을 잡고 질문을 만든다"
    ],
    [
      "면담 중",
      "인사하고 목적을 말씀드린 뒤 질문한다"
    ],
    [
      "면담 뒤",
      "들은 내용을 정리해 발표한다"
    ]
  ],
  "k.e6.interview.steps/p2": [
    "약속 시간보다 조금 일찍 도착했다.",
    "사진을 찍기 전에 허락을 받았다."
  ],
  "k.e6.interview.steps/r1": [
    "면담 날짜와 시간, 장소"
  ],
  "k.e6.interview.steps/r2": [
    "약속 시간보다 조금 일찍 도착했다.",
    "녹음하기 전에 허락을 받았다.",
    "면담을 마친 뒤 감사 인사를 드렸다."
  ],
  "k.e6.interview.steps/r3": [
    "면담 중에 질문하고 기록하는 일을 놓치지 않으려고"
  ],
  "k.e6.interview.steps/a1": [
    "소방관"
  ],
  "k.e6.interview.steps/a2": [
    "\"안녕하세요? 저희는 6학년 3모둠이에요. 소방관이 하시는 일이 궁금해 찾아왔어요.\""
  ],
  "k.e6.interview.steps/a3": [
    "면담 목적 정하기",
    "질문 만들기",
    "약속 잡기"
  ],
  "k.e6.interview.steps/a4": [
    "녹음하지 않고 공책에 꼼꼼히 기록한다"
  ],
  "k.e6.interview.steps/a5": [
    "인사하고 면담 목적을 말씀드린다",
    "준비한 질문을 여쭈고 대답을 기록한다",
    "감사 인사를 드린다"
  ],
  "k.e6.interview.steps/d1": [
    "미리 약속하고 화상 통화로 면담한다"
  ],
  "k.e6.interview.steps/d2": [
    "인사와 소개, 면담 목적, 질문, 감사 인사"
  ],
  "k.e6.interview.steps/g1-1": [
    "면담 목적 정하기",
    "면담 대상 정하고 약속 잡기",
    "질문 만들고 역할 나누기",
    "면담하기",
    "면담 결과 정리하기"
  ],
  "k.e6.interview.steps/g1-2": [
    "책이나 누리집에 없는 생생한 이야기를 들을 수 있다"
  ],
  "k.e6.interview.steps/g1-3": [
    "면담"
  ],
  "k.e6.interview.steps/g2-1": [
    "허락 없이 면담 대상의 사진을 찍었다.",
    "면담이 끝나자 인사 없이 돌아왔다."
  ],
  "k.e6.interview.steps/g2-2": [
    "꼭 여쭐 질문을 골라 중요한 것부터 묻도록 준비한다"
  ],
  "k.e6.interview.steps/g2-3": [
    "면담 대상께 발표에 써도 되는지 미리 여쭙는다"
  ],
  "k.e6.interview.steps/g3-1": [
    "목적에 따라 면담 대상과 질문이 달라지기 때문에"
  ],
  "k.e6.interview.steps/g3-2": [
    "대답이 끝난 뒤 \"방금 하신 말씀을 조금 더 자세히 설명해 주실 수 있을까요?\" 하고 여쭙는다"
  ],
  "k.e6.interview.steps/g3-3": [
    "들은 말을 바꾸지 않고 정확하게 옮긴다"
  ],
  "k.e6.interview.questions/c1": [
    "질문 3"
  ],
  "k.e6.interview.questions/c2": [
    "질문 4"
  ],
  "k.e6.interview.questions/c3": [
    "면담 목적과 관련 있다"
  ],
  "k.e6.interview.questions/p1": [
    [
      "일이 즐거우신가요?",
      "일하시면서 가장 즐거운 때는 언제인가요?"
    ],
    [
      "빵을 많이 만드시나요?",
      "하루에 빵을 얼마나, 어떤 차례로 만드시나요?"
    ],
    [
      "손님이 많나요?",
      "손님이 가장 많이 오는 때는 언제인가요?"
    ]
  ],
  "k.e6.interview.questions/p2": [
    "이 일을 하게 된 까닭은 무엇인가요?",
    "가장 기억에 남는 손님은 어떤 분이었나요?"
  ],
  "k.e6.interview.questions/r1": [
    "빵을 만드실 때 언제 가장 즐거우신가요?"
  ],
  "k.e6.interview.questions/r2": [
    "빵 반죽을 하실 때 가장 어려운 점은 무엇인가요?"
  ],
  "k.e6.interview.questions/r3": [
    "질문 1. 하루에 몇 시에 일을 시작하시나요?",
    "질문 2. 빵을 만드는 일을 하게 된 까닭은 무엇인가요?",
    "질문 4. 빵 만드는 일이 즐거우신가요?",
    "질문 5. 맛있는 빵을 만들려고 특별히 신경 쓰시는 것은 무엇인가요?"
  ],
  "k.e6.interview.questions/a1": [
    "아픈 동물을 치료하실 때 가장 신경 쓰시는 점은 무엇인가요?"
  ],
  "k.e6.interview.questions/a2": [
    "이 박물관은 몇 시에 문을 여나요?"
  ],
  "k.e6.interview.questions/a3": [
    "이 일을 처음 시작하게 된 까닭은 무엇인가요?",
    "하루 동안 어떤 일을 하시는지 자세히 말씀해 주실 수 있나요?",
    "마지막으로 어린이들에게 해 주고 싶은 말씀이 있으신가요?"
  ],
  "k.e6.interview.questions/a4": [
    "어떤 일을 하시는지 여쭈어봐도 될까요?",
    "가장 보람을 느끼신 때는 언제인가요?"
  ],
  "k.e6.interview.questions/a5": [
    "새벽 네 시에 시작하시는 까닭은 무엇인가요?"
  ],
  "k.e6.interview.questions/d1": [
    "어르신께서 어렸을 때 이 동네는 어떤 모습이었나요?"
  ],
  "k.e6.interview.questions/d2": [
    "면담 목적에 따라 알고 싶은 내용이 달라서"
  ],
  "k.e6.interview.questions/g1-1": [
    "그 일을 잘하려면 어떤 능력이 필요한가요?"
  ],
  "k.e6.interview.questions/g1-2": [
    "하루 동안 주로 어떤 일을 하시나요?",
    "어린이 안전을 위해 어떤 일을 하시나요?"
  ],
  "k.e6.interview.questions/g1-3": [
    "녹음"
  ],
  "k.e6.interview.questions/g2-1": [
    "일하실 때 어떤 점이 가장 힘드신가요? 그럴 때는 어떻게 이겨 내시나요?"
  ],
  "k.e6.interview.questions/g2-2": [
    "이 일을 하신 지 얼마나 되셨나요?",
    "이 일을 하시며 가장 어려웠던 일과 그 일을 어떻게 해결하셨는지 말씀해 주실 수 있나요?",
    "이 일을 하시며 우리 사회에 바라는 점은 무엇인가요?"
  ],
  "k.e6.interview.questions/g2-3": [
    "면담 목적과 관계없고 상대가 불편할 수 있어서"
  ],
  "k.e6.interview.questions/g3-1": [
    "저희 같은 어린이가 도울 수 있는 일은 무엇인가요?"
  ],
  "k.e6.interview.questions/g3-2": [
    "사람마다 겪은 일과 생각이 다르기 때문에"
  ],
  "k.e6.interview.questions/g3-3": [
    "대상께서 대답을 미리 생각해 두셔서 알찬 면담이 될 수 있다"
  ],
  "k.e6.interview.questions/g4-1": [
    "불이 났을 때 출동하면 어떤 차례로 일하시나요?",
    "집에서 불이 나지 않게 하려면 어떤 점을 조심해야 하나요?"
  ],
  "k.e6.interview.questions/g4-2": [
    [
      "좋아하시는 가수는 누구인가요?",
      "면담 목적과 관계없다"
    ],
    [
      "도서관 일이 재미있으신가요?",
      "'예/아니요'로 끝난다"
    ],
    [
      "도서관은 몇 시에 문을 닫나요?",
      "누리집이나 안내문에서 쉽게 찾을 수 있다"
    ]
  ],
  "k.e6.interview.questions/g4-3": [
    "어린이 손님이 줄어든 까닭은 무엇이라고 생각하시나요?"
  ],
  "k.e6.interview.report/c1": [
    "우리 동네 시장 떡집에서 하시는 일 알아보기"
  ],
  "k.e6.interview.report/c2": [
    "떡집 주인께서 하신 말을 그대로 옮겨서"
  ],
  "k.e6.interview.report/c3": [
    "면담 대상의 말을 바꾸지 않고 정확하게 옮긴다"
  ],
  "k.e6.interview.report/p1": [
    [
      "면담 날짜와 장소, 떡집",
      "면담 목적·대상·날짜와 장소"
    ],
    [
      "새벽 다섯 시에 쌀을 불리는 일부터 시작하신다",
      "면담 내용"
    ],
    [
      "만드신 분의 수고를 생각하겠다",
      "알게 된 점과 느낀 점"
    ]
  ],
  "k.e6.interview.report/p2": [
    "떡 하나에 이렇게 많은 정성이 들어가는 줄 몰랐다.",
    "앞으로 떡을 먹을 때 만드신 분의 수고를 생각하겠다."
  ],
  "k.e6.interview.report/r1": [
    "명절 앞에는 송편과 가래떡 주문이 많다"
  ],
  "k.e6.interview.report/r2": [
    "손님이 맛있게 먹었다고 말할 때"
  ],
  "k.e6.interview.report/r3": [
    "떡 하나를 만드는 데 이렇게 많은 정성이 들어가는 줄 몰랐다.",
    "앞으로 떡을 먹을 때 만드신 분의 수고를 생각하겠다."
  ],
  "k.e6.interview.report/a1": [
    "떡집 주인께서는 이 일을 하신 지 이십 년이 되었다고 하셨다."
  ],
  "k.e6.interview.report/a2": [
    "면담 목적과 대상을 소개한다",
    "알게 된 내용을 중요한 것부터 전한다",
    "느낀 점을 말한다",
    "듣는 사람의 질문을 받는다"
  ],
  "k.e6.interview.report/a3": [
    "면담 대상께 허락을 받고 찍은 떡 만드는 모습"
  ],
  "k.e6.interview.report/a4": [
    "면담 목적",
    "면담 대상과 날짜·장소",
    "면담 내용"
  ],
  "k.e6.interview.report/a5": [
    "중요한 내용을 골라 간추리되 뜻은 바꾸지 않는다"
  ],
  "k.e6.interview.report/d1": [
    "면담 대상의 말을 큰따옴표로 정확하게 옮긴다"
  ],
  "k.e6.interview.report/d2": [
    "면담 대상께 영상에 나와도 되는지 허락을 받는다"
  ],
  "k.e6.interview.report/g1-1": [
    [
      "떡집 주인께서는 명절 앞에 가장 바쁘다고 하셨다.",
      "들은 내용을 간추린 것"
    ],
    [
      "\"손님이 맛있게 먹었다고 말할 때 가장 보람을 느껴요.\"",
      "면담 대상의 말을 그대로 옮긴 것"
    ],
    [
      "떡을 만드는 일이 정말 힘들 것 같다.",
      "내 생각"
    ]
  ],
  "k.e6.interview.report/g1-2": [
    "목적·대상·날짜와 장소 → 면담 내용 → 알게 된 점과 느낀 점"
  ],
  "k.e6.interview.report/g1-3": [
    "큰따옴표"
  ],
  "k.e6.interview.report/g2-1": [
    "떡집 주인께서는 아이들이 떡을 잘 안 먹는 것 같아 아쉽다고 하셨다."
  ],
  "k.e6.interview.report/g2-2": [
    "허락받지 않은 면담 대상의 얼굴 사진을 화면에 띄웠다.",
    "면담 대상의 말을 재미있게 바꾸어 전했다."
  ],
  "k.e6.interview.report/g2-3": [
    "떡 종류별로 만드는 시간을 견주어 보여 줄 때"
  ],
  "k.e6.interview.report/g3-1": [
    "면담 내용은 들은 것이고, 알게 된 점은 그것을 바탕으로 내가 깨달은 것이다"
  ],
  "k.e6.interview.report/g3-2": [
    "질문과 중요하게 본 내용이 달라서 그럴 수 있으니, 두 보고서를 견주어 본다"
  ],
  "k.e6.interview.report/g3-3": [
    "\"그 내용은 여쭈어보지 못했어요. 다음에 알아볼게요.\""
  ],
  "k.e6.interview.theme/c1": [
    "발명품을 구상하려고 불편한 점을 모으려고"
  ],
  "k.e6.interview.theme/c2": [
    "턱"
  ],
  "k.e6.interview.theme/p1": [
    "발명품으로 많은 사람의 불편과 꼭 필요한 사람의 불편 가운데 무엇부터 해결해야 하는가"
  ],
  "k.e6.interview.theme/p2": [
    [
      "민재",
      "많은 사람이 겪는 불편부터 해결해야 한다"
    ],
    [
      "소율",
      "꼭 필요한 사람의 불편부터 해결해야 한다"
    ]
  ],
  "k.e6.interview.theme/r1": [
    "문 앞 턱 때문에 가게에 못 들어가는 것은 조금 더운 것보다 훨씬 큰 어려움이다.",
    "턱을 낮추면 유모차를 미는 사람에게도 도움이 된다."
  ],
  "k.e6.interview.theme/r2": [
    "정류장 그늘막은 버스를 기다리는 모든 사람에게 도움이 된다"
  ],
  "k.e6.ut.interview/r1-01": [
    "면담 목적 정하기"
  ],
  "k.e6.ut.interview/r1-02": [
    "약속 잡기"
  ],
  "k.e6.ut.interview/r1-03": [
    "사진을 찍어도 되는지 허락을 받는다"
  ],
  "k.e6.ut.interview/r1-04": [
    "이 일이 좋으신가요?"
  ],
  "k.e6.ut.interview/r1-05": [
    "동물을 돌보실 때 가장 신경 쓰시는 점은 무엇인가요?"
  ],
  "k.e6.ut.interview/r1-06": [
    "어떻게"
  ],
  "k.e6.ut.interview/r1-07": [
    "큰따옴표"
  ],
  "k.e6.ut.interview/r1-08": [
    "면담 대상의 집 주소"
  ],
  "k.e6.ut.interview/r1-09": [
    "목적 정하기",
    "대상 정하고 약속 잡기",
    "면담하기",
    "결과 정리해 발표하기"
  ],
  "k.e6.ut.interview/r1-10": [
    "\"녹음해도 괜찮으실까요?\"",
    "\"말씀 잘 들었습니다. 감사합니다.\""
  ],
  "k.e6.ut.interview/r1-11": [
    [
      "질문하기",
      "준비한 질문을 여쭌다"
    ],
    [
      "기록하기",
      "중요한 대답을 공책에 적는다"
    ],
    [
      "녹음하기",
      "허락을 받은 뒤 대답을 녹음한다"
    ]
  ],
  "k.e6.ut.interview/r1-12": [
    "어린이를 위한 행사로는 어떤 것들이 있나요?"
  ],
  "k.e6.ut.interview/r1-13": [
    "이 일의 좋은 점은 무엇인가요?",
    "어려운 일이 생기면 어떻게 해결하시나요?"
  ],
  "k.e6.ut.interview/r1-14": [
    "주인께서는 새벽에 일을 시작하신다고 하셨다. 나는 그 부지런함이 놀라웠다."
  ],
  "k.e6.ut.interview/r1-15": [
    "보고서"
  ],
  "k.e6.ut.interview/r1-16": [
    "면담 대상: 소방서 앞 편의점 주인",
    "질문 1: 좋아하시는 연예인은 누구인가요?"
  ],
  "k.e6.ut.interview/r1-17": [
    "사진 대신 들은 내용을 그림이나 표로 정리한다"
  ],
  "k.e6.ut.interview/r1-18": [
    "면담 목적·대상·날짜와 장소",
    "면담 내용",
    "알게 된 점과 느낀 점"
  ],
  "k.e6.ut.interview/r1-19": [
    "이 일을 하시며 가장 보람을 느끼신 때는 언제인가요?"
  ],
  "k.e6.ut.interview/r1-20": [
    "요즘은 손님이 예전보다 조금 줄었다고 하셨다."
  ],
  "k.e6.ut.interview/r1-21": [
    "무엇이 궁금한지에 따라 누구에게 물을지가 정해지기 때문에"
  ],
  "k.e6.ut.interview/r1-22": [
    "일이 힘드세요? → 어떤 때 가장 힘드신가요?",
    "보람 있으세요? → 언제 가장 보람을 느끼시나요?"
  ],
  "k.e6.ut.interview/r1-23": [
    "\"대답하기 어려우시면 괜찮습니다.\" 하고 다음 질문으로 넘어간다"
  ],
  "k.e6.ut.interview/r1-24": [
    "하루 동안 어떤 차례로 일하시나요?",
    "어린이들이 쓰레기를 버릴 때 어떤 점을 지켜 주면 도움이 될까요?"
  ],
  "k.e6.ut.interview/r1-25": [
    "궁금한 점을 정하고 면담 대상을 고른다",
    "약속을 잡고 질문지를 만든다",
    "면담하며 대답을 기록한다",
    "기록을 정리해 보고서를 쓴다",
    "알게 된 내용을 발표한다"
  ],
  "k.e6.ut.interview/r2-01": [
    "\"귀한 시간을 내 주셔서 감사합니다.\""
  ],
  "k.e6.ut.interview/r2-02": [
    "약속 시간보다 조금 일찍"
  ],
  "k.e6.ut.interview/r2-03": [
    "대답의 중요한 내용을 공책에 적는다"
  ],
  "k.e6.ut.interview/r2-04": [
    "이 수영장은 몇 시에 문을 여나요?"
  ],
  "k.e6.ut.interview/r2-05": [
    "이 일을 하신 지 얼마나 되셨나요?"
  ],
  "k.e6.ut.interview/r2-06": [
    "쉬운 질문 → 깊은 질문 → 마무리 질문"
  ],
  "k.e6.ut.interview/r2-07": [
    "이 일은 정말 힘들 것 같다."
  ],
  "k.e6.ut.interview/r2-08": [
    "면담 목적과 대상을 소개한다"
  ],
  "k.e6.ut.interview/r2-09": [
    "약속 시간보다 조금 일찍 도착한다",
    "인사하고 면담 목적을 말씀드린다",
    "준비한 질문을 여쭌다",
    "감사 인사를 드리고 돌아온다"
  ],
  "k.e6.ut.interview/r2-10": [
    "약속 시간에 늦어 놓고 사과하지 않았다.",
    "허락 없이 녹음을 시작했다."
  ],
  "k.e6.ut.interview/r2-11": [
    [
      "면담 목적과 관계없다",
      "좋아하시는 노래는 무엇인가요?"
    ],
    [
      "'예/아니요'로 끝난다",
      "일이 바쁘신가요?"
    ],
    [
      "안내문에서 쉽게 찾을 수 있다",
      "우체국은 몇 시에 문을 닫나요?"
    ]
  ],
  "k.e6.ut.interview/r2-12": [
    "꼭 여쭐 질문을 골라 중요한 것부터 묻는다"
  ],
  "k.e6.ut.interview/r2-13": [
    "주인께서는 계절마다 파는 과일이 다르다고 하셨다.",
    "주인께서는 새벽 시장에서 과일을 사 오신다고 하셨다."
  ],
  "k.e6.ut.interview/r2-14": [
    "중요한 내용을 골라 간추리되 뜻은 바꾸지 않는다"
  ],
  "k.e6.ut.interview/r2-15": [
    "녹음하기"
  ],
  "k.e6.ut.interview/r2-16": [
    "\"안녕하세요? 저희는 6학년 2모둠이에요. 약국에서 하시는 일이 궁금해서 왔어요.\"",
    "\"방금 말씀하신 복약 지도가 무엇인지 조금 더 설명해 주실 수 있을까요?\""
  ],
  "k.e6.ut.interview/r2-17": [
    "승객의 안전을 위해 운전하실 때 어떤 점을 지키시나요?"
  ],
  "k.e6.ut.interview/r2-18": [
    [
      "\"아이들이 인사해 줄 때 힘이 나요.\"",
      "면담 대상의 말을 그대로 옮긴 것"
    ],
    [
      "기사님께서는 아이들이 인사해 줄 때 힘이 난다고 하셨다.",
      "들은 내용을 간추린 것"
    ],
    [
      "나도 내일부터 기사님께 인사를 해야겠다.",
      "내 생각과 다짐"
    ]
  ],
  "k.e6.ut.interview/r2-19": [
    "질문과 중요하게 고른 내용이 달라서 그럴 수 있다"
  ],
  "k.e6.ut.interview/r2-20": [
    "저희 모둠은 우리 동네 약사님께 약국에서 하시는 일을 여쭈어보았습니다.",
    "약사님께서는 약을 지을 때 처방전을 꼼꼼히 확인하신다고 하셨습니다.",
    "작은 약 한 봉지에도 많은 정성이 들어간다는 것을 느꼈습니다.",
    "궁금한 점이 있으면 질문해 주세요."
  ],
  "k.e6.ut.interview/r2-21": [
    "목적이 '직업 알아보기'면 하시는 일을, '동네 옛 모습 알아보기'면 예전 동네 모습을 여쭌다"
  ],
  "k.e6.ut.interview/r2-22": [
    "면담한 분의 전화번호를 화면에 보여 주었다.",
    "듣지 못한 내용을 지어내 덧붙였다."
  ],
  "k.e6.ut.interview/r2-23": [
    "대답을 미리 생각해 두셔서 알찬 면담이 된다"
  ],
  "k.e6.ut.interview/r2-24": [
    "녹음을 멈추고, 보고서에도 그분이 원하지 않으시면 쓰지 않는다"
  ],
  "k.e6.ut.interview/r2-25": [
    [
      "대답 도중에 끼어들었다",
      "말씀이 끝날 때까지 기다렸다가 묻는다"
    ],
    [
      "허락 없이 사진을 찍었다",
      "사진을 지우고 다음부터는 먼저 허락을 받는다"
    ],
    [
      "목적과 관계없는 질문을 했다",
      "질문 옆에 목적을 적어 두고 관계있는지 미리 살핀다"
    ]
  ],
  "k.e6.ut.interview/r3-01": [
    "영양 선생님"
  ],
  "k.e6.ut.interview/r3-02": [
    "면담을 마친 뒤"
  ],
  "k.e6.ut.interview/r3-03": [
    "끝까지 귀 기울여 듣는다"
  ],
  "k.e6.ut.interview/r3-04": [
    "이 동네에서 가장 좋아하시는 곳은 어디이고, 그 까닭은 무엇인가요?"
  ],
  "k.e6.ut.interview/r3-05": [
    "집 주소가 어떻게 되시나요?"
  ],
  "k.e6.ut.interview/r3-06": [
    "주말에 가장 바쁜 까닭은 무엇인가요?"
  ],
  "k.e6.ut.interview/r3-07": [
    "오 년 동안 이 일을 하셨다고 하셨다."
  ],
  "k.e6.ut.interview/r3-08": [
    "허락을 받고 녹음한 대답의 일부"
  ],
  "k.e6.ut.interview/r3-09": [
    "이 일을 하신 지 얼마나 되셨나요?",
    "일하시며 가장 어려웠던 순간은 언제였고, 어떻게 이겨 내셨나요?",
    "끝으로 저희 같은 어린이에게 해 주고 싶은 말씀이 있으신가요?"
  ],
  "k.e6.ut.interview/r3-10": [
    "질문지 만들기",
    "역할 나누기",
    "약속 잡기"
  ],
  "k.e6.ut.interview/r3-11": [
    [
      "면담 날짜: 10월 둘째 주 금요일",
      "면담 목적·대상·날짜와 장소"
    ],
    [
      "주인께서는 꽃은 아침에 들여온다고 하셨다.",
      "면담 내용"
    ],
    [
      "꽃 한 송이에도 많은 손길이 닿는다는 것을 알게 되었다.",
      "알게 된 점과 느낀 점"
    ]
  ],
  "k.e6.ut.interview/r3-12": [
    "\"그 내용은 여쭈어보지 못했어요. 더 알아볼게요.\""
  ],
  "k.e6.ut.interview/r3-13": [
    "어떤 계기로 이 일을 시작하셨나요?",
    "가장 기억에 남는 일은 무엇인가요?"
  ],
  "k.e6.ut.interview/r3-14": [
    "요일마다 하시는 일을 나누어 보여 줄 때"
  ],
  "k.e6.ut.interview/r3-15": [
    "면담"
  ],
  "k.e6.ut.interview/r3-16": [
    "질문 2. 미용실은 몇 시에 문을 여나요?",
    "질문 4. 이 일이 좋으신가요?"
  ],
  "k.e6.ut.interview/r3-17": [
    "머리를 자르는 일에도 손님의 얼굴형과 생활을 생각해야 한다는 것을 알게 되었다."
  ],
  "k.e6.ut.interview/r3-18": [
    "인사와 자기소개, 면담 목적"
  ],
  "k.e6.ut.interview/r3-19": [
    "먼저 기록과 녹음을 다시 보며 중요한 내용을 고른다",
    "그다음으로 고른 내용을 면담 내용으로 간추려 쓴다",
    "마지막으로 알게 된 점과 느낀 점을 쓴다"
  ],
  "k.e6.ut.interview/r3-20": [
    "면담한 분께 신문에 실어도 되는지 여쭙는다"
  ],
  "k.e6.ut.interview/r3-21": [
    "면담 대상의 말과 내 깨달음을 읽는 사람이 구별할 수 있게 하려고"
  ],
  "k.e6.ut.interview/r3-22": [
    "목적과 관계없고 상대가 불편할 수 있어서"
  ],
  "k.e6.ut.interview/r3-23": [
    "녹음을 다시 들어 정확한 내용을 확인한 뒤 쓴다"
  ],
  "k.e6.ut.interview/r3-24": [
    "주인께서는 꽃집 일이 세상에서 가장 쉬운 일이라고 하셨을 것이다.",
    "주인의 집 주소: (주소를 적은 칸)"
  ],
  "k.e6.ut.interview/r3-25": [
    "완성한 보고서를 보여 드리며 감사의 마음을 전한다"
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

const nodeIds = ["k.e6.interview.steps", "k.e6.interview.questions", "k.e6.interview.report", "k.e6.interview.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.e6.ut.interview");
if (!ut) throw new Error("k.e6.ut.interview 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초6 국어 면담으로 궁금한 점 해결하기 정답 (T172)", () => {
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
