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
- 대푯값(평균·중앙값·최빈값)을 몇 학년에서 다루는지는 교과서마다 확인이 필요하다. 10단원을 만들 때 확인해 적는다.

## 1단원 소인수분해 노드

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.m1.prime.prime-composite | 소수와 합성수 | m.e5.divisor.meaning |
| 2 | m.m1.prime.factorize | 거듭제곱과 소인수분해 | 1, m.e5.mixed.mul-div |
| 3 | m.m1.prime.divisors | 소인수분해를 이용해 약수 구하기 | 2, m.e5.divisor.relation |
| 4 | m.m1.prime.gcd-lcm | 소인수분해를 이용한 최대공약수와 최소공배수 | 2, m.e5.divisor.gcd, m.e5.multiple.lcm |
