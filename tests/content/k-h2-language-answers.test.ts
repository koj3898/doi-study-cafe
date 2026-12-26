import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(화법과 언어) 1단원 언어와 국어의 변화 (T429) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(언어의 특성과 언어·사고·문화·사회의 관계, 차자 표기와 중세·근대·현대 국어의 변화, 표준 발음법)는 2022 개정 성취기준 12화언01-01·12화언01-02와 표준어 규정 제2부 표준 발음법(문화체육관광부 고시)으로 검토했다. 장면·해설·대화·원고·일지는 모두 새로 지은 글이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.language.nature/c1": [
    "자의성"
  ],
  "k.h2.language.nature/c2": [
    "역사성"
  ],
  "k.h2.language.nature/c3": [
    "창조",
    "창조성"
  ],
  "k.h2.language.nature/p1": [
    [
      "[가]",
      "자의성"
    ],
    [
      "[나]",
      "사회성"
    ],
    [
      "[다]",
      "창조성"
    ]
  ],
  "k.h2.language.nature/p2": [
    "분절성"
  ],
  "k.h2.language.nature/r1": [
    "언어에는 그 사회의 문화가 담겨 있다"
  ],
  "k.h2.language.nature/r2": [
    "[다] 어떤 언어 사용자들은 오른쪽·왼쪽 대신 동서남북으로 위치를 말한다고 알려져 있다. 이런 예를 들어 언어가 생각에 영향을 준다고 보는 사람도 있다.",
    "[라] 한편, 이름을 붙이지 않은 색이라도 사람들은 그 차이를 볼 수 있다는 점을 들어, 생각이 언어보다 앞선다고 보는 사람도 있다."
  ],
  "k.h2.language.nature/r3": [
    "근거를 따져 보아야 한다"
  ],
  "k.h2.language.nature/a1": [
    "친구들과 약속하지 않은 새 이름은 통하지 않는다",
    "사전에 오른 말은 마음대로 뜻을 바꿔 쓸 수 없다"
  ],
  "k.h2.language.nature/a2": [
    "마음대로 맺어졌어도 약속된 뒤엔 바꿀 수 없다"
  ],
  "k.h2.language.nature/a3": [
    "언어와 사회의 관계"
  ],
  "k.h2.language.nature/a4": [
    "처음에는 '불쌍하다'라는 뜻이었다",
    "차츰 '사랑스럽다, 예쁘다'라는 뜻으로 옮겨 갔다",
    "지금은 '어여쁘다'로 '예쁘다'라는 뜻이다"
  ],
  "k.h2.language.nature/a5": [
    "기호",
    "기호성"
  ],
  "k.h2.language.nature/d1": [
    "그 공동체가 쌓아 온 지식과 문화"
  ],
  "k.h2.language.nature/d2": [
    "영향은 줄 수 있어도 모두 정한다고 보긴 어렵다"
  ],
  "k.h2.language.nature/g1-1": [
    [
      "역사성",
      "시간에 따라 생기고 바뀌고 사라진다"
    ],
    [
      "규칙성",
      "말을 만드는 질서가 있다"
    ],
    [
      "분절성",
      "이어진 세계를 끊어 표현한다"
    ]
  ],
  "k.h2.language.nature/g1-2": [
    "규칙성"
  ],
  "k.h2.language.nature/g1-3": [
    "분절",
    "분절성"
  ],
  "k.h2.language.nature/g2-1": [
    "역사성과 창조성"
  ],
  "k.h2.language.nature/g2-2": [
    "'집'을 영어로 'house'라고 한다",
    "닭 우는 소리를 '꼬끼오', 'cock-a-doodle-doo'로 다르게 흉내 낸다"
  ],
  "k.h2.language.nature/g2-3": [
    "의성어도 언어마다 달라 필연적 관계가 아니다"
  ],
  "k.h2.language.nature/g3-1": [
    "세계를 나누는 방식이 언어마다 다를 수 있다"
  ],
  "k.h2.language.nature/g3-2": [
    "탐구할 물음을 정한다",
    "견해마다 근거를 찾아 견준다",
    "근거를 바탕으로 나의 결론을 세운다"
  ],
  "k.h2.language.nature/g3-3": [
    "언어는 세대와 사회 변화에 따라 달라진다"
  ],
  "k.h2.language.history/c1": [
    "구결"
  ],
  "k.h2.language.history/c2": [
    "원순 모음화"
  ],
  "k.h2.language.history/c3": [
    "향찰"
  ],
  "k.h2.language.history/p1": [
    [
      "[가]",
      "이두"
    ],
    [
      "[나]",
      "중세 국어 주격 조사"
    ],
    [
      "[다]",
      "구개음화"
    ]
  ],
  "k.h2.language.history/p2": [
    "북한은 두음 법칙을 적용하지 않기 때문이다"
  ],
  "k.h2.language.history/r1": [
    "'예, 아니요'로 답하는 판정 의문문"
  ],
  "k.h2.language.history/r2": [
    "중세 국어 의문문 구별이 방언에 남은 것이다"
  ],
  "k.h2.language.history/r3": [
    "그라믄 이건 누구 가방고?"
  ],
  "k.h2.language.history/a1": [
    "한자를 빌려 향가를 적는다",
    "'디나다'가 '지나다'로 바뀐다",
    "남북한 말에 차이가 생긴다"
  ],
  "k.h2.language.history/a2": [
    "'티다'가 '치다'로 바뀐 것"
  ],
  "k.h2.language.history/a3": [
    "자음 뒤에는 '이'가 쓰였다",
    "'불휘'처럼 'ㅣ'로 끝나는 말 뒤에서는 드러나지 않았다"
  ],
  "k.h2.language.history/a4": [
    "공공 언어를 쉬운 말로 다듬는 노력"
  ],
  "k.h2.language.history/a5": [
    "이두"
  ],
  "k.h2.language.history/d1": [
    "방언은 국어 역사를 보여 주는 자료이다"
  ],
  "k.h2.language.history/d2": [
    "차이를 알고 함께 쓸 말을 다듬어 간다"
  ],
  "k.h2.language.history/g1-1": [
    [
      "이두",
      "우리말 어순, 관청 문서"
    ],
    [
      "구결",
      "한문 원문에 토 달기"
    ],
    [
      "향찰",
      "우리말 문장 전체, 향가"
    ]
  ],
  "k.h2.language.history/g1-2": [
    "구개음화"
  ],
  "k.h2.language.history/g1-3": [
    "판정",
    "판정 의문문",
    "판정의문문"
  ],
  "k.h2.language.history/g2-1": [
    "부톄"
  ],
  "k.h2.language.history/g2-2": [
    "믈 → 물",
    "블 → 불",
    "프르다 → 푸르다"
  ],
  "k.h2.language.history/g2-3": [
    "앞은 설명 의문문, 뒤는 판정 의문문이다"
  ],
  "k.h2.language.history/g3-1": [
    "새 매체가 낳은 변화로 보고 가려 쓴다"
  ],
  "k.h2.language.history/g3-2": [
    "훈민정음 창제",
    "「한글 맞춤법 통일안」 발표",
    "「한글 맞춤법」과 「표준어 규정」 고시"
  ],
  "k.h2.language.history/g3-3": [
    "양쪽 말의 차이를 조사해 함께 정리한다"
  ],
  "k.h2.language.pronounce/c1": [
    "[무니]"
  ],
  "k.h2.language.pronounce/c2": [
    "[막따]"
  ],
  "k.h2.language.pronounce/c3": [
    "7",
    "7개",
    "일곱",
    "일곱 개",
    "칠"
  ],
  "k.h2.language.pronounce/p1": [
    "우리의 [우리에]",
    "무늬 [무니]"
  ],
  "k.h2.language.pronounce/p2": [
    [
      "겉옷",
      "[거돋]"
    ],
    [
      "맨입",
      "[맨닙]"
    ],
    [
      "첫눈",
      "[천눈]"
    ]
  ],
  "k.h2.language.pronounce/r1": [
    "[밥:따]"
  ],
  "k.h2.language.pronounce/r2": [
    "관형사형 '-(으)ㄹ' 뒤라서"
  ],
  "k.h2.language.pronounce/r3": [
    "'좋아요'는 [조:아요]",
    "'시계'는 [시게]도 된다"
  ],
  "k.h2.language.pronounce/a1": [
    "[꼬츨]"
  ],
  "k.h2.language.pronounce/a2": [
    "솜이불",
    "한여름",
    "꽃잎"
  ],
  "k.h2.language.pronounce/a3": [
    "[주의], [주이]"
  ],
  "k.h2.language.pronounce/a4": [
    "글자 그대로 '색연필'을 본다",
    "'연' 앞에 [ㄴ]이 덧난다",
    "'ㄱ'이 'ㄴ' 앞에서 [ㅇ]으로 바뀐다"
  ],
  "k.h2.language.pronounce/a5": [
    "조아",
    "조:아",
    "[조아]",
    "[조:아]"
  ],
  "k.h2.language.pronounce/d1": [
    "공적인 자리에서 정확히 소통하려고"
  ],
  "k.h2.language.pronounce/d2": [
    "표준 발음은 약속이고, 방언도 존중할 말이다"
  ],
  "k.h2.language.pronounce/g1-1": [
    [
      "희망 [히망]",
      "자음 뒤 'ㅢ'는 [ㅣ]"
    ],
    [
      "시계 [시게]",
      "'예, 례' 밖의 'ㅖ'는 [ㅔ]도 허용"
    ],
    [
      "우리의 [우리에]",
      "조사 '의'는 [에]도 허용"
    ]
  ],
  "k.h2.language.pronounce/g1-2": [
    "[의사]"
  ],
  "k.h2.language.pronounce/g1-3": [
    "여덜",
    "[여덜]"
  ],
  "k.h2.language.pronounce/g2-1": [
    "[일꼬]"
  ],
  "k.h2.language.pronounce/g2-2": [
    "헛웃음 [허두슴]",
    "밭 아래 [바다래]"
  ],
  "k.h2.language.pronounce/g2-3": [
    "[달기]"
  ],
  "k.h2.language.pronounce/g3-1": [
    "긴소리는 단어의 첫음절에서만 나서"
  ],
  "k.h2.language.pronounce/g3-2": [
    "넓죽하다 [넙쭈카다]",
    "갈 데가 [갈떼가]",
    "협의 [혀비]"
  ],
  "k.h2.language.pronounce/g3-3": [
    "먹는 밤은 길게, 어두운 밤은 짧게 읽는다"
  ],
  "k.h2.language.pronounce/g4-1": [
    "[너겁따]"
  ],
  "k.h2.language.pronounce/g4-2": [
    "\"흙과\" [흑꽈]",
    "\"할 일을\" [할리를]",
    "\"값을\" [갑쓸]"
  ],
  "k.h2.language.pronounce/g4-3": [
    "'위'가 실질 형태소라 [꼬뒤]로 읽는다"
  ],
  "k.h2.language.theme/c1": [
    "외국어 시험을 대신 쳐 준다"
  ],
  "k.h2.language.theme/c2": [
    "높임",
    "높임 표현",
    "높임말",
    "존댓말",
    "경어",
    "높임법"
  ],
  "k.h2.language.theme/p1": [
    "모두가 외국어를 배워야 할까?"
  ],
  "k.h2.language.theme/p2": [
    [
      "하은",
      "필요한 사람만 깊이 배우면 된다"
    ],
    [
      "민재",
      "외국어를 알아야 잘못된 번역을 바로잡는다"
    ]
  ],
  "k.h2.language.theme/r1": [
    "한편 외국어를 배우는 일은 낱말을 바꾸는 것을 넘어 그 언어에 담긴 문화와 생각을 이해하는 일이라는 의견도 있다. 번역기는 높임 표현이나 농담, 속담의 맛을 잘 살리지 못하기도 하고, 잘못 번역해도 외국어를 모르면 알아채기 어렵다."
  ],
  "k.h2.language.theme/r2": [
    "기초 외국어와 번역기 쓰는 법을 함께 익힌다"
  ],
  "k.h2.ut.language/r1-01": [
    "자의성"
  ],
  "k.h2.ut.language/r1-02": [
    "훈민정음"
  ],
  "k.h2.ut.language/r1-03": [
    "7개"
  ],
  "k.h2.ut.language/r1-04": [
    "히망",
    "[히망]"
  ],
  "k.h2.ut.language/r1-05": [
    "[닥]"
  ],
  "k.h2.ut.language/r1-06": [
    "원순 모음화"
  ],
  "k.h2.ut.language/r1-07": [
    "사회성"
  ],
  "k.h2.ut.language/r1-08": [
    "ㄴ",
    "니은",
    "ㄴ 소리",
    "[ㄴ]"
  ],
  "k.h2.ut.language/r1-09": [
    "무늬",
    "희다"
  ],
  "k.h2.ut.language/r1-10": [
    "[널따]"
  ],
  "k.h2.ut.language/r1-11": [
    "[오단]"
  ],
  "k.h2.ut.language/r1-12": [
    "이두로 적은 관청 문서",
    "「한글 맞춤법 통일안」",
    "「표준어 규정」"
  ],
  "k.h2.ut.language/r1-13": [
    "의문사 '누구'가 있는 설명 의문문이다"
  ],
  "k.h2.ut.language/r1-14": [
    "말께",
    "[말께]"
  ],
  "k.h2.ut.language/r1-15": [
    "우리말에 쌀과 관련된 말이 자세하다"
  ],
  "k.h2.ut.language/r1-16": [
    "시계 [시게]",
    "우리의 [우리에]",
    "협의 [혀비]"
  ],
  "k.h2.ut.language/r1-17": [
    "'옷'이 실질 형태소라 대표음으로 바꾼 뒤 이어서"
  ],
  "k.h2.ut.language/r1-18": [
    [
      "원순 모음화",
      "블 → 불"
    ],
    [
      "구개음화",
      "디나다 → 지나다"
    ],
    [
      "두음 법칙(북한은 적용 안 함)",
      "로동 → 노동"
    ]
  ],
  "k.h2.ut.language/r1-19": [
    "우연히 정한 이름이지만 이제 혼자 바꿀 수 없다"
  ],
  "k.h2.ut.language/r1-20": [
    "'밟-'은 자음 앞에서 [밥]으로 나는 예외라서"
  ],
  "k.h2.ut.language/r1-21": [
    "[생년필]"
  ],
  "k.h2.ut.language/r1-22": [
    "\"색 이름이 많은 언어를 쓰면 색을 더 세밀하게 구별하는 데 도움이 될 수 있다.\"",
    "\"말로 표현하기 전에도 사람은 어떤 생각을 할 수 있다.\""
  ],
  "k.h2.ut.language/r1-23": [
    "북한은 사이시옷을 적지 않기 때문이다"
  ],
  "k.h2.ut.language/r1-24": [
    "\"좋아\"를 [조하]로 읽었다",
    "\"할 것을\"을 [할거슬]로 읽었다"
  ],
  "k.h2.ut.language/r1-25": [
    "새말은 가려 쓰고, 공식 문서엔 규범 말을 쓴다"
  ],
  "k.h2.ut.language/r2-01": [
    "역사성"
  ],
  "k.h2.ut.language/r2-02": [
    "한문 원문에 우리말 토를 달았다"
  ],
  "k.h2.ut.language/r2-03": [
    "흑",
    "[흑]"
  ],
  "k.h2.ut.language/r2-04": [
    "실제 발음을 따르되 전통성·합리성을 고려한다"
  ],
  "k.h2.ut.language/r2-05": [
    "[가치]"
  ],
  "k.h2.ut.language/r2-06": [
    "구개음화"
  ],
  "k.h2.ut.language/r2-07": [
    "긴소리",
    "장음",
    "장모음"
  ],
  "k.h2.ut.language/r2-08": [
    "\"동생이 밥을가 먹었다.\""
  ],
  "k.h2.ut.language/r2-09": [
    "여덟 [여덜]",
    "밟다 [밥:따]"
  ],
  "k.h2.ut.language/r2-10": [
    "[허두슴]"
  ],
  "k.h2.ut.language/r2-11": [
    [
      "이두",
      "관청 문서"
    ],
    [
      "구결",
      "한문 경전 읽기"
    ],
    [
      "향찰",
      "향가"
    ]
  ],
  "k.h2.ut.language/r2-12": [
    "\"너 밥 먹었니?\""
  ],
  "k.h2.ut.language/r2-13": [
    "글자 그대로 '늑막염'을 본다",
    "'염' 앞에 [ㄴ]이 덧나 [늑막념]이 된다",
    "'ㄱ'이 'ㄴ, ㅁ' 앞에서 [ㅇ]으로 바뀌어 [능망념]이 된다"
  ],
  "k.h2.ut.language/r2-14": [
    "혀비",
    "[혀비]"
  ],
  "k.h2.ut.language/r2-15": [
    "북한은 두음 법칙 없이 '녀자'라고 쓴다"
  ],
  "k.h2.ut.language/r2-16": [
    "디다 → 지다",
    "믈 → 물"
  ],
  "k.h2.ut.language/r2-17": [
    "'예, 례' 밖의 'ㅖ'는 [ㅔ]도 허용돼서 바르다"
  ],
  "k.h2.ut.language/r2-18": [
    "동서남북으로 말하는 사람들이 방향을 잘 안다는 연구"
  ],
  "k.h2.ut.language/r2-19": [
    "'ㅎ' 뒤에 모음 어미가 와 'ㅎ'을 발음하지 않아서"
  ],
  "k.h2.ut.language/r2-20": [
    [
      "언어와 문화",
      "친척을 부르는 말이 자세하다"
    ],
    [
      "언어와 사회",
      "세대마다 쓰는 말이 다르다"
    ],
    [
      "언어와 사고",
      "말이 생각에 영향을 준다는 견해"
    ]
  ],
  "k.h2.ut.language/r2-21": [
    "긴소리는 단어의 첫음절에서만 나서"
  ],
  "k.h2.ut.language/r2-22": [
    "'로인', '량심'처럼 두음 법칙을 적용하지 않는다",
    "'나무잎'처럼 사이시옷을 적지 않는다"
  ],
  "k.h2.ut.language/r2-23": [
    "방언 조사로 확인해 볼 만한 가설이다"
  ],
  "k.h2.ut.language/r2-24": [
    "\"넓죽한\" - [넙쭈칸]",
    "\"읽고\" - [일꼬]"
  ],
  "k.h2.ut.language/r2-25": [
    "새로 만든 문장도 규칙에 맞아 모두 알아듣는다"
  ],
  "k.h2.ut.language/r3-01": [
    "자음 뒤의 'ㅢ'"
  ],
  "k.h2.ut.language/r3-02": [
    "근대 국어"
  ],
  "k.h2.ut.language/r3-03": [
    "갑",
    "[갑]"
  ],
  "k.h2.ut.language/r3-04": [
    "우리말 어순에 조사·어미를 한자로 적었다"
  ],
  "k.h2.ut.language/r3-05": [
    "얼굴을 이마, 볼, 턱으로 나눠 부른다"
  ],
  "k.h2.ut.language/r3-06": [
    "구지",
    "[구지]"
  ],
  "k.h2.ut.language/r3-07": [
    "불휘"
  ],
  "k.h2.ut.language/r3-08": [
    "소리의 길이"
  ],
  "k.h2.ut.language/r3-09": [
    "'얼굴'이 '모습'에서 '낯'으로 뜻이 좁아졌다",
    "'누리 소통망' 같은 말이 새로 생겼다"
  ],
  "k.h2.ut.language/r3-10": [
    "[익찌]"
  ],
  "k.h2.ut.language/r3-11": [
    "고대 국어",
    "중세 국어",
    "근대 국어",
    "현대 국어"
  ],
  "k.h2.ut.language/r3-12": [
    "[맨닙]"
  ],
  "k.h2.ut.language/r3-13": [
    "두음",
    "두음 법칙",
    "두음법칙"
  ],
  "k.h2.ut.language/r3-14": [
    "말 없이도 생각할 수 있다는 반례가 있다"
  ],
  "k.h2.ut.language/r3-15": [
    "첫음절 밖의 '의'는 [이]도 허용돼서"
  ],
  "k.h2.ut.language/r3-16": [
    "\"이것이 네 책가?\" - 판정 의문문",
    "\"이것이 무슨 책고?\" - 설명 의문문"
  ],
  "k.h2.ut.language/r3-17": [
    "[다가페]"
  ],
  "k.h2.ut.language/r3-18": [
    [
      "[ㄴ] 덧나기",
      "솜이불 [솜:니불]"
    ],
    [
      "'ㅎ' 발음하지 않기",
      "좋아 [조:아]"
    ],
    [
      "구개음화",
      "같이 [가치]"
    ]
  ],
  "k.h2.ut.language/r3-19": [
    "얼마나 오래, 널리 쓰이는지 보고 판단한다"
  ],
  "k.h2.ut.language/r3-20": [
    "혼자 '의자'를 '나무'라 부르며 고집한다"
  ],
  "k.h2.ut.language/r3-21": [
    "[한녀름]"
  ],
  "k.h2.ut.language/r3-22": [
    "의사들이 쓰는 전문어가 따로 있다",
    "지역마다 같은 대상을 다르게 부른다"
  ],
  "k.h2.ut.language/r3-23": [
    "국어는 늘 변해 왔고, 표현이 풍부해질 수도 있다"
  ],
  "k.h2.ut.language/r3-24": [
    "\"시계\"를 [시게]로 읽었다",
    "\"넓다\"를 [널따]로 읽었다"
  ],
  "k.h2.ut.language/r3-25": [
    "높임 같은 문화가 번역에서 빠질 수 있다"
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

const nodeIds = ["k.h2.language.nature", "k.h2.language.history", "k.h2.language.pronounce", "k.h2.language.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.language");
if (!ut) throw new Error("k.h2.ut.language 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(화법과 언어) 1단원 언어와 국어의 변화 (T429) 정답", () => {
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
