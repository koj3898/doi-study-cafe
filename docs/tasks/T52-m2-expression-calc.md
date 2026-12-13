# T52 중2 2단원 식의 계산

- 담당: Codex · 리뷰: Codex
- 선행 작업: T51(유리수와 순환소수)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T52-m2-expression-calc`

## 1. 범위

폴더 `content/math/m2/w02-expression-calc/`, 영역 change-relationship. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m2.expr.exponent | 지수법칙 | m.m1.prime.factorize, m.m1.expr.linear-calc |
| m.m2.expr.monomial | 단항식의 곱셈과 나눗셈 | 1 |
| m.m2.expr.polynomial | 다항식의 덧셈과 뺄셈 | m.m1.expr.terms |
| m.m2.expr.mixed | 단항식과 다항식의 혼합 계산 | 2, 3 |

- 각 노드는 교과 5단계 3·3·3·5·2문항과 영재 3층×3문항을 갖는다.
- 지수법칙, 단항식의 곱셈·나눗셈, 다항식의 덧셈·뺄셈과 혼합 계산을 순서대로 다룬다.
- 문자식의 계수·지수를 묻는 문항은 수 하나로 답하게 구성한다.

## 2. 검증

- `tests/content/m2-expression-calc-answers.test.ts`: 대입 계산과 지수·계수 법칙으로 정답을 독립 검증한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] handoff의 다음 작업이 중2 3단원 일차부등식으로 갱신된다.
