# 초6 학습 순서 (v0.1)

2022 개정 교육과정의 일반적인 초등 수학 교과서 흐름을 따른다. 출판사에 따라 단원명이나 학기 배치는 조금 다를 수 있다.

## 초6 단원 흐름

| 순서 | 단원 | 영역 |
| --- | --- | --- |
| 1 | 분수의 나눗셈 | 수와 연산 |
| 2 | 각기둥과 각뿔 | 도형과 측정 |
| 3 | 소수의 나눗셈 | 수와 연산 |
| 4 | 비와 비율 | 변화와 관계 |
| 5 | 여러 가지 그래프 | 자료와 가능성 |
| 6 | 직육면체의 부피와 겉넓이 | 도형과 측정 |
| 7 | 분수의 나눗셈 확장 | 수와 연산 |
| 8 | 소수의 나눗셈 확장 | 수와 연산 |
| 9 | 공간과 입체 | 도형과 측정 |
| 10 | 비례식과 비례배분 | 변화와 관계 |
| 11 | 원의 넓이 | 도형과 측정 |
| 12 | 원기둥·원뿔·구 | 도형과 측정 |

## 1단원 분수의 나눗셈 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.fdiv.whole-whole | (자연수)÷(자연수)의 몫을 분수로 ✓ | m.e5.fmul.frac-whole |
| 2 | m.e6.fdiv.by-whole | (분수)÷(자연수) ✓ | 1, m.e5.fmul.mixed |
| 3 | m.e6.fdiv.by-fraction | (분수)÷(분수) ✓ | 2 |

(분수)÷(분수)는 교과서에서 보통 2학기(7. 분수의 나눗셈 확장)에서 다루지만, 이어서 배우기 좋아 1단원 노드로 먼저 만들었다(T26).

## 2단원 각기둥과 각뿔 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.solid.prism-pyramid | 각기둥과 각뿔 ✓ | m.e5.cuboid.faces |
| 2 | m.e6.solid.nets | 각기둥과 각뿔의 전개도 ✓ | m.e6.solid.prism-pyramid |


## 3단원 소수의 나눗셈 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.ddiv.dec-whole | (소수) ÷ (자연수) ✓ | m.e5.dmul.dec-whole, m.e6.fdiv.by-whole |
| 2 | m.e6.ddiv.zero | 몫에 0 이 필요한 (소수) ÷ (자연수) ✓ | 1 |
| 3 | m.e6.ddiv.whole-whole | (자연수)÷(자연수)의 몫을 소수로, 몫 어림하기 ✓ | 2, m.e6.fdiv.whole-whole |

(소수)÷(소수)는 교과서에서 2학기(소수의 나눗셈 확장)에서 다루므로 8단원 표에 있다.

## 4단원 비와 비율 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.ratio.compare | 두 수 비교하기와 비 ✓ | m.e5.rule.relation |
| 2 | m.e6.ratio.rate | 비율 ✓ | 1, m.e6.ddiv.whole-whole |
| 3 | m.e6.ratio.percent | 백분율 ✓ | 2 |

걸린 시간에 대한 간 거리, 넓이에 대한 인구, 소금물의 진하기 같은 비율 활용은 비율·백분율 노드의 실생활·응용 문제에 넣었다.

## 5단원 여러 가지 그래프 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.graph.band | 띠그래프 ✓ | m.e6.ratio.percent |
| 2 | m.e6.graph.circle | 원그래프 ✓ | 1 |
| 3 | m.e6.graph.choose | 여러 가지 그래프 비교하기 ✓ | 2, m.e5.avg.use |

띠그래프·원그래프는 새 시각 도구 `percent-graph`(kind: band·circle)로 그린다.

## 6단원 직육면체의 부피와 겉넓이 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.cuboid.surface | 직육면체의 겉넓이 ✓ | m.e5.cuboid.net, m.e5.area.rectangle |
| 2 | m.e6.cuboid.volume | 직육면체의 부피 ✓ | 1 |
| 3 | m.e6.cuboid.unit | 1 m³ 와 부피의 단위 ✓ | 2 |

## 7단원 분수의 나눗셈 확장 노드

1단원 폴더(`w01-fraction-division/`)에 함께 둔다. (분수)÷(분수) 노드(T26)는 이 두 노드 다음으로 옮긴다.

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.fdiv.same-denom | 분모가 같은 (분수)÷(분수) ✓ | m.e6.fdiv.by-whole |
| 2 | m.e6.fdiv.whole-by-frac | (자연수)÷(분수) ✓ | 1 |
| 3 | m.e6.fdiv.by-fraction | (분수)÷(분수) ✓ (T26) | 2 |

## 8단원 소수의 나눗셈 확장 노드

3단원 폴더(`w03-decimal-division/`)에 이어서 둔다.

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.ddiv.dec-dec | (소수) ÷ (소수) ✓ | m.e6.ddiv.whole-whole |
| 2 | m.e6.ddiv.whole-by-dec | (자연수) ÷ (소수) ✓ | 1 |
| 3 | m.e6.ddiv.round-remainder | 몫을 반올림하기와 나누어 주고 남는 양 ✓ | 2, m.e5.round.half |

## 9단원 공간과 입체 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.space.views | 위, 앞, 옆에서 본 모양 ✓ | m.e5.cuboid.meaning |
| 2 | m.e6.space.count | 쌓기나무의 개수 구하기 ✓ | 1 |
| 3 | m.e6.space.from-views | 앞, 옆에서 본 모양으로 쌓기나무 추리하기 ✓ | 2 |

위에서 본 모양은 기존 시각 도구 `grid-figure` 의 칸 글자(labels)로 층수를 쓴다.

## 10단원 비례식과 비례배분 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.prop.ratio-property | 비의 성질과 간단한 자연수의 비 ✓ | m.e6.ratio.rate, m.e5.frac.simplify |
| 2 | m.e6.prop.proportion | 비례식과 비례식의 성질 ✓ | 1 |
| 3 | m.e6.prop.distribute | 비례배분 ✓ | 2 |

## 11단원 원의 넓이 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.circle.circumference | 원주와 원주율 ✓ | m.e5.area.perimeter, m.e6.ddiv.dec-dec |
| 2 | m.e6.circle.area | 원의 넓이 ✓ | 1, m.e5.area.rectangle |
| 3 | m.e6.circle.composite | 원을 이용한 여러 가지 넓이 ✓ | 2 |

## 12단원 원기둥, 원뿔, 구 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e6.round.cylinder | 원기둥과 원기둥의 전개도 ✓ | m.e6.solid.prism-pyramid, m.e6.circle.circumference |
| 2 | m.e6.round.cone-sphere | 원뿔과 구 ✓ | 1 |

원기둥의 부피·겉넓이 공식, 원뿔·구의 부피는 중학교 과정이라 넣지 않았다.
