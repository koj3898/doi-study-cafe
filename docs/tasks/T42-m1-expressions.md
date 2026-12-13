# T42 중1 3단원 문자의 사용과 식

- 담당: Claude · 리뷰: Codex
- 선행 작업: T41(중1 정수와 유리수, 부호 있는 답 입력)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T42-m1-expressions`

## 1. 범위

폴더 `content/math/m1/w03-expressions/`, 영역 change-relation.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.expr.letters | 문자를 사용한 식 | m.e5.rule.expression | omit-sign-wrong, division-omit-wrong |
| m.m1.expr.value | 식의 값 | 1, m.m1.int.mixed | substitute-no-paren |
| m.m1.expr.terms | 다항식과 일차식 | 1 | coefficient-sign-drop, unlike-terms-combine |
| m.m1.expr.linear-calc | 일차식의 계산 | 3, m.m1.int.mixed | distribute-partial, distribute-minus-wrong |

- 새 오개념 7개의 아이 문장을 feedback.json 에 더한다.
- 식을 답으로 쓰는 입력칸은 없으므로, 식은 보기(choice)로 고르거나 계수·상수항·식의 값을 수로 답한다.
- 음수가 답일 수 있는 문제는 T41 규칙대로 `signed: true` 와 부호 버튼 안내 문장을 쓴다.
- 쉬어가기: 비에트(역사, 출처), 온도 바꾸기·영수증·표 계산 프로그램(현장), 퍼즐 4장(경쟁 문구 없음).
- 화면 코드 변경 없음.

## 2. 검증

- `tests/content/m1-expressions-answers.test.ts`: 일차식을 [x 의 계수, 상수항] 분수 쌍으로 다시 계산하고, 식의 값은 정확히 대입해 확인한다. 영재 문제(자릿수 식, 성냥개비, 테두리 칸 수 등)는 완전 탐색으로 확인한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [ ] 4개 노드가 노드 기준 테스트를 통과한다.
- [ ] 정답·오답 값이 검증 테스트로 모두 확인된다.
- [ ] m1-sequence.md 에 3단원 노드 표가 있다.
