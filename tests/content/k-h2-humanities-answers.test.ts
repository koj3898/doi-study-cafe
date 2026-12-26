import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고2 국어(독서와 작문) 8단원 인문·예술과 사회·문화 글 (T436) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답은 받아 주는 답 목록 전체를 비교한다.
 * 정답 글 자체(인문 글의 개념 정의·관점 비교·성찰, 예술 감상의 형식·내용·맥락과 기술-분석-해석-판단, 사회·역사 글의 사실과 해석·시대 맥락·업적과 한계)는 2022 개정 성취기준 12독작01-07·08과 독서·작문 교과의 일반적 설명으로 검토했다. 칼럼·해설·감상문·가상 역사 해설은 모두 새로 지은 글이고, 그림·곡·인물 '한결'은 지어낸 것이다.
 */
const EXPECTED: Record<string, unknown> = {
  "k.h2.humanities.humanities/c1": [
    "인간의 삶과 가치"
  ],
  "k.h2.humanities.humanities/c2": [
    "글에서 그 개념이 어떤 뜻인지 파악한다"
  ],
  "k.h2.humanities.humanities/c3": [
    "성찰",
    "반성"
  ],
  "k.h2.humanities.humanities/p1": [
    [
      "[나]",
      "핵심 개념을 필자의 뜻으로 정의한다"
    ],
    [
      "[다]",
      "경험 사례로 생각을 뒷받침한다"
    ],
    [
      "[라]",
      "예상되는 반론을 인정하며 생각을 다듬는다"
    ]
  ],
  "k.h2.humanities.humanities/p2": [
    "한 가지 일에 마음을 다해 머무는 태도"
  ],
  "k.h2.humanities.humanities/r1": [
    "행복을 얻음에서 찾는지, 과정에서 찾는지"
  ],
  "k.h2.humanities.humanities/r2": [
    "[다] 앞의 관점은 행복을 분명하게 느끼게 해 주지만, 얻고 나면 금세 또 다른 것을 원하게 된다는 한계가 지적된다. 뒤의 관점은 오래가는 만족을 말하지만, 과정이 힘들 때는 행복을 느끼기 어렵다는 반론도 있다."
  ],
  "k.h2.humanities.humanities/r3": [
    "내 경험에 비추어 나의 생각을 정리한다"
  ],
  "k.h2.humanities.humanities/a1": [
    "친구와 다툰 뒤 사과하며, 진심은 말에 행동이 따를 때 전해짐을 깨달았다",
    "그 일 뒤로 나는 '미안해'라는 말의 무게를 다시 생각한다"
  ],
  "k.h2.humanities.humanities/a2": [
    "필자의 주장은 어떤 근거로 뒷받침되는가?"
  ],
  "k.h2.humanities.humanities/a3": [
    "남에게 해를 주지 않는 범위의 선택이 자유다"
  ],
  "k.h2.humanities.humanities/a4": [
    "글의 핵심 개념과 필자의 관점을 파악한다",
    "글의 생각을 나의 경험에 비추어 본다",
    "경험에서 얻은 나의 생각을 글로 정리한다"
  ],
  "k.h2.humanities.humanities/a5": [
    "정의",
    "개념 정의"
  ],
  "k.h2.humanities.humanities/d1": [
    "자기 생각과 따져 봄이 드러나지 않는다"
  ],
  "k.h2.humanities.humanities/d2": [
    "삶의 의미와 가치를 스스로 묻게 해서"
  ],
  "k.h2.humanities.humanities/g1-1": [
    [
      "핵심 개념 파악",
      "글에서 낱말이 어떤 뜻인지 찾는다"
    ],
    [
      "관점 비교",
      "같은 주제를 다르게 보는 생각과 견준다"
    ],
    [
      "성찰",
      "글의 생각을 내 삶에 비추어 본다"
    ]
  ],
  "k.h2.humanities.humanities/g1-2": [
    "개념의 뜻을 분명히 정하려고"
  ],
  "k.h2.humanities.humanities/g1-3": [
    "관점",
    "관점 비교",
    "시각"
  ],
  "k.h2.humanities.humanities/g2-1": [
    "비교가 성장을 돕는 경우는 없을까?"
  ],
  "k.h2.humanities.humanities/g2-2": [
    "할머니의 손을 잡으며 시간이 사람을 어떻게 바꾸는지 생각했다",
    "그날 이후 나는 나이 든다는 것을 두려움보다 이해로 바라본다"
  ],
  "k.h2.humanities.humanities/g2-3": [
    "두 관점이 비추는 서로 다른 면을 함께 본다"
  ],
  "k.h2.humanities.humanities/g3-1": [
    "경험에서 얻은 생각을 앞으로의 삶과 잇는다"
  ],
  "k.h2.humanities.humanities/g3-2": [
    "다루려는 개념의 뜻을 나의 말로 정한다",
    "그 정의를 보여 주는 경험이나 예를 든다",
    "앞의 예에 비추어 예상되는 반론을 다룬다"
  ],
  "k.h2.humanities.humanities/g3-3": [
    "새 신발보다 친구와 걸은 길이 오래 남았다"
  ],
  "k.h2.humanities.art/c1": [
    "형식"
  ],
  "k.h2.humanities.art/c2": [
    "기술"
  ],
  "k.h2.humanities.art/c3": [
    "판단",
    "평가"
  ],
  "k.h2.humanities.art/p1": [
    [
      "[가]",
      "기술"
    ],
    [
      "[나]",
      "분석"
    ],
    [
      "[다]",
      "해석"
    ]
  ],
  "k.h2.humanities.art/p2": [
    "색의 대비로 기다림의 정서를 전한다"
  ],
  "k.h2.humanities.art/r1": [
    "해석"
  ],
  "k.h2.humanities.art/r2": [
    "[라] 이 곡은 단순한 선율을 되풀이하며 비 오는 날의 고요함을 생생하게 그려 낸다. 다만 끝부분이 갑자기 끝나 여운이 짧게 느껴졌다."
  ],
  "k.h2.humanities.art/r3": [
    "아쉬운 점도 근거로 밝힌 균형 있는 판단이다"
  ],
  "k.h2.humanities.art/a1": [
    "붉은색과 푸른색이 강하게 맞선다",
    "사선 구도로 움직임이 느껴진다"
  ],
  "k.h2.humanities.art/a2": [
    "무엇이 왜 좋았는지 근거를 들어 봐"
  ],
  "k.h2.humanities.art/a3": [
    "근거가 있다면 해석은 여러 가지일 수 있다"
  ],
  "k.h2.humanities.art/a4": [
    "보이는 것을 있는 그대로 기술한다",
    "형식 요소를 분석한다",
    "작품의 의미를 해석한다",
    "근거를 들어 가치를 판단한다"
  ],
  "k.h2.humanities.art/a5": [
    "맥락",
    "배경"
  ],
  "k.h2.humanities.art/d1": [
    "의미를 더 깊이 이해할 수 있어서"
  ],
  "k.h2.humanities.art/d2": [
    "작품 자체의 근거 없이 이름으로만 판단했다"
  ],
  "k.h2.humanities.art/g1-1": [
    [
      "기술",
      "노인이 창가 의자에 앉아 있다"
    ],
    [
      "분석",
      "어두운 실내와 밝은 바깥이 대비된다"
    ],
    [
      "해석",
      "기다림의 정서를 보여 준다"
    ]
  ],
  "k.h2.humanities.art/g1-2": [
    "리듬과 음의 높낮이"
  ],
  "k.h2.humanities.art/g1-3": [
    "해석"
  ],
  "k.h2.humanities.art/g2-1": [
    "앞은 기술, 뒤는 해석이다"
  ],
  "k.h2.humanities.art/g2-2": [
    "'색이 단순해 오히려 주제가 또렷하게 보인다'",
    "'되풀이되는 리듬이 긴장감을 쌓아 결말을 돋보이게 한다'"
  ],
  "k.h2.humanities.art/g2-3": [
    "원과 흩어짐이 엇갈리며 리듬을 만든다"
  ],
  "k.h2.humanities.art/g3-1": [
    "어둡게 느낀 근거(색, 빛, 구도)를 밝힌다"
  ],
  "k.h2.humanities.art/g3-2": [
    "작품을 먼저 있는 그대로 감상한다",
    "작가와 시대에 대한 자료를 찾아 읽는다",
    "찾은 맥락에 비추어 처음 감상을 다시 해석한다"
  ],
  "k.h2.humanities.art/g3-3": [
    "형식이 내용에 주는 효과"
  ],
  "k.h2.humanities.art/g4-1": [
    "산만해 보이지만 생동감을 준다고도 볼 수 있다"
  ],
  "k.h2.humanities.art/g4-2": [
    "'전쟁이 끝난 직후에 그려져 폐허 속 희망을 담았다고 볼 수 있다'",
    "'작가가 고향을 떠난 해의 작품이라 그리움이 짙게 배어 있다'"
  ],
  "k.h2.humanities.art/g4-3": [
    "만들어진 과정이 감상에 어떤 의미를 주는가"
  ],
  "k.h2.humanities.society/c1": [
    "사실"
  ],
  "k.h2.humanities.society/c2": [
    "그 시대의 상황과 맥락에서 이해한다"
  ],
  "k.h2.humanities.society/c3": [
    "통계",
    "통계 자료",
    "수치"
  ],
  "k.h2.humanities.society/p1": [
    [
      "[가]",
      "사실 기록"
    ],
    [
      "[다]",
      "서로 다른 평가"
    ],
    [
      "[라]",
      "시대 맥락을 살피자는 제안"
    ]
  ],
  "k.h2.humanities.society/p2": [
    "한 인물의 업적과 한계를 함께 보여 주려고"
  ],
  "k.h2.humanities.society/r1": [
    "조사 결과를 전한 사실"
  ],
  "k.h2.humanities.society/r2": [
    "[다] 다른 이들은 혼자만의 시간을 존중하는 문화가 자리 잡은 것으로 본다. 1인 가구가 늘고 사람마다 일하는 시간이 달라진 것도 까닭으로 든다."
  ],
  "k.h2.humanities.society/r3": [
    "두 관점을 소개하고 근거와 함께 내 생각을 쓴다"
  ],
  "k.h2.humanities.society/a1": [
    "'이 법은 시대를 앞선 결정이었다'",
    "'그 개혁은 백성의 삶을 크게 바꾼 전환점이었다'"
  ],
  "k.h2.humanities.society/a2": [
    "당시 제도를 살피고 오늘의 시각과도 견준다"
  ],
  "k.h2.humanities.society/a3": [
    "스마트폰으로 대화의 방식이 바뀌었을 뿐이다"
  ],
  "k.h2.humanities.society/a4": [
    "인물의 행적을 사실 중심으로 정리한다",
    "인물에 대한 서로 다른 평가를 견준다",
    "시대 맥락을 고려해 나의 평가를 근거와 함께 쓴다"
  ],
  "k.h2.humanities.society/a5": [
    "사실"
  ],
  "k.h2.humanities.society/d1": [
    "해석은 관점에 따라 달라질 수 있어서"
  ],
  "k.h2.humanities.society/d2": [
    "여러 원인이 얽힌 현상을 단순하게 본다"
  ],
  "k.h2.humanities.society/g1-1": [
    [
      "사실 확인",
      "언제, 어디서, 무엇이 있었는지 정리한다"
    ],
    [
      "맥락 고려",
      "그 시대의 상황 속에서 이해한다"
    ],
    [
      "관점 비교",
      "서로 다른 평가를 견준다"
    ]
  ],
  "k.h2.humanities.society/g1-2": [
    "훌륭한 왕이다"
  ],
  "k.h2.humanities.society/g1-3": [
    "맥락",
    "시대적 맥락",
    "배경",
    "상황"
  ],
  "k.h2.humanities.society/g2-1": [
    "당시의 지식과 상황을 고려하지 않았다"
  ],
  "k.h2.humanities.society/g2-2": [
    "공공 기관의 연도별 독서 실태 조사",
    "여러 학교 사서 교사들과의 면담 기록"
  ],
  "k.h2.humanities.society/g2-3": [
    "관점에 따라 같은 현상의 다른 면이 보인다"
  ],
  "k.h2.humanities.society/g3-1": [
    "근거를 들어 업적과 한계를 함께 밝힌다"
  ],
  "k.h2.humanities.society/g3-2": [
    "현상을 보여 주는 사실과 자료를 제시한다",
    "현상에 대한 두 가지 관점을 소개한다",
    "두 관점을 견주어 근거와 함께 나의 관점을 밝힌다"
  ],
  "k.h2.humanities.society/g3-3": [
    "당시 신문의 처지와 관점도 함께 따진다"
  ],
  "k.h2.humanities.theme/c1": [
    "소장 기관이 오랫동안 잘 보존해 왔다"
  ],
  "k.h2.humanities.theme/c2": [
    "장기 대여",
    "대여",
    "공동 연구",
    "공동 전시",
    "공동 연구와 전시",
    "디지털 복원",
    "디지털"
  ],
  "k.h2.humanities.theme/p1": [
    "원래 자리로 돌려받을지, 하나씩 따져 볼지"
  ],
  "k.h2.humanities.theme/p2": [
    [
      "서윤",
      "원래 자리에서 느끼는 의미"
    ],
    [
      "지호",
      "옮겨진 과정과 보존해 온 노력"
    ]
  ],
  "k.h2.humanities.theme/r1": [
    "신중하자는 쪽은 소장 기관이 오랫동안 보존해 왔고 더 많은 사람이 볼 수 있다는 점, 옮겨진 과정을 법적으로 밝히기 어려운 경우도 있다는 점을 든다.",
    "최근에는 반환과 함께 장기 대여, 공동 연구와 전시, 디지털 복원 같은 여러 방법도 논의되고 있다."
  ],
  "k.h2.humanities.theme/r2": [
    "반환 말고도 여러 방법이 함께 논의된다"
  ],
  "k.h2.ut.humanities/r1-01": [
    "인문"
  ],
  "k.h2.ut.humanities/r1-02": [
    "기술"
  ],
  "k.h2.ut.humanities/r1-03": [
    "사실"
  ],
  "k.h2.ut.humanities/r1-04": [
    "분석"
  ],
  "k.h2.ut.humanities/r1-05": [
    "생각을 여러 면에서 넓히려고"
  ],
  "k.h2.ut.humanities/r1-06": [
    "형식"
  ],
  "k.h2.ut.humanities/r1-07": [
    "그 시대의 맥락을 놓친다"
  ],
  "k.h2.ut.humanities/r1-08": [
    "해석",
    "평가"
  ],
  "k.h2.ut.humanities/r1-09": [
    "'한쪽에서 든 빛으로 인물의 고독을 살린 점이 뛰어나다'",
    "'짧은 대사와 긴 침묵의 엇갈림이 긴장을 살려 돋보인다'"
  ],
  "k.h2.ut.humanities/r1-10": [
    "두 관점을 견주어 현상의 여러 면을 본다"
  ],
  "k.h2.ut.humanities/r1-11": [
    "생각이 다른 친구와 다툰 일을 돌아봤다"
  ],
  "k.h2.ut.humanities/r1-12": [
    "필자가 그 개념을 어떻게 정의했는지 찾는다",
    "정의를 뒷받침하는 예와 근거를 살핀다",
    "그 정의를 나의 경험과 견주어 따져 본다"
  ],
  "k.h2.ut.humanities/r1-13": [
    "그 개혁은 시대를 앞선 것이었다"
  ],
  "k.h2.ut.humanities/r1-14": [
    "가치",
    "가치관"
  ],
  "k.h2.ut.humanities/r1-15": [
    "매끈한 곡선이 시선을 위로 이끈다"
  ],
  "k.h2.ut.humanities/r1-16": [
    "오늘의 기준만으로 섣불리 단정하지 않으려고"
  ],
  "k.h2.ut.humanities/r1-17": [
    "슬프게 느낀 까닭을 선율과 리듬으로 밝힌다"
  ],
  "k.h2.ut.humanities/r1-18": [
    [
      "인문",
      "삶의 의미와 가치를 묻는다"
    ],
    [
      "예술",
      "작품의 형식과 내용을 감상한다"
    ],
    [
      "사회·문화",
      "현상의 원인과 영향을 살핀다"
    ]
  ],
  "k.h2.ut.humanities/r1-19": [
    "일자리를 잃은 사람들의 기록"
  ],
  "k.h2.ut.humanities/r1-20": [
    "'쓸모'의 뜻에 따라 달라지지 않을까?"
  ],
  "k.h2.ut.humanities/r1-21": [
    "같은 형식 요소도 해석이 달라질 수 있다"
  ],
  "k.h2.ut.humanities/r1-22": [
    "'그는 세금을 줄였지만, 그 부담은 다른 계층에 옮겨 갔다'",
    "'당시 전쟁 상황을 고려하면 그의 선택은 이해할 만한 면이 있다'"
  ],
  "k.h2.ut.humanities/r1-23": [
    "여러 원인을 하나로 줄여 버렸다"
  ],
  "k.h2.ut.humanities/r1-24": [
    "①은 기술이다",
    "②는 분석이다",
    "④는 판단이다"
  ],
  "k.h2.ut.humanities/r1-25": [
    "관점을 파악하고 근거를 들어 내 생각을 쓴다"
  ],
  "k.h2.ut.humanities/r2-01": [
    "읽은 생각과 나의 경험을 엮는 것"
  ],
  "k.h2.ut.humanities/r2-02": [
    "해석"
  ],
  "k.h2.ut.humanities/r2-03": [
    "'그 성은 돌로 쌓았다'"
  ],
  "k.h2.ut.humanities/r2-04": [
    "관점",
    "시각",
    "입장"
  ],
  "k.h2.ut.humanities/r2-05": [
    "같은 주제를 여러 면에서 생각하려고"
  ],
  "k.h2.ut.humanities/r2-06": [
    "작가가 살던 시대"
  ],
  "k.h2.ut.humanities/r2-07": [
    "현상을 보는 여러 관점을 함께 살핀다"
  ],
  "k.h2.ut.humanities/r2-08": [
    "기술",
    "묘사"
  ],
  "k.h2.ut.humanities/r2-09": [
    "넘어진 아이를 일으켜 준 낯선 어른을 보며 친절이 사람을 잇는 끈이라고 느꼈다",
    "그 뒤로 나도 작은 도움을 망설이지 않으려 한다"
  ],
  "k.h2.ut.humanities/r2-10": [
    "불편함을 주어 생각하게 하는 것도 예술이다"
  ],
  "k.h2.ut.humanities/r2-11": [
    "다른 원인이나 근거 자료는 없는지"
  ],
  "k.h2.ut.humanities/r2-12": [
    "인물의 행적을 사실 중심으로 확인한다",
    "인물에 대한 서로 다른 평가를 견준다",
    "시대 맥락을 고려해 나의 평가를 쓴다"
  ],
  "k.h2.ut.humanities/r2-13": [
    "전통 혼례가 지닌 공동체의 의미"
  ],
  "k.h2.ut.humanities/r2-14": [
    "한계",
    "단점",
    "과오"
  ],
  "k.h2.ut.humanities/r2-15": [
    "분석"
  ],
  "k.h2.ut.humanities/r2-16": [
    "성공을 다른 기준으로 볼 수도 있다"
  ],
  "k.h2.ut.humanities/r2-17": [
    "작품의 분위기를 맥락으로 이해하게 한다"
  ],
  "k.h2.ut.humanities/r2-18": [
    [
      "기술",
      "곡은 북소리 하나로 시작한다"
    ],
    [
      "분석",
      "북소리가 점점 빨라지며 다른 악기가 하나씩 더해진다"
    ],
    [
      "판단",
      "쌓아 가는 짜임 덕분에 마지막 합주가 힘 있게 들린다"
    ]
  ],
  "k.h2.ut.humanities/r2-19": [
    "'비율이 늘었다'는 사실, '외로운 사회'는 해석"
  ],
  "k.h2.ut.humanities/r2-20": [
    "각자 근거가 된 장면을 들어 이야기한다"
  ],
  "k.h2.ut.humanities/r2-21": [
    "쓴 사람과 목적을 견주어 따진다"
  ],
  "k.h2.ut.humanities/r2-22": [
    "발표 전 손이 떨렸지만 끝까지 말한 날이 떠올랐다",
    "두려움을 없애려 애쓰기보다 안고 가는 법을 배우고 싶다"
  ],
  "k.h2.ut.humanities/r2-23": [
    "의도와 맥락을 살피고 근거를 들어 평가한다"
  ],
  "k.h2.ut.humanities/r2-24": [
    "①은 사실이다",
    "②는 해석이다",
    "③은 인물의 한계를 보여 준다"
  ],
  "k.h2.ut.humanities/r2-25": [
    "성을 쌓은 사실을 밝히고, 평가가 갈림을 소개한다"
  ],
  "k.h2.ut.humanities/r3-01": [
    "다른 관점과 견주어 본다"
  ],
  "k.h2.ut.humanities/r3-02": [
    "판단"
  ],
  "k.h2.ut.humanities/r3-03": [
    "사회 현상의 원인과 영향"
  ],
  "k.h2.ut.humanities/r3-04": [
    "형식"
  ],
  "k.h2.ut.humanities/r3-05": [
    "경험에서 얻은 생각을 함께 밝힌다"
  ],
  "k.h2.ut.humanities/r3-06": [
    "작품 속 근거"
  ],
  "k.h2.ut.humanities/r3-07": [
    "'그 조약은 굴욕적이었다'"
  ],
  "k.h2.ut.humanities/r3-08": [
    "업적",
    "공적",
    "공로"
  ],
  "k.h2.ut.humanities/r3-09": [
    "'짧은 음과 긴 음이 번갈아 나와 걸음걸이 같은 리듬을 만든다'",
    "'밝은 색과 어두운 색이 대각선으로 나뉘어 긴장을 만든다'"
  ],
  "k.h2.ut.humanities/r3-10": [
    "행복의 뜻에 따라 달라지지 않을까?"
  ],
  "k.h2.ut.humanities/r3-11": [
    "그 문화가 주민에게 주는 의미를 놓쳤다"
  ],
  "k.h2.ut.humanities/r3-12": [
    "사실과 해석이 섞인 문장을 찾는다",
    "찾은 해석 문장마다 근거를 보탠다",
    "근거를 보탠 뒤 다른 관점을 한 문단 더한다"
  ],
  "k.h2.ut.humanities/r3-13": [
    "업적과 함께 그 대가도 보려 한다"
  ],
  "k.h2.ut.humanities/r3-14": [
    "맥락"
  ],
  "k.h2.ut.humanities/r3-15": [
    "모르는 걸 숨기던 나를 돌아봤다"
  ],
  "k.h2.ut.humanities/r3-16": [
    "오랜 정성이 담긴 건축물이다"
  ],
  "k.h2.ut.humanities/r3-17": [
    "기술·분석·해석 뒤 근거 있게 판단한다"
  ],
  "k.h2.ut.humanities/r3-18": [
    [
      "연도별 인구 조사 결과",
      "사실을 보여 주는 통계"
    ],
    [
      "'이 마을은 활기를 잃었다'",
      "관점이 담긴 해석"
    ],
    [
      "당시 사람이 쓴 일기",
      "그 시대의 생활을 보여 주는 자료"
    ]
  ],
  "k.h2.ut.humanities/r3-19": [
    "그 시대의 맥락과 형식을 고려하지 않았다"
  ],
  "k.h2.ut.humanities/r3-20": [
    "공공 기관의 조사 결과"
  ],
  "k.h2.ut.humanities/r3-21": [
    "기록자의 처지와 시대가 준 영향을 따진다"
  ],
  "k.h2.ut.humanities/r3-22": [
    "'요즘 유행하는 화풍이 아니라 별로다'",
    "'작가가 유명하지 않으니 수준이 낮다'"
  ],
  "k.h2.ut.humanities/r3-23": [
    "이기적이지 않은 사례를 들어 따진다"
  ],
  "k.h2.ut.humanities/r3-24": [
    "①은 기술이다",
    "②는 분석이다",
    "③은 해석이다"
  ],
  "k.h2.ut.humanities/r3-25": [
    "읽은 관점을 내 경험에 비추어 생각을 세운다"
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

const nodeIds = ["k.h2.humanities.humanities", "k.h2.humanities.art", "k.h2.humanities.society", "k.h2.humanities.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("k.h2.ut.humanities");
if (!ut) throw new Error("k.h2.ut.humanities 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고2 국어(독서와 작문) 8단원 인문·예술과 사회·문화 글 (T436) 정답", () => {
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
