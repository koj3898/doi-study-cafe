# 중1 학습 순서 (v0.1)

2022 개정 교육과정(중학교 1~3학년군)의 일반적인 중1 교과서 흐름을 따른다. 출판사에 따라 단원명, 단원을 나누는 방법, 학기 배치가 조금 다를 수 있다.

## 중1 단원 흐름

| 순서 | 단원 | 영역 | 폴더 |
| --- | --- | --- | --- |
| 1 | 소인수분해 | 수와 연산 | `w01-prime-factorization` |
| 2 | 정수와 유리수 | 수와 연산 | `w02-integers-rationals` |
| 3 | 문자의 사용과 식의 계산 | 변화와 관계 | `w03-expressions` |
| 4 | 일차방정식 | 변화와 관계 | `w04-linear-equations` |
| 5 | 좌표평면과 그래프 | 변화와 관계 | `w05-coordinates-graphs` |
| 6 | 기본 도형 | 도형과 측정 | `w06-basic-figures` |
| 7 | 작도와 합동 | 도형과 측정 | `w07-construction-congruence` |
| 8 | 평면도형의 성질 | 도형과 측정 | `w08-plane-figures` |
| 9 | 입체도형의 성질 | 도형과 측정 | `w09-solid-figures` |
| 10 | 자료의 정리와 해석 | 자료와 가능성 | `w10-data` |

- 노드 ID 는 `m.m1.<주제>.<이름>` 형식이다.
- 중1 노드는 초6까지의 노드를 선수 노드로 잇는다(예: 소인수분해 ← 초5 약수와 배수).
- 대푯값(평균·중앙값·최빈값)은 2022 개정 성취기준 [9수04-01] 에 따라 중1 10단원에서 다룬다(확인 2026-12-13).

## 1단원 소인수분해 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.prime.prime-composite | 소수와 합성수 | m.e5.divisor.meaning |
| 2 | m.m1.prime.factorize | 거듭제곱과 소인수분해 | 1, m.e5.mixed.mul-div |
| 3 | m.m1.prime.divisors | 소인수분해를 이용해 약수 구하기 | 2, m.e5.divisor.relation |
| 4 | m.m1.prime.gcd-lcm | 소인수분해를 이용한 최대공약수와 최소공배수 | 2, m.e5.divisor.gcd, m.e5.multiple.lcm |

> `[9수01-02]` 적용 시 고려 사항에 따라 정규 단계와 단원 평가 기본·응용 수준에서는 생활 활용 문제를 다루지 않는다. 나누어 주기·주기·타일 등의 맥락은 선택 심화 또는 영재 확장으로만 제공한다(T269).

## 2단원 정수와 유리수 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.int.meaning | 양수와 음수, 정수와 유리수 | m.e5.frac.compare |
| 2 | m.m1.int.order | 수직선과 절댓값, 수의 대소 관계 | 1 |
| 3 | m.m1.int.add-sub | 정수와 유리수의 덧셈과 뺄셈 | 2 |
| 4 | m.m1.int.mul-div | 정수와 유리수의 곱셈과 나눗셈 | 3, m.e6.fdiv.by-fraction |
| 5 | m.m1.int.mixed | 정수와 유리수의 혼합 계산 | 4, m.e5.mixed.all |

음수가 답이 될 수 있는 수·분수 문제는 답에 `signed: true` 를 달아 입력칸에 부호(+/−) 버튼을 보여 준다. 답이 양수인 문제에도 같은 단원이면 달아 부호 버튼이 정답의 부호를 알려 주지 않게 한다.

## 3단원 문자의 사용과 식 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.expr.letters | 문자를 사용한 식 | m.e5.rule.expression |
| 2 | m.m1.expr.value | 식의 값 | 1, m.m1.int.mixed |
| 3 | m.m1.expr.terms | 다항식과 일차식 | 1 |
| 4 | m.m1.expr.linear-calc | 일차식의 계산 | 3, m.m1.int.mixed |

