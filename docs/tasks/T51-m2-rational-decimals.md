# T51 중2 1단원 유리수와 순환소수

- 담당: Codex · 리뷰: Codex
- 선행 작업: T50(중2 교육과정 순서)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T51-m2-rational-decimals`

## 1. 범위

폴더 `content/math/m2/w01-rational-decimals/`, 영역 number-operation. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m2.rational.decimal | 유리수의 소수 표현 | m.m1.int.mul-div | decimal-division-reversed |
| m.m2.rational.repeat | 유한소수와 순환소수 | 1, m.m1.prime.factorize | finite-check-before-reduce |
| m.m2.rational.to-frac | 순환소수를 분수로 나타내기 | 2, m.m1.eq.solve | repeat-power-wrong |

- 각 노드는 교과 5단계 3·3·3·5·2문항과 영재 3층×3문항을 갖는다.
- 순환마디, 기약분수 분모의 소인수, 10의 거듭제곱을 이용한 분수 변환을 다룬다.
- 새 오개념 3개의 아이 문장을 `feedback.json`에 추가한다.

## 2. 검증

- `tests/content/m2-rational-decimals-answers.test.ts`: 나눗셈, 순환 주기, 소인수 조건, 분수 변환을 독립 계산한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] handoff의 다음 작업이 중2 2단원 식의 계산로 갱신된다.

## 4. 보강 (Claude, 2026-12-13)

Codex 초안을 중1 단원과 같은 기준으로 다시 작성했다. 노드 ID·폴더·선수 노드는 그대로다.

- 순환소수 점 표기($0.\dot{3}$, $0.\dot{1}2\dot{3}$)를 개념으로 가르치고 문제에 쓴다.
- 순환소수 → 분수 문제는 분수 입력(기약분수)으로 답하게 바꾼다.
- 오개념을 노드당 1개에서 9개로 늘리고(분모로 나눔·순환마디 시작 자리·n 번째 자리·약분 전 판단·짝수 분모·10 의 거듭제곱·분모 9 만·분자 빼기 누락·순환소수는 유리수 아님), 그 실수로 실제 나오는 오답에 연결한다.
- 힌트는 문제마다 구체적으로, 영재 3층은 순환마디 구조·유한소수 자릿수·잘못 본 분수 되찾기 문제로 바꾸고 풀이에 계산 과정을 적는다.
- 검증 `tests/content/m2-rational-decimals-answers.test.ts`: 긴 나눗셈으로 소수 자리를 만들고, 순환소수 → 분수는 공식으로 다시 구한 뒤 나눗셈으로 되돌려 확인한다. 조건 문제는 완전 탐색.
