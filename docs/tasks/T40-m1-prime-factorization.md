# T40 중1 1단원 소인수분해

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(약수와 배수), T39(초6 완료)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T40-m1-prime-factorization`

## 1. 범위

중1 첫 단원. 학년 순서 문서 `docs/curriculum/m1-sequence.md` 를 새로 만들고, 폴더 `content/math/m1/w01-prime-factorization/`(영역 number-operation)에 노드 4개를 둔다.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.prime.prime-composite | 소수와 합성수 | m.e5.divisor.meaning | one-is-prime, odd-as-prime |
| m.m1.prime.factorize | 거듭제곱과 소인수분해 | 1, m.e5.mixed.mul-div | power-as-product, factor-not-prime |
| m.m1.prime.divisors | 소인수분해를 이용해 약수 구하기 | 2, m.e5.divisor.relation | divisor-count-no-plus1 |
| m.m1.prime.gcd-lcm | 소인수분해를 이용한 최대공약수와 최소공배수 | 2, m.e5.divisor.gcd, m.e5.multiple.lcm | gcd-lcm-swap, product-as-lcm (초5 것 재사용) |

- 새 오개념 5개의 아이 문장을 feedback.json 에 더한다.
- 거듭제곱은 KaTeX(`$2^3$`)로 쓴다. 듣기 버튼이 `2^3` 을 "2의 3제곱"으로 읽도록 `toSpeech` 에 규칙을 더한다(단위 테스트 포함).
- 쉬어가기: 에라토스테네스의 체(역사, 출처), 암호·컴퓨터·60분·자전거 기어(현장), 퍼즐 4장(경쟁 문구 없음).

## 2. 검증

`tests/content/m1-prime-answers.test.ts`: 약수·소수 판정, 소인수 지수, 최대공약수·최소공배수 함수로 모든 정답을 다시 구한다. 영재 문제(쌍둥이 소수, 사물함, 세 수의 최소공배수 묶음 등)는 완전 탐색으로 확인한다. 오개념 오답 값도 그 실수로 실제 나오는 값인지 확인한다.

## 3. 완료 기준

- [x] 노드 4개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `m1-sequence.md` 에 단원 흐름과 1단원 노드 표
- [x] 듣기 버튼이 거듭제곱을 읽는다