## 4단원 일차방정식 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.eq.meaning | 방정식과 항등식 | m.m1.expr.value |
| 2 | m.m1.eq.properties | 등식의 성질 | 1 |
| 3 | m.m1.eq.solve | 일차방정식의 풀이 | 2, m.m1.expr.linear-calc |
| 4 | m.m1.eq.apply | 일차방정식의 활용 | 3 |

## 5단원 좌표평면과 그래프 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.coord.plane | 순서쌍과 좌표 | m.m1.int.order |
| 2 | m.m1.coord.graph | 그래프와 그 해석 | 1, m.e5.rule.relation |
| 3 | m.m1.coord.direct | 정비례 관계와 그래프 | 1, m.e6.prop.proportion |
| 4 | m.m1.coord.inverse | 반비례 관계와 그래프 | 3 |

좌표평면 그림은 시각 도구 `coord-plane` 으로 그린다(점·꺾은선·정비례/반비례 곡선, 생활 그래프는 축 이름과 눈금 간격).

## 6단원 기본 도형 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.fig.basics | 점, 선, 면 | m.e6.solid.prism-pyramid |
| 2 | m.m1.fig.angles | 각과 맞꼭지각, 수직과 수선 | 1 |
| 3 | m.m1.fig.position | 위치 관계 | 2 |
| 4 | m.m1.fig.parallel | 동위각과 엇각, 평행선의 성질 | 2 |

도형 그림은 `coord-plane` 에 `grid: false, axes: false` 와 `texts`(각의 크기·직선 이름)를 써서 그린다. 공간 도형은 그림 대신 꼭짓점 이름 약속을 문장에 쓴다(예: 직육면체 ABCD-EFGH, A 아래 E).

## 7단원 작도와 합동 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.cong.construct | 간단한 도형의 작도 | m.m1.fig.angles |
| 2 | m.m1.cong.triangle | 삼각형의 작도 | 1 |
| 3 | m.m1.cong.congruence | 삼각형의 합동 조건 | 2, m.e5.sym.congruent-parts |

## 8단원 평면도형의 성질 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.poly.diagonal | 다각형과 대각선 | m.m1.fig.basics |
| 2 | m.m1.poly.angles | 다각형의 내각과 외각 | 1, m.m1.fig.parallel |
| 3 | m.m1.circle.sector | 원과 부채꼴 | m.e6.circle.area |
| 4 | m.m1.circle.measure | 부채꼴의 호의 길이와 넓이 | 3 |

π 가 들어간 답은 "□π 에서 □" 처럼 π 앞의 수만 답하게 한다.

## 9단원 입체도형의 성질 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.solid.polyhedron | 다면체 | m.m1.fig.basics, m.e6.solid.prism-pyramid |
| 2 | m.m1.solid.rotation | 회전체 | m.e6.round.cone-sphere |
| 3 | m.m1.solid.prism-measure | 기둥의 겉넓이와 부피 | m.m1.circle.measure, m.e6.cuboid.volume |
| 4 | m.m1.solid.pyramid-sphere | 뿔과 구의 겉넓이와 부피 | 3, 2 |

## 10단원 자료의 정리와 해석 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.stat.average | 대푯값 | m.e5.avg.use |
| 2 | m.m1.stat.stem-leaf | 줄기와 잎 그림과 도수분포표 | 1 |
| 3 | m.m1.stat.histogram | 히스토그램과 도수분포다각형 | 2 |
| 4 | m.m1.stat.relative | 상대도수와 그 그래프 | 3, m.e6.ratio.percent |
| 5 | m.m1.stat.inquiry | 통계적 탐구와 공학 도구 ([9수04-04], T271) | 1, 4 |

대푯값은 2022 개정에서 중1 로 옮겨졌다. 표는 문장 속 KaTeX `array`, 히스토그램은 `coord-plane` 막대로 그린다.
