import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초6 국어 1단원 성찰하며 작품 읽기 (T165) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(작가의 의도, 가치관과 성찰, 시·이야기·극의 특징과 극본의 해설·지문·대사)는
 * 2022 개정 성취기준 6국05-01·6국05-06·6국05-05와 국정 교과서 6-1·6-2 1단원 내용으로 검토했다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.e6.reflect.intent/c1": [
    "겨울에 먹을 것이 없는 까치들에게 주려고"
  ],
  "k.e6.reflect.intent/c2": [
    "다른 생명과 나누며 함께 사는 마음이 소중하다"
  ],
  "k.e6.reflect.intent/c3": [
    "까치밥"
  ],
  "k.e6.reflect.intent/p1": [
    "작품의 제목",
    "인물의 생각이 바뀌는 과정",
    "이야기가 끝나는 장면(결말)"
  ],
  "k.e6.reflect.intent/p2": [
    [
      "이야기 처음의 민호",
      "남은 감까지 따려고 장대를 든다"
    ],
    [
      "이야기 끝의 민호",
      "까치 몫으로 감을 스스로 남긴다"
    ]
  ],
  "k.e6.reflect.intent/r1": [
    "실수를 솔직하게 털어놓는 용기가 우리를 자라게 한다"
  ],
  "k.e6.reflect.intent/r2": [
    "이 책의 주인공 하늘이처럼, 실수를 솔직하게 털어놓는 용기가 우리를 조금씩 자라게 한다고 저는 믿습니다."
  ],
  "k.e6.reflect.intent/r3": [
    "작가의 의도를 떠올리며 인물의 말과 행동을 더 깊이 볼 수 있다"
  ],
  "k.e6.reflect.intent/a1": [
    "꾸준히 노력하는 사람이 끝내 해낸다"
  ],
  "k.e6.reflect.intent/a2": [
    "지나친 욕심을 부리면 가진 것까지 잃는다"
  ],
  "k.e6.reflect.intent/a3": [
    "의도"
  ],
  "k.e6.reflect.intent/a4": [
    "그런데 동생이 아파 누웠을 때, 지호는 밤새 곁을 지켰다.",
    "그 뒤로 지호는 동생 손을 잡고 등교했다."
  ],
  "k.e6.reflect.intent/a5": [
    "작품에 나오지 않는 내용만으로 짐작한다"
  ],
  "k.e6.reflect.intent/d1": [
    "다른 생명과 나누는 마음의 소중함으로 넓혀 본다"
  ],
  "k.e6.reflect.intent/d2": [
    "\"이듬해 민호가 스스로 감을 남긴 장면을 보면, 나누는 마음을 전하려는 것 같아.\""
  ],
  "k.e6.reflect.intent/g1-1": [
    "억지로 하는 것보다 따뜻하게 대하는 것이 마음을 움직인다"
  ],
  "k.e6.reflect.intent/g1-2": [
    [
      "토끼와 거북",
      "꾸준히 노력하면 끝내 해낸다"
    ],
    [
      "개미와 베짱이",
      "앞날을 미리 준비해야 한다"
    ],
    [
      "양치기 소년",
      "거짓말을 되풀이하면 믿음을 잃는다"
    ]
  ],
  "k.e6.reflect.intent/g1-3": [
    "생김새가 다른 동물들이 서로의 장점을 알고 함께 집을 짓는다"
  ],
  "k.e6.reflect.intent/g2-1": [
    "준서는 친구가 실수하면 크게 웃곤 했다.",
    "그러던 어느 날, 발표 시간에 준서가 실수하자 친구들이 따뜻하게 박수를 쳐 주었다.",
    "그 뒤로 준서는 실수한 친구에게 먼저 '괜찮아'라고 말해 주었다."
  ],
  "k.e6.reflect.intent/g2-2": [
    "남의 처지가 되어 보면 배려하는 마음이 생긴다"
  ],
  "k.e6.reflect.intent/g2-3": [
    "나무꾼은 쇠도끼가 자기 것이라고 솔직하게 말했다.",
    "산신령은 정직한 나무꾼에게 금도끼와 은도끼까지 주었다.",
    "욕심 많은 이웃은 거짓말을 하다가 쇠도끼마저 잃었다."
  ],
  "k.e6.reflect.intent/g3-1": [
    "작품 속 근거를 들어 서로의 생각을 견주어 본다"
  ],
  "k.e6.reflect.intent/g3-2": [
    "나누는 마음이라는 의도를 제목에서부터 떠올리게 하려고"
  ],
  "k.e6.reflect.intent/g3-3": [
    "결말"
  ],
  "k.e6.reflect.life/c1": [
    "등수보다 끝까지 해내는 것"
  ],
  "k.e6.reflect.life/c2": [
    "\"꼴찌라도 끝까지 달리고 싶어요.\"",
    "\"등수보다 끝까지 해냈다는 게 더 기뻐.\""
  ],
  "k.e6.reflect.life/c3": [
    "\"나도 줄넘기 시험에서 자꾸 걸렸지만 끝까지 해서 뿌듯했던 적이 있어.\""
  ],
  "k.e6.reflect.life/p1": [
    [
      "비슷한 경험이 있나?",
      "수영을 배울 때 무서웠지만 포기하지 않았어."
    ],
    [
      "내가 서윤이라면?",
      "나라면 아파서 그만두고 싶었을 것 같아."
    ],
    [
      "서윤이에게 배울 점은?",
      "끝까지 해내려는 마음"
    ]
  ],
  "k.e6.reflect.life/p2": [
    "서윤이를 보며, 어려우면 금방 포기했던 내 모습을 돌아보고 다짐했다."
  ],
  "k.e6.reflect.life/r1": [
    "내가 사는 곳을 스스로 아끼는 마음"
  ],
  "k.e6.reflect.life/r2": [
    "\"우리 교실 바닥에 떨어진 쓰레기를 내가 먼저 주워야겠다.\""
  ],
  "k.e6.reflect.life/r3": [
    "할머니의 모습을 보고 배웠기 때문에"
  ],
  "k.e6.reflect.life/a1": [
    "어려운 처지에서도 생명을 아끼는 마음"
  ],
  "k.e6.reflect.life/a2": [
    "부모를 위하는 마음(효)"
  ],
  "k.e6.reflect.life/a3": [
    "나도 동생과 다투고 먼저 사과했더니 마음이 가벼워졌어.",
    "나는 먼저 사과하지 못해 오래 서먹했던 적이 있어. 다음엔 용기를 내야겠어."
  ],
  "k.e6.reflect.life/a4": [
    "성찰"
  ],
  "k.e6.reflect.life/a5": [
    "'내가 인물이라면 어떻게 했을까?'를 생각해 본다"
  ],
  "k.e6.reflect.life/d1": [
    "경험에 따라 와닿는 부분이 다를 수 있으니 서로의 까닭을 들어 본다"
  ],
  "k.e6.reflect.life/d2": [
    "'끝까지 해내기'를 다짐하고 어려운 수학 문제를 포기하지 않고 풀어 보았다."
  ],
  "k.e6.reflect.life/g1-1": [
    [
      "넘어져도 끝까지 달린 아이",
      "끝까지 해내는 끈기"
    ],
    [
      "새벽마다 골목을 쓴 할머니",
      "사는 곳을 아끼는 마음"
    ],
    [
      "아픈 동생 곁을 밤새 지킨 형",
      "가족을 아끼는 마음"
    ]
  ],
  "k.e6.reflect.life/g1-2": [
    "정직과 우정"
  ],
  "k.e6.reflect.life/g1-3": [
    "주운 지갑을 주인에게 돌려주었다.",
    "실수로 깬 컵을 엄마께 솔직히 말씀드렸다."
  ],
  "k.e6.reflect.life/g2-1": [
    "\"나도 비슷한 일이 있었는데 그때 나는 포기했어. 서윤이처럼 끝까지 해 보고 싶어.\""
  ],
  "k.e6.reflect.life/g2-2": [
    "작품을 읽고 인물의 가치를 찾는다",
    "그 가치를 내 경험과 견주어 본다",
    "앞으로의 다짐을 세운다"
  ],
  "k.e6.reflect.life/g2-3": [
    "나도 이사 온 뒤 한동안 아는 사람이 없어 쓸쓸했어.",
    "나는 새 학년 첫날 아는 친구가 없어 혼자 앉아 있었어."
  ],
  "k.e6.reflect.life/g3-1": [
    "인물이 그렇게 선택한 까닭을 작품에서 찾아보고, 내 생각과 견주어 본다"
  ],
  "k.e6.reflect.life/g3-2": [
    "끝까지 해내는 인물의 가치관이 드러나지 않는다"
  ],
  "k.e6.reflect.life/g3-3": [
    "가치관"
  ],
  "k.e6.reflect.genre/c1": [
    "시"
  ],
  "k.e6.reflect.genre/c2": [
    "극"
  ],
  "k.e6.reflect.genre/c3": [
    "지문"
  ],
  "k.e6.reflect.genre/p1": [
    [
      "그날 느낀 마음을 짧고 리듬감 있게",
      "시"
    ],
    [
      "일이 일어난 차례를 자세히",
      "이야기"
    ],
    [
      "인물들이 주고받은 말과 행동을 생생하게",
      "극"
    ]
  ],
  "k.e6.reflect.genre/p2": [
    "때: 어느 겨울 저녁",
    "곳: 할머니 댁 마루"
  ],
  "k.e6.reflect.genre/r1": [
    "내 노란 우산이 없어졌어.",
    "같이 쓰고 가자. 내 우산 크거든."
  ],
  "k.e6.reflect.genre/r2": [
    "해설"
  ],
  "k.e6.reflect.genre/r3": [
    "비 오는 오후, 지우는 우산이 없어져 울상이 되었다. 그때 민재가 자기 우산을 펼치며 같이 쓰고 가자고 했다."
  ],
  "k.e6.reflect.genre/a1": [
    "시"
  ],
  "k.e6.reflect.genre/a2": [
    "지문"
  ],
  "k.e6.reflect.genre/a3": [
    "이야기"
  ],
  "k.e6.reflect.genre/a4": [
    "인물, 사건, 배경이 있다",
    "서술자가 사건을 들려준다"
  ],
  "k.e6.reflect.genre/a5": [
    "대사"
  ],
  "k.e6.reflect.genre/d1": [
    "시: 짧은 말과 리듬으로 느낌을 깊게 전할 수 있어서"
  ],
  "k.e6.reflect.genre/d2": [
    "인물들의 말과 행동을 실제로 보듯 생생하게 전할 수 있다"
  ],
  "k.e6.reflect.genre/g1-1": [
    [
      "'하늘이 파랗다 / 내 마음도 파랗다'",
      "시"
    ],
    [
      "'누나: (웃으며) 같이 가자.'",
      "극"
    ],
    [
      "'그날 아침, 나는 늦잠을 자서 버스를 놓쳤다.'",
      "이야기"
    ]
  ],
  "k.e6.reflect.genre/g1-2": [
    "연"
  ],
  "k.e6.reflect.genre/g1-3": [
    "연"
  ],
  "k.e6.reflect.genre/g2-1": [
    "나: (깜짝 놀라 소리치며) 불이야!"
  ],
  "k.e6.reflect.genre/g2-2": [
    "(고개를 푹 숙이며)",
    "(작은 목소리로)"
  ],
  "k.e6.reflect.genre/g2-3": [
    "쓸 경험을 고른다",
    "알맞은 갈래를 정한다",
    "갈래의 특징을 살려 쓴다",
    "고쳐 쓰며 다듬는다"
  ],
  "k.e6.reflect.genre/g3-1": [
    "느낌과 마음을 짧은 말과 리듬으로 깊게 전할 수 있어서"
  ],
  "k.e6.reflect.genre/g3-2": [
    "읽는 사람에게 때와 곳, 상황을 알려 준다"
  ],
  "k.e6.reflect.genre/g3-3": [
    "지문"
  ],
  "k.e6.reflect.genre/g4-1": [
    "(그네를 밀어 주며)",
    "(신이 나서 소리치며)"
  ],
  "k.e6.reflect.genre/g4-2": [
    [
      "'첫눈이 왔다 / 하얀 편지가 왔다'",
      "시"
    ],
    [
      "'동생: (창밖을 가리키며) 누나, 눈이야!'",
      "극"
    ],
    [
      "'아침에 일어나 보니 밤새 첫눈이 내려 마당이 하얬다.'",
      "이야기"
    ]
  ],
  "k.e6.reflect.genre/g4-3": [
    "해설"
  ],
  "k.e6.reflect.theme/c1": [
    "서로 관계를 맺는 것"
  ],
  "k.e6.reflect.theme/c2": [
    "책임"
  ],
  "k.e6.reflect.theme/p1": [
    "정이 들면 헤어질 때 슬픈데, 그래도 깊은 관계를 맺는 것이 좋은가"
  ],
  "k.e6.reflect.theme/p2": [
    [
      "하준",
      "그래도 관계를 맺는 것이 좋다"
    ],
    [
      "서아",
      "관계를 맺는 것은 조심해야 한다"
    ]
  ],
  "k.e6.reflect.theme/r1": [
    "어린 왕자가 장미를 돌본 시간 덕분에 그 장미가 하나뿐인 꽃이 되었다.",
    "이별이 슬픈 것도 그만큼 소중했다는 뜻이다."
  ],
  "k.e6.reflect.theme/r2": [
    "여우는 어린 왕자와 헤어질 때 울 것 같다고 했다"
  ],
  "k.e6.ut.reflect/r1-01": [
    "시"
  ],
  "k.e6.ut.reflect/r1-02": [
    "극"
  ],
  "k.e6.ut.reflect/r1-03": [
    "이야기"
  ],
  "k.e6.ut.reflect/r1-04": [
    "지문"
  ],
  "k.e6.ut.reflect/r1-05": [
    "해설"
  ],
  "k.e6.ut.reflect/r1-06": [
    "거짓말을 되풀이하면 믿음을 잃는다"
  ],
  "k.e6.ut.reflect/r1-07": [
    "어려운 일도 지혜를 짜내면 해낼 수 있다"
  ],
  "k.e6.ut.reflect/r1-08": [
    "남을 돕는 마음"
  ],
  "k.e6.ut.reflect/r1-09": [
    "(우산을 펴며)",
    "(고개를 끄덕이며)"
  ],
  "k.e6.ut.reflect/r1-10": [
    [
      "눈 내린 아침의 설렘을 짧고 리듬감 있게",
      "시"
    ],
    [
      "캠핑 가서 길을 잃었다가 찾은 일을 차례대로 자세히",
      "이야기"
    ],
    [
      "친구들과 주고받은 말과 행동을 무대에서 보여 주듯이",
      "극"
    ]
  ],
  "k.e6.ut.reflect/r1-11": [
    "나도 발표가 떨려 피하고 싶었지만 해냈을 때 뿌듯했어.",
    "다음 발표 때는 나도 주인공처럼 용기를 내 보고 싶어."
  ],
  "k.e6.ut.reflect/r1-12": [
    "처음에는 혼자이던 아이가 끝에는 단짝과 웃는 결말"
  ],
  "k.e6.ut.reflect/r1-13": [
    "대사"
  ],
  "k.e6.ut.reflect/r1-14": [
    "느낌을 짧은 말과 리듬으로 깊게 전할 수 있다"
  ],
  "k.e6.ut.reflect/r1-15": [
    "하늘이는 늘 숙제를 미루곤 했다.",
    "그러던 어느 날, 숙제를 못 해 발표를 망치고 크게 후회했다.",
    "그 뒤로 하늘이는 숙제를 미루지 않았다."
  ],
  "k.e6.ut.reflect/r1-16": [
    "저녁에 거실에서 아빠가 시계를 보며 벌써 여덟 시라고 하시자, 딸은 공책을 덮으며 숙제를 다 했다고 말했다."
  ],
  "k.e6.ut.reflect/r1-17": [
    "민호: (울먹이며) 내 연이 나무에 걸렸어."
  ],
  "k.e6.ut.reflect/r1-18": [
    "제목이 '빈 의자'이다.",
    "손녀가 빈 의자를 볼 때마다 할머니를 떠올린다."
  ],
  "k.e6.ut.reflect/r1-19": [
    "보드게임에서 졌을 때 이긴 동생에게 축하한다고 말한 일"
  ],
  "k.e6.ut.reflect/r1-20": [
    [
      "해설",
      "때: 오후, 곳: 공원"
    ],
    [
      "지문",
      "(손짓하며)"
    ],
    [
      "대사",
      "이리 와, 같이 놀자!"
    ]
  ],
  "k.e6.ut.reflect/r1-21": [
    "누군가 먼저 실천하면 다른 사람도 따라 움직인다"
  ],
  "k.e6.ut.reflect/r1-22": [
    "밥을 먹기 전에 농부에게 고맙다고 말하는 아이",
    "버스에서 내리며 기사님께 인사하는 아이",
    "급식 조리사님께 '잘 먹었습니다' 하고 인사하는 아이"
  ],
  "k.e6.ut.reflect/r1-23": [
    "(문을 살며시 열며)"
  ],
  "k.e6.ut.reflect/r1-24": [
    "(트리에 별을 달며)",
    "(창밖을 바라보며)"
  ],
  "k.e6.ut.reflect/r1-25": [
    [
      "'잠이 안 온다 / 내일은 소풍 // 가방 속 김밥도 / 설레나 보다'",
      "시"
    ],
    [
      "'엄마: (이불을 덮어 주며) 이제 자야지.'",
      "극"
    ],
    [
      "'소풍 전날 밤, 나는 설레서 한참 동안 잠들지 못했다.'",
      "이야기"
    ]
  ],
  "k.e6.ut.reflect/r2-01": [
    "극"
  ],
  "k.e6.ut.reflect/r2-02": [
    "시"
  ],
  "k.e6.ut.reflect/r2-03": [
    "이야기"
  ],
  "k.e6.ut.reflect/r2-04": [
    "대사"
  ],
  "k.e6.ut.reflect/r2-05": [
    "지문"
  ],
  "k.e6.ut.reflect/r2-06": [
    "작은 존재도 큰 도움을 줄 수 있다"
  ],
  "k.e6.ut.reflect/r2-07": [
    "갖지 못한 것을 괜히 깎아내리는 마음을 돌아보게 한다"
  ],
  "k.e6.ut.reflect/r2-08": [
    "평생 배우려는 자세"
  ],
  "k.e6.ut.reflect/r2-09": [
    "(가방을 내려놓으며)",
    "(머리를 긁적이며)"
  ],
  "k.e6.ut.reflect/r2-10": [
    [
      "가족 여행에서 있었던 일을 처음부터 끝까지 자세히",
      "이야기"
    ],
    [
      "졸업식 날 친구들과 나눈 말과 행동을 생생하게",
      "극"
    ],
    [
      "봄비를 보며 든 느낌을 짧게",
      "시"
    ]
  ],
  "k.e6.ut.reflect/r2-11": [
    "나도 할아버지께 받은 연필을 소중히 간직하고 있어.",
    "물건에 담긴 추억을 생각하니 내 오래된 인형도 다시 보였어."
  ],
  "k.e6.ut.reflect/r2-12": [
    "'함께 짓는 집'이라는 제목"
  ],
  "k.e6.ut.reflect/r2-13": [
    "성찰"
  ],
  "k.e6.ut.reflect/r2-14": [
    "일이 일어난 차례와 까닭을 자세히 전할 수 있다"
  ],
  "k.e6.ut.reflect/r2-15": [
    "처음 자전거를 배우던 날, 나는 자꾸 넘어졌다.",
    "그 뒤로 아빠가 뒤를 잡아 주시며 날마다 함께 연습했다.",
    "마침내 나는 혼자서 자전거를 타고 동네 한 바퀴를 돌았다."
  ],
  "k.e6.ut.reflect/r2-16": [
    "첫눈 / 소복소복 // 골목이 / 하얀 이불을 덮는다"
  ],
  "k.e6.ut.reflect/r2-17": [
    "곁에 없어도 소중한 사람과의 추억은 마음에 남는다"
  ],
  "k.e6.ut.reflect/r2-18": [
    "친구가 스스로 해낼 수 있도록 돕는 마음"
  ],
  "k.e6.ut.reflect/r2-19": [
    "아침에도 반짝반짝",
    "점심에도 반짝반짝"
  ],
  "k.e6.ut.reflect/r2-20": [
    "때: 어린이날 오후 / 곳: 놀이공원",
    "동생: (풍선을 가리키며) 내 풍선!",
    "누나: (손을 뻗으며) 잡았다!"
  ],
  "k.e6.ut.reflect/r2-21": [
    "가족을 위해 애써 온 엄마에 대한 고마움"
  ],
  "k.e6.ut.reflect/r2-22": [
    [
      "\"질 때 지더라도 정정당당하게 하자.\"",
      "공정함"
    ],
    [
      "\"나 혼자보다 우리 모두가 웃는 게 좋아.\"",
      "함께하는 마음"
    ],
    [
      "\"모르는 건 부끄러운 게 아니라 배울 기회야.\"",
      "배우려는 자세"
    ]
  ],
  "k.e6.ut.reflect/r2-23": [
    "때: 장마철 저녁",
    "곳: 아파트 놀이터"
  ],
  "k.e6.ut.reflect/r2-24": [
    "의도: 가족이 함께하는 평화의 소중함 / 근거: 헤어졌던 형제가 다시 만나 우는 결말"
  ],
  "k.e6.ut.reflect/r2-25": [
    "태오는 틀릴까 봐 수업 시간에 한 번도 손을 들지 않았다.",
    "그러던 어느 날, 용기를 내어 질문하자 선생님과 친구들이 반갑게 들어 주었다.",
    "그 뒤로 태오는 모르는 문제가 있으면 손을 들어 질문했다."
  ],
  "k.e6.ut.reflect/r3-01": [
    "시"
  ],
  "k.e6.ut.reflect/r3-02": [
    "극"
  ],
  "k.e6.ut.reflect/r3-03": [
    "이야기"
  ],
  "k.e6.ut.reflect/r3-04": [
    "해설"
  ],
  "k.e6.ut.reflect/r3-05": [
    "대사"
  ],
  "k.e6.ut.reflect/r3-06": [
    "마음 편히 사는 것이 더 소중하다"
  ],
  "k.e6.ut.reflect/r3-07": [
    "지나친 욕심과 거짓말은 손해를 부른다"
  ],
  "k.e6.ut.reflect/r3-08": [
    "결과를 받아들이고 남을 축하하는 마음"
  ],
  "k.e6.ut.reflect/r3-09": [
    "(배를 문지르며)",
    "(냄비 뚜껑을 열며)"
  ],
  "k.e6.ut.reflect/r3-10": [
    [
      "학예회 연극처럼 인물의 대화로",
      "극"
    ],
    [
      "할머니를 그리워하는 마음을 짧은 말에 담아",
      "시"
    ],
    [
      "강아지를 처음 데려온 날의 일을 차례대로",
      "이야기"
    ]
  ],
  "k.e6.ut.reflect/r3-11": [
    "나도 전학 간 친구가 보고 싶어서 문자를 보낸 적이 있어.",
    "멀리 있어도 마음을 전할 수 있다는 걸 알고 나도 연락을 해 봐야겠어."
  ],
  "k.e6.ut.reflect/r3-12": [
    "되풀이되는 '천천히 가도 괜찮아.'라는 말"
  ],
  "k.e6.ut.reflect/r3-13": [
    "의도"
  ],
  "k.e6.ut.reflect/r3-14": [
    "인물이 주고받는 말과 행동을 눈앞에서 보듯 전할 수 있다"
  ],
  "k.e6.ut.reflect/r3-15": [
    "예전에 나는 길고양이가 무서워 피해 다녔다.",
    "어느 겨울, 추위에 떨던 새끼 고양이를 돌보며 마음이 바뀌었다.",
    "이제 나는 길고양이를 보면 먼저 물을 챙겨 준다."
  ],
  "k.e6.ut.reflect/r3-16": [
    "가기 싫어하던 마음이 떠나기 아쉬운 마음으로 바뀌었다"
  ],
  "k.e6.ut.reflect/r3-17": [
    "함께 시간을 보내며 가족의 정을 느끼는 것이 소중하다"
  ],
  "k.e6.ut.reflect/r3-18": [
    "지환이는 가까운 거리는 늘 걸어 다닌다.",
    "지환이는 장을 볼 때 장바구니를 챙긴다."
  ],
  "k.e6.ut.reflect/r3-19": [
    "겪은 일을 다시 돌아보며 내 마음을 정리할 수 있다"
  ],
  "k.e6.ut.reflect/r3-20": [
    "지문"
  ],
  "k.e6.ut.reflect/r3-21": [
    "\"한번 한 약속은 꼭 지켜야지.\""
  ],
  "k.e6.ut.reflect/r3-22": [
    "인물의 말과 행동에서 소중히 여기는 가치를 찾는다",
    "그 가치를 내 경험과 견주어 쓴다",
    "작품을 읽고 달라지고 싶은 점을 다짐으로 쓴다"
  ],
  "k.e6.ut.reflect/r3-23": [
    "전하고 싶은 것에 따라 알맞은 갈래가 다를 수 있다"
  ],
  "k.e6.ut.reflect/r3-24": [
    "해설"
  ],
  "k.e6.ut.reflect/r3-25": [
    "주인공을 보며, 친구의 말을 끝까지 듣지 않던 내 모습을 돌아보았다.",
    "앞으로는 친구 말이 끝날 때까지 기다리겠다고 다짐했다."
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

const nodeIds = ["k.e6.reflect.intent", "k.e6.reflect.life", "k.e6.reflect.genre", "k.e6.reflect.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.e6.ut.reflect");
if (!ut) throw new Error("k.e6.ut.reflect 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

/** 극본의 부분: 때·곳은 해설, 괄호 속은 지문, 나머지 말은 대사 */
const playPart = (s: string) => (/^(때|곳|해설):/.test(s) ? "해설" : /^\(.*\)$/.test(s) ? "지문" : "대사");

describe("초6 국어 성찰하며 작품 읽기 정답 (T165)", () => {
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

  it("극본 조각에서 해설·지문·대사 고르기는 형식 규칙(때·곳 / 괄호 / 나머지 말)과 맞다", () => {
    let checked = 0;
    for (const [key, p] of graded) {
      const a = p.answer;
      const m = /(해설|지문|대사)(을|를|에 해당하는 것을) 모두 골라 봐/.exec(p.prompt);
      if (a.kind !== "highlight" || !m || !a.sentences.every((s) => s.length < 40)) continue;
      const want = a.sentences.flatMap((s, i) => (playPart(s) === m[1] ? [i] : []));
      expect([...a.correct].sort((x, y) => x - y), key).toEqual(want);
      checked += 1;
    }
    expect(checked).toBeGreaterThanOrEqual(6);
  });
});
