import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중1 국어 5단원 면담과 공감하는 대화 (T177) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(공감하며 듣기, 면담 절차와 질문 점검, 나-전달법과 갈등 조정)는 2022 개정 성취기준 9국01-04·9국01-05·9국01-09·9국01-10으로 검토했다. 지문은 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.m1.interview.empathy/c1": [
    "밤새 걱정했다니 많이 마음 졸였겠다."
  ],
  "k.m1.interview.empathy/c2": [
    "소극적 들어 주기"
  ],
  "k.m1.interview.empathy/c3": [
    "공감"
  ],
  "k.m1.interview.empathy/p1": [
    "끝까지 듣기",
    "들은 사실 정리하기",
    "감정 짚어 주기",
    "함께 해결책 찾기"
  ],
  "k.m1.interview.empathy/p2": [
    [
      "그러니까 진작 공부했어야지.",
      "충고하기"
    ],
    [
      "그건 네가 잘못한 거야.",
      "판단하기"
    ],
    [
      "그런데 너 점심 뭐 먹었어?",
      "화제 돌리기"
    ]
  ],
  "k.m1.interview.empathy/r1": [
    "하율: 결승선 앞에서 넘어져서 많이 창피하고 아쉬웠겠다."
  ],
  "k.m1.interview.empathy/r2": [
    "소극적 들어 주기"
  ],
  "k.m1.interview.empathy/r3": [
    "마음을 알아주기 전에 한 충고"
  ],
  "k.m1.interview.empathy/a1": [
    "나랑 놀고 싶었는데 혼자 있어서 서운했구나."
  ],
  "k.m1.interview.empathy/a2": [
    "그 정도는 별일 아니야.",
    "나도 그런 적 있는데 나는 금방 잊었어."
  ],
  "k.m1.interview.empathy/a3": [
    [
      "내 그림이 대회에서 상을 받았어!",
      "정말 기쁘겠다! 축하해."
    ],
    [
      "시험을 망쳐서 엄마께 말씀드리기 무서워.",
      "말씀드릴 생각을 하니 걱정되는구나."
    ],
    [
      "짝이 내 말을 무시했어.",
      "무시당한 것 같아 속상했겠다."
    ]
  ],
  "k.m1.interview.empathy/a4": [
    "적극적",
    "적극적 들어 주기",
    "적극적들어주기"
  ],
  "k.m1.interview.empathy/a5": [
    "눈을 맞추고 몸을 상대 쪽으로 향한다"
  ],
  "k.m1.interview.empathy/d1": [
    "숙제가 많아서 힘들구나. 그래도 선생님이 미운 건 아닌 것 같아."
  ],
  "k.m1.interview.empathy/d2": [
    "상대의 감정을 이해하는 것이지, 모든 의견에 동의하는 것은 아니다"
  ],
  "k.m1.interview.empathy/g1-1": [
    "친구랑 다투고 나서 하루 종일 마음이 무거웠구나.",
    "발표 순서를 바꾸고 싶을 만큼 떨렸다는 거지?"
  ],
  "k.m1.interview.empathy/g1-2": [
    "상대의 감정을 작게 만들고 이야기의 중심을 나로 옮기기 때문에"
  ],
  "k.m1.interview.empathy/g1-3": [
    "맞장구"
  ],
  "k.m1.interview.empathy/g2-1": [
    "전학 간다니 마음이 복잡하겠다. 이야기해 줄래?"
  ],
  "k.m1.interview.empathy/g2-2": [
    "응, 그랬구나.",
    "준비한 말이 생각 안 나서 당황스러웠겠다.",
    "다음에 같이 연습해 볼래?"
  ],
  "k.m1.interview.empathy/g2-3": [
    [
      "기다리던 편지가 안 와서 애가 탔구나.",
      "초조함"
    ],
    [
      "약속을 어겨서 서운했겠다.",
      "서운함"
    ],
    [
      "처음 무대에 서서 가슴이 쿵쾅거렸겠다.",
      "긴장"
    ]
  ],
  "k.m1.interview.empathy/g3-1": [
    "바로 답하며 마음을 묻고, 걱정되면 믿을 만한 어른에게 함께 알린다"
  ],
  "k.m1.interview.empathy/g3-2": [
    "네 마음은 알겠어. 그래도 나는 그 친구가 일부러 그런 건 아니라고 봐.",
    "속상했겠다. 다만 나는 먼저 물어보는 게 좋을 것 같아."
  ],
  "k.m1.interview.empathy/g3-3": [
    "재진술"
  ],
  "k.m1.interview.plan/c1": [
    "면담 대상에게 먼저 허락을 받는다"
  ],
  "k.m1.interview.plan/c2": [
    "면담 목적 정하기"
  ],
  "k.m1.interview.plan/c3": [
    "면담",
    "인터뷰"
  ],
  "k.m1.interview.plan/p1": [
    [
      "소방서는 언제 처음 생겼나요?",
      "검색으로 알 수 있음"
    ],
    [
      "월급은 얼마나 받으세요?",
      "사적인 내용"
    ],
    [
      "이 일이 힘드세요?",
      "닫힌 질문"
    ]
  ],
  "k.m1.interview.plan/p2": [
    "불을 끌 때 가장 어려운 점은 무엇인가요?",
    "출동하기 전에 어떤 준비를 하시나요?"
  ],
  "k.m1.interview.plan/r1": [
    "학생: 자료를 찾아 드린 일 가운데 가장 기억에 남는 일은 무엇인가요?"
  ],
  "k.m1.interview.plan/r2": [
    "녹음하기 전에 허락을 구했다"
  ],
  "k.m1.interview.plan/r3": [
    "자기소개를 하고 면담 목적을 밝혔다"
  ],
  "k.m1.interview.plan/a1": [
    "면담 목적 정하기",
    "약속 잡기",
    "질문하기",
    "면담 내용 정리하기"
  ],
  "k.m1.interview.plan/a2": [
    "새벽에 빵집에 오시면 가장 먼저 무엇을 하시나요?"
  ],
  "k.m1.interview.plan/a3": [
    [
      "이 일이 재미있나요?",
      "이 일의 어떤 점이 재미있나요?"
    ],
    [
      "어려운 점이 있나요?",
      "가장 어려웠던 순간은 언제였나요?"
    ],
    [
      "보람을 느끼시나요?",
      "언제 보람을 느끼시나요?"
    ]
  ],
  "k.m1.interview.plan/a4": [
    "열린 질문",
    "열린질문",
    "열린"
  ],
  "k.m1.interview.plan/a5": [
    "존중하고 다음 질문으로 넘어간다"
  ],
  "k.m1.interview.plan/d1": [
    "대상의 말을 바꾸거나 부풀리지 않는다"
  ],
  "k.m1.interview.plan/d2": [
    "감사 인사나 편지를 전한다"
  ],
  "k.m1.interview.plan/g1-1": [
    "좋아하는 음식은 무엇인가요?",
    "사시는 동네가 어디인가요?"
  ],
  "k.m1.interview.plan/g1-2": [
    "손님이 없던 때를 어떻게 견디셨나요?"
  ],
  "k.m1.interview.plan/g1-3": [
    "닫힌 질문",
    "닫힌질문",
    "닫힌"
  ],
  "k.m1.interview.plan/g2-1": [
    "미리 찾기: 수의학과가 있는 대학 / 면담: 학생 때 해 두면 좋은 경험"
  ],
  "k.m1.interview.plan/g2-2": [
    "안녕하세요, 저는 중학교 1학년 김하늘입니다.",
    "녹음해도 괜찮을까요?",
    "이 일을 시작하신 계기는 무엇인가요?",
    "오늘 말씀 정말 감사합니다."
  ],
  "k.m1.interview.plan/g2-3": [
    [
      "준비",
      "질문을 만들고 점검한다"
    ],
    [
      "면담",
      "허락을 구하고 질문한다"
    ],
    [
      "정리",
      "들은 내용을 보고서로 쓴다"
    ]
  ],
  "k.m1.interview.plan/g3-1": [
    "\"하루에 열두 시간 일한다\"고 말씀하셨다."
  ],
  "k.m1.interview.plan/g3-2": [
    "대답 도중에 다음 질문을 꺼냈다.",
    "허락 없이 사진을 찍어 누리 소통망에 올렸다."
  ],
  "k.m1.interview.plan/g3-3": [
    "추가 질문",
    "추가질문",
    "추가",
    "꼬리 질문",
    "꼬리질문"
  ],
  "k.m1.interview.respect/c1": [
    "네가 내 필통을 말없이 가져가서 당황했어. 다음엔 말해 줄래?"
  ],
  "k.m1.interview.respect/c2": [
    "상황 → 감정 → 바람"
  ],
  "k.m1.interview.respect/c3": [
    "언어폭력",
    "언어 폭력",
    "언어"
  ],
  "k.m1.interview.respect/p1": [
    "문제 확인하기",
    "서로의 입장과 까닭 듣기",
    "해결 방안 함께 찾기",
    "합의하고 지키기"
  ],
  "k.m1.interview.respect/p2": [
    [
      "상황",
      "발표 연습 중에 네가 휴대 전화를 봐서"
    ],
    [
      "감정",
      "힘이 빠졌어"
    ],
    [
      "바람",
      "연습 때는 집중해 줄래?"
    ]
  ],
  "k.m1.interview.respect/r1": [
    "도윤: 자료 조사를 혼자 다 하느라 이틀 밤을 새웠어. 그래서 너무 지쳤어. 나눠서 했으면 좋겠어."
  ],
  "k.m1.interview.respect/r2": [
    "서로의 입장과 까닭 듣기"
  ],
  "k.m1.interview.respect/r3": [
    "서로의 생각을 듣고 일을 다시 나누기로 해서"
  ],
  "k.m1.interview.respect/a1": [
    "내가 말할 때 휴대 전화를 보면 서운해. 잠깐 나를 봐 줄래?"
  ],
  "k.m1.interview.respect/a2": [
    "친구 외모를 놀리는 별명 부르기",
    "단체 대화방에서 한 친구만 빼고 대화하기",
    "친구 사진에 비웃는 댓글 달기"
  ],
  "k.m1.interview.respect/a3": [
    [
      "네가 약속을 잊어서 혼자 기다리며 속상했어.",
      "나-전달법"
    ],
    [
      "너 때문에 다 망쳤어.",
      "너-전달법"
    ],
    [
      "우리 둘 다 좋은 방법을 같이 찾아보자.",
      "해결 방안 찾기"
    ]
  ],
  "k.m1.interview.respect/a4": [
    "나-전달법",
    "나전달법",
    "나 전달법",
    "나"
  ],
  "k.m1.interview.respect/a5": [
    "둘 다 받아들일 수 있는 방안 찾기"
  ],
  "k.m1.interview.respect/d1": [
    "이 말을 얼굴을 보고도 할 수 있을까?"
  ],
  "k.m1.interview.respect/d2": [
    "놀림을 멈추자고 말하고, 계속되면 믿을 만한 어른에게 알린다"
  ],
  "k.m1.interview.respect/g1-1": [
    "네가 내 그림에 낙서해서 속상했어. 다음엔 먼저 물어봐 줄래?",
    "회의 시간에 말이 끊겨서 답답했어. 끝까지 들어 줬으면 좋겠어."
  ],
  "k.m1.interview.respect/g1-2": [
    "행동이 아니라 상대의 성격 전체를 탓해서 방어하게 만들기 때문에"
  ],
  "k.m1.interview.respect/g1-3": [
    "너-전달법",
    "너전달법",
    "너 전달법",
    "너"
  ],
  "k.m1.interview.respect/g2-1": [
    "도윤의 마음을 먼저 알아주어 서로 이야기를 들을 수 있게 되어서"
  ],
  "k.m1.interview.respect/g2-2": [
    "말없이 내 체육복을 가져가서",
    "체육 시간에 입을 게 없어 당황했어",
    "다음엔 빌려 가기 전에 말해 줄래?"
  ],
  "k.m1.interview.respect/g2-3": [
    [
      "문제 확인",
      "지금 우리가 부딪친 건 쉬는 시간 공 사용 문제야."
    ],
    [
      "입장 듣기",
      "너는 왜 공을 먼저 쓰고 싶었는지 말해 줄래?"
    ],
    [
      "방안 찾기",
      "요일을 나눠 쓰면 어떨까?"
    ],
    [
      "합의",
      "그럼 월수금은 우리, 화목은 너희가 쓰자."
    ]
  ],
  "k.m1.interview.respect/g3-1": [
    "어느 한쪽 편을 들지 않고 두 사람의 말을 똑같이 듣는다"
  ],
  "k.m1.interview.respect/g3-2": [
    "그 생각도 좋은데, 나는 비용이 걱정돼.",
    "네 말에도 일리가 있어. 다만 시간이 부족할 것 같아."
  ],
  "k.m1.interview.respect/g3-3": [
    "합의"
  ],
  "k.m1.interview.respect/g4-1": [
    "면담에서 녹음하려면 먼저 허락을 받아야 한다."
  ],
  "k.m1.interview.respect/g4-2": [
    "언니: 그 옷이 그렇게 입고 싶었구나.",
    "언니: 그래도 말없이 가져가면 찾을 때 당황스러워. 다음엔 먼저 물어봐 줄래?"
  ],
  "k.m1.interview.respect/g4-3": [
    [
      "발표를 앞두고 많이 떨렸겠다.",
      "공감하며 듣기"
    ],
    [
      "그 일을 하시며 가장 보람찼던 순간은 언제였나요?",
      "열린 질문"
    ],
    [
      "네가 늦어서 영화 앞부분을 놓쳐 아쉬웠어.",
      "나-전달법"
    ],
    [
      "응, 그랬구나.",
      "맞장구"
    ]
  ],
  "k.m1.interview.theme/c1": [
    "미래를 묻는 질문"
  ],
  "k.m1.interview.theme/c2": [
    "드론 조종사",
    "반려동물 행동 상담사",
    "드론조종사",
    "반려동물행동상담사"
  ],
  "k.m1.interview.theme/p1": [
    "인터뷰에서 가장 먼저 물어야 할 질문은 무엇일까?"
  ],
  "k.m1.interview.theme/p2": [
    [
      "서아",
      "직업을 갖는 방법"
    ],
    [
      "건우",
      "일하며 겪은 경험"
    ]
  ],
  "k.m1.interview.theme/r1": [
    "책이나 인터넷에는 직업의 뜻, 하는 일, 되는 방법 같은 정보가 정리되어 있지만, 일하는 사람이 겪은 보람과 어려움, 하루의 모습은 직접 들어야 알 수 있다."
  ],
  "k.m1.interview.theme/r2": [
    "되는 방법은 미리 찾아보고, 인터뷰에서는 '학생 때 해 두면 좋은 경험'처럼 그 사람만 답할 수 있게 바꿔 묻는다"
  ],
  "k.m1.ut.interview/r1-01": [
    "소극적 들어 주기"
  ],
  "k.m1.ut.interview/r1-02": [
    "적극적 들어 주기"
  ],
  "k.m1.ut.interview/r1-03": [
    "찍기 전에 대상에게 허락을 구한다"
  ],
  "k.m1.ut.interview/r1-04": [
    "닫힌 질문"
  ],
  "k.m1.ut.interview/r1-05": [
    "상황, 감정, 바람"
  ],
  "k.m1.ut.interview/r1-06": [
    "'그건 네가 잘못했네.'라고 바로 판단하기"
  ],
  "k.m1.ut.interview/r1-07": [
    "추가 질문",
    "추가질문",
    "추가"
  ],
  "k.m1.ut.interview/r1-08": [
    "언어폭력(따돌림)"
  ],
  "k.m1.ut.interview/r1-09": [
    "약속 장소를 말없이 바꿔서",
    "한참을 헤매느라 지쳤어",
    "다음엔 미리 알려 줄래?"
  ],
  "k.m1.ut.interview/r1-10": [
    "동물을 치료하면서 가장 기억에 남는 일은 무엇인가요?",
    "아픈 동물의 상태는 어떻게 알아내시나요?"
  ],
  "k.m1.ut.interview/r1-11": [
    [
      "내 동생은 더 잘하던데.",
      "비교하기"
    ],
    [
      "그래서 많이 서운했구나.",
      "감정 짚기"
    ],
    [
      "응, 응.",
      "맞장구"
    ]
  ],
  "k.m1.ut.interview/r1-12": [
    "내가 문제를 풀 때 큰 소리가 나면 집중이 안 돼. 조금만 작게 말해 줄래?"
  ],
  "k.m1.ut.interview/r1-13": [
    "해결 방안 함께 찾기"
  ],
  "k.m1.ut.interview/r1-14": [
    "재진술"
  ],
  "k.m1.ut.interview/r1-15": [
    "괜찮습니다. 다음 질문으로 넘어가겠습니다."
  ],
  "k.m1.ut.interview/r1-16": [
    "많이 아쉬웠겠다. 그래도 연설은 정말 또렷했어."
  ],
  "k.m1.ut.interview/r1-17": [
    "학생: 혹시 집 주소가 어떻게 되세요?"
  ],
  "k.m1.ut.interview/r1-18": [
    "청소 당번 순서 때문에 다툰 거지?",
    "둘 다 무엇이 불편했는지 말해 볼래?",
    "요일별로 당번표를 만들면 어떨까?",
    "그럼 앞으로 그렇게 하기로 하자."
  ],
  "k.m1.ut.interview/r1-19": [
    [
      "요리가 즐거우세요?",
      "요리의 어떤 점이 즐거우신가요?"
    ],
    [
      "손님이 많나요?",
      "손님이 몰릴 때는 어떻게 일하시나요?"
    ],
    [
      "요리사가 되길 잘하셨나요?",
      "요리사가 되어 가장 뿌듯했던 순간은 언제였나요?"
    ]
  ],
  "k.m1.ut.interview/r1-20": [
    "장난이라도 상대에게 상처를 주는 언어폭력이다"
  ],
  "k.m1.ut.interview/r1-21": [
    "상대 마음은 알아주면서도 내 의견을 지키는 말이다"
  ],
  "k.m1.ut.interview/r1-22": [
    "기상청은 언제 생겼나요?",
    "태풍 이름은 누가 정하나요?"
  ],
  "k.m1.ut.interview/r1-23": [
    "합의"
  ],
  "k.m1.ut.interview/r1-24": [
    "면담 내용을 옮길 때는 대상의 말을 바꾸거나 부풀리지 않는다."
  ],
  "k.m1.ut.interview/r1-25": [
    [
      "우리 둘 다 좋은 방법을 같이 찾아볼까?",
      "갈등 조정"
    ],
    [
      "네가 내 일기장을 읽어서 부끄러웠어.",
      "나-전달법"
    ],
    [
      "오늘 어떤 일이 가장 기억에 남았어?",
      "열린 질문"
    ],
    [
      "너 때문에 다 틀렸잖아.",
      "너-전달법"
    ]
  ],
  "k.m1.ut.interview/r2-01": [
    "그 일을 시작하게 된 계기는 무엇인가요?"
  ],
  "k.m1.ut.interview/r2-02": [
    "감사 편지 보내기"
  ],
  "k.m1.ut.interview/r2-03": [
    "너-전달법"
  ],
  "k.m1.ut.interview/r2-04": [
    "말을 끊지 않고 끝까지 듣기"
  ],
  "k.m1.ut.interview/r2-05": [
    "문제 확인"
  ],
  "k.m1.ut.interview/r2-06": [
    "공감하며 듣기",
    "공감하며듣기",
    "공감"
  ],
  "k.m1.ut.interview/r2-07": [
    "면담 목적"
  ],
  "k.m1.ut.interview/r2-08": [
    "언어폭력"
  ],
  "k.m1.ut.interview/r2-09": [
    [
      "문제 확인",
      "무엇 때문에 부딪쳤는지 밝히기"
    ],
    [
      "입장 듣기",
      "두 사람이 각자 까닭 말하기"
    ],
    [
      "합의",
      "정한 방안을 지키기로 약속하기"
    ]
  ],
  "k.m1.ut.interview/r2-10": [
    "그러니까 동아리 발표 준비가 밀려서 걱정된다는 거지?",
    "마감이 코앞이라 마음이 급하겠다."
  ],
  "k.m1.ut.interview/r2-11": [
    "관람객이 어려워하는 전시는 어떻게 설명하시나요?"
  ],
  "k.m1.ut.interview/r2-12": [
    "대상 정하기",
    "질문 만들기",
    "인사하고 목적 밝히기",
    "감사 인사 전하기"
  ],
  "k.m1.ut.interview/r2-13": [
    "나-전달법",
    "나전달법",
    "나 전달법",
    "나"
  ],
  "k.m1.ut.interview/r2-14": [
    "숙제한 공책에 낙서가 있어서 속상했어. 다음엔 다른 종이에 그려 줄래?"
  ],
  "k.m1.ut.interview/r2-15": [
    "직접 들은 말은 큰따옴표로 옮긴다"
  ],
  "k.m1.ut.interview/r2-16": [
    "지금 우리가 정해야 할 건 발표자를 누구로 할지야, 맞지?"
  ],
  "k.m1.ut.interview/r2-17": [
    "태오: 그 정도로 뭘 그래, 그냥 잊어."
  ],
  "k.m1.ut.interview/r2-18": [
    [
      "버스는 언제 처음 생겼나요?",
      "검색으로 알 수 있음"
    ],
    [
      "운전이 힘드세요?",
      "닫힌 질문"
    ],
    [
      "한 달에 얼마나 버세요?",
      "사적인 내용"
    ]
  ],
  "k.m1.ut.interview/r2-19": [
    "퍼 나르지 않고, 놀림을 멈추자고 말하거나 믿을 만한 어른에게 알린다"
  ],
  "k.m1.ut.interview/r2-20": [
    "끝까지 듣기",
    "들은 내용 정리해 말하기",
    "속상한 마음 짚어 주기",
    "필요하면 함께 방법 찾기"
  ],
  "k.m1.ut.interview/r2-21": [
    "다음엔 늦을 때 문자 해 줄래?",
    "같이 시간을 정해 두면 좋겠어"
  ],
  "k.m1.ut.interview/r2-22": [
    "그 이야기를 이어 받아 추가 질문을 한다"
  ],
  "k.m1.ut.interview/r2-23": [
    "나-전달법",
    "나전달법",
    "나 전달법",
    "나"
  ],
  "k.m1.ut.interview/r2-24": [
    "재진술은 상대 말을 내 말로 다시 말해 주는 방법이다."
  ],
  "k.m1.ut.interview/r2-25": [
    "많이 피곤했구나. 그래도 약속을 잊어서 나는 서운했어. 다음엔 알려 줄래?",
    "숙제가 많아 힘들었겠다. 그런데 내 책을 안 돌려줘서 곤란했어. 내일 꼭 가져다줄래?"
  ],
  "k.m1.ut.interview/r3-01": [
    "소극적 들어 주기"
  ],
  "k.m1.ut.interview/r3-02": [
    "이 일을 계속하실 건가요?"
  ],
  "k.m1.ut.interview/r3-03": [
    "나-전달법"
  ],
  "k.m1.ut.interview/r3-04": [
    "감사 인사를 전한다"
  ],
  "k.m1.ut.interview/r3-05": [
    "합의하고 지키기"
  ],
  "k.m1.ut.interview/r3-06": [
    "면담",
    "인터뷰"
  ],
  "k.m1.ut.interview/r3-07": [
    "화제 돌리기"
  ],
  "k.m1.ut.interview/r3-08": [
    "얼굴을 보고도 할 수 있는 말인가?"
  ],
  "k.m1.ut.interview/r3-09": [
    "너는 왜 항상 늦게 와?",
    "너 진짜 욕심쟁이야."
  ],
  "k.m1.ut.interview/r3-10": [
    [
      "준비",
      "대상에게 연락해 약속 잡기"
    ],
    [
      "면담",
      "녹음 허락 구하고 질문하기"
    ],
    [
      "정리",
      "들은 내용을 글로 정리하기"
    ]
  ],
  "k.m1.ut.interview/r3-11": [
    "와, 정말 기뻤겠다! 어떤 그림을 그렸어?"
  ],
  "k.m1.ut.interview/r3-12": [
    "교실 태블릿 사용 순서 문제임을 확인하기",
    "각자 왜 먼저 쓰고 싶었는지 듣기",
    "번호 순서로 돌아가며 쓰는 방법 제안하기",
    "돌아가며 쓰기로 약속하기"
  ],
  "k.m1.ut.interview/r3-13": [
    "열린 질문",
    "열린질문",
    "열린"
  ],
  "k.m1.ut.interview/r3-14": [
    "사시는 동네가 어디세요?"
  ],
  "k.m1.ut.interview/r3-15": [
    "상대 감정을 알아주되 생각이 다르면 내 의견을 말할 수 있다"
  ],
  "k.m1.ut.interview/r3-16": [
    "보고 싶은 방송 시간을 적어 보고 시간대를 나눈다"
  ],
  "k.m1.ut.interview/r3-17": [
    "학생: 겁먹은 강아지는 어떻게 달래시나요?"
  ],
  "k.m1.ut.interview/r3-18": [
    [
      "너는 왜 맨날 내 자리에 앉아?",
      "내 자리에 다른 짐이 있으면 앉을 곳이 없어 곤란해. 비켜 줄래?"
    ],
    [
      "너 때문에 지각했잖아.",
      "아침에 욕실을 오래 쓰면 내가 늦을까 봐 조마조마해. 시간을 나눠 쓸래?"
    ],
    [
      "넌 왜 내 말을 안 들어?",
      "내가 말할 때 딴 데를 보면 서운해. 잠깐 들어 줄래?"
    ]
  ],
  "k.m1.ut.interview/r3-19": [
    "대상의 말을 부풀려 바꾸었다"
  ],
  "k.m1.ut.interview/r3-20": [
    "고개를 끄덕이며 '응, 그렇구나.' 한다"
  ],
  "k.m1.ut.interview/r3-21": [
    "친구 생각에 반대하며 까닭을 말하기",
    "'네 생각도 일리 있어'라고 말하기"
  ],
  "k.m1.ut.interview/r3-22": [
    "대상이 대답을 준비할 수 있어 면담이 알차진다"
  ],
  "k.m1.ut.interview/r3-23": [
    "언어폭력",
    "언어 폭력"
  ],
  "k.m1.ut.interview/r3-24": [
    "나-전달법은 상대의 성격이 아니라 일어난 상황과 내 감정을 말한다."
  ],
  "k.m1.ut.interview/r3-25": [
    [
      "친구가 시험 결과로 울고 있을 때",
      "감정 짚어 주기"
    ],
    [
      "동생이 내 물건을 자꾸 가져갈 때",
      "나-전달법"
    ],
    [
      "두 친구가 운동장 사용으로 다툴 때",
      "갈등 조정"
    ],
    [
      "직업인을 만나 경험을 들을 때",
      "열린 질문"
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

const nodeIds = ["k.m1.interview.empathy", "k.m1.interview.plan", "k.m1.interview.respect", "k.m1.interview.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.m1.ut.interview");
if (!ut) throw new Error("k.m1.ut.interview 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중1 국어 면담과 공감하는 대화 정답 (T177)", () => {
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
