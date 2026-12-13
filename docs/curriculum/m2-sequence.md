# 중2 학습 순서 (v0.1)

2022 개정 교육과정(중학교 1~3학년군)의 일반적인 중2 교과서 흐름을 따른다. 출판사에 따라 단원명과 학기 배치는 조금 다를 수 있다.

## 중2 단원 흐름

| 순서 | 단원 | 영역 | 폴더 |
| --- | --- | --- | --- |
| 1 | 유리수와 순환소수 | 수와 연산 | `w01-rational-decimals` |
| 2 | 식의 계산 | 변화와 관계 | `w02-expression-calc` |
| 3 | 일차부등식 | 변화와 관계 | `w03-inequalities` |
| 4 | 연립일차방정식 | 변화와 관계 | `w04-systems` |
| 5 | 일차함수 | 변화와 관계 | `w05-linear-functions` |
| 6 | 삼각형과 사각형의 성질 | 도형과 측정 | `w06-triangle-quadrilateral` |
| 7 | 도형의 닮음 | 도형과 측정 | `w07-similarity` |
| 8 | 피타고라스 정리 | 도형과 측정 | `w08-pythagorean` |
| 9 | 경우의 수와 확률 | 자료와 가능성 | `w09-probability` |
| 10 | 자료의 산포와 상관관계 | 자료와 가능성 | `w10-statistics` |

- 노드 ID는 `m.m2.<주제>.<이름>` 형식이다.
- 음수 답은 중1과 같이 `signed: true` 입력을 사용한다.

## 1단원 유리수와 순환소수

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.rational.decimal | 유리수의 소수 표현 | m.m1.int.mul-div |
| 2 | m.m2.rational.repeat | 유한소수와 순환소수 | 1, m.m1.prime.factorize |
| 3 | m.m2.rational.to-frac | 순환소수를 분수로 나타내기 | 2, m.m1.eq.solve |

## 2단원 식의 계산

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.expr.exponent | 지수법칙 | m.m1.prime.factorize, m.m1.expr.linear-calc |
| 2 | m.m2.expr.monomial | 단항식의 곱셈과 나눗셈 | 1 |
| 3 | m.m2.expr.polynomial | 다항식의 덧셈과 뺄셈 | m.m1.expr.terms |
| 4 | m.m2.expr.mixed | 단항식과 다항식의 혼합 계산 | 2, 3 |

## 3단원 일차부등식

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.ineq.meaning | 부등식과 그 해 | m.m1.int.order, m.m1.expr.value |
| 2 | m.m2.ineq.solve | 일차부등식의 풀이 | 1, m.m1.eq.properties |
| 3 | m.m2.ineq.apply | 일차부등식의 활용 | 2 |

## 4단원 연립일차방정식

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.system.meaning | 미지수가 두 개인 일차방정식 | m.m1.eq.solve |
| 2 | m.m2.system.solve | 연립일차방정식의 풀이 | 1, m.m2.expr.mixed |
| 3 | m.m2.system.apply | 연립일차방정식의 활용 | 2 |

## 5단원 일차함수

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.func.meaning | 함수와 일차함수 | m.m1.coord.direct |
| 2 | m.m2.func.graph | 일차함수의 그래프 | 1, m.m1.coord.plane |
| 3 | m.m2.func.equation | 일차함수의 식 구하기 | 2 |
| 4 | m.m2.func.relation | 일차함수와 일차방정식 | 3, m.m2.system.solve |

## 6단원 삼각형과 사각형의 성질

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.tri.isosceles | 이등변삼각형의 성질 | m.m1.cong.congruence |
| 2 | m.m2.tri.right | 직각삼각형의 합동 | 1 |
| 3 | m.m2.tri.center | 삼각형의 외심과 내심 | 1, m.m1.fig.position |
| 4 | m.m2.quad.properties | 평행사변형과 여러 사각형 | 2, m.m1.fig.parallel |

## 7단원 도형의 닮음

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.sim.meaning | 닮은 도형 | m.e5.sym.congruent |
| 2 | m.m2.sim.triangle | 삼각형의 닮음 조건 | 1, m.m1.cong.congruence |
| 3 | m.m2.sim.parallel | 평행선과 선분의 길이의 비 | 2, m.m1.fig.parallel |
| 4 | m.m2.sim.apply | 닮음의 활용 | 3 |

## 8단원 피타고라스 정리

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.pyth.theorem | 피타고라스 정리 | m.m2.tri.right, m.m1.poly.angles |
| 2 | m.m2.pyth.converse | 피타고라스 정리의 역 | 1 |
| 3 | m.m2.pyth.distance | 피타고라스 정리의 활용 | 1, m.m1.coord.plane |

## 9단원 경우의 수와 확률

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.prob.count | 경우의 수 | m.e5.chance.number |
| 2 | m.m2.prob.basic | 확률의 뜻과 성질 | 1 |
| 3 | m.m2.prob.calc | 확률의 계산 | 2, m.m1.int.add-sub |

## 10단원 자료의 산포와 상관관계

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m2.stat.spread | 산포도와 편차 | m.m1.stat.average, m.m1.int.add-sub |
| 2 | m.m2.stat.variance | 분산과 표준편차 | 1, m.m2.expr.monomial |
| 3 | m.m2.stat.scatter | 산점도 | m.m1.coord.plane, m.m1.stat.relative |
| 4 | m.m2.stat.correlation | 상관관계 | 3 |
