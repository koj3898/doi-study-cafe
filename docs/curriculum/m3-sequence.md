# 중3 학습 순서 (v0.1)

2022 개정 교육과정(중학교 1~3학년군)의 일반적인 중3 교과서 흐름을 따른다. 출판사에 따라 단원명과 학기 배치는 조금 다를 수 있다.

## 중3 단원 흐름

| 순서 | 단원 | 영역 | 폴더 |
| --- | --- | --- | --- |
| 1 | 제곱근과 실수 | 수와 연산 | `w01-roots-real` |
| 2 | 다항식의 곱셈과 인수분해 | 변화와 관계 | `w02-polynomial-factor` |
| 3 | 이차방정식 | 변화와 관계 | `w03-quadratic-equations` |
| 4 | 이차함수 | 변화와 관계 | `w04-quadratic-functions` |
| 5 | 삼각비 | 도형과 측정 | `w05-trigonometry` |
| 6 | 원의 성질 | 도형과 측정 | `w06-circle` |
| 7 | 대푯값과 산포도 | 자료와 가능성 | `w07-dispersion` |
| 8 | 상관관계 | 자료와 가능성 | `w08-correlation` |

- 노드 ID는 `m.m3.<주제>.<이름>` 형식이다.
- 음수 답은 `signed: true` 입력을 사용한다.

## 1단원 제곱근과 실수

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.root.meaning | 제곱근의 뜻과 성질 | m.m2.pyth.theorem |
| 2 | m.m3.root.real | 무리수와 실수 | 1, m.m2.rational.decimal |
| 3 | m.m3.root.calc | 근호를 포함한 식의 계산 | 1, m.m2.expr.mixed |

## 2단원 다항식의 곱셈과 인수분해

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.poly.multiply | 다항식의 곱셈 | m.m2.expr.polynomial |
| 2 | m.m3.poly.identities | 곱셈 공식 | 1 |
| 3 | m.m3.poly.factor | 인수분해 | 2, m.m1.prime.factorize |
| 4 | m.m3.poly.factor-apply | 인수분해의 활용 | 3 |

## 3단원 이차방정식

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.quad.meaning | 이차방정식과 그 해 | m.m1.eq.meaning, m.m3.poly.factor |
| 2 | m.m3.quad.solve | 이차방정식의 풀이 | 1, m.m3.root.calc |
| 3 | m.m3.quad.apply | 이차방정식의 활용 | 2 |

## 4단원 이차함수

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.qfunc.meaning | 이차함수의 뜻 | m.m2.func.meaning |
| 2 | m.m3.qfunc.graph | y=ax²의 그래프 | 1, m.m1.coord.plane |
| 3 | m.m3.qfunc.transform | 이차함수 그래프의 이동 | 2, m.m3.poly.identities |
| 4 | m.m3.qfunc.expression | 이차함수의 식 구하기 | 3 |

## 5단원 삼각비

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.trig.meaning | 삼각비의 뜻 | m.m2.sim.triangle, m.m2.pyth.theorem |
| 2 | m.m3.trig.values | 삼각비의 값 | 1, m.m3.root.calc |
| 3 | m.m3.trig.apply | 삼각비의 활용 | 2 |

## 6단원 원의 성질

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.circle.chord | 원의 현 | m.m2.tri.center |
| 2 | m.m3.circle.angle | 원주각 | 1, m.m1.circle.sector |
| 3 | m.m3.circle.tangent | 원의 접선 | 1, m.m2.pyth.theorem |
| 4 | m.m3.circle.apply | 원의 성질 활용 | 2, 3 |

## 7단원 대푯값과 산포도

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.stat.representative | 중앙값과 최빈값 | m.m1.stat.average |
| 2 | m.m3.stat.deviation | 편차와 분산 | 1, m.m3.root.meaning |
| 3 | m.m3.stat.standard | 표준편차 | 2, m.m3.root.calc |
| 4 | m.m3.stat.compare | 자료의 분포 비교 | 1, 3 |
| 5 | m.m3.stat.boxplot | 상자그림 ([9수04-08], T268) | 1 |

## 8단원 상관관계

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m3.corr.scatter | 산점도 | m.m1.coord.plane, m.m3.stat.compare |
| 2 | m.m3.corr.relation | 상관관계 | 1 |
| 3 | m.m3.corr.interpret | 상관관계의 해석 | 2 |
