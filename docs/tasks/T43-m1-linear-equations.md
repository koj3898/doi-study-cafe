# T43 중1 4단원 일차방정식

- 담당: Claude · 리뷰: Codex
- 선행 작업: T42(중1 문자의 사용과 식)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T43-m1-linear-equations`

## 1. 범위

폴더 `content/math/m1/w04-linear-equations/`, 영역 change-relation.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.eq.meaning | 방정식과 항등식 | m.m1.expr.value | equation-as-identity |
| m.m1.eq.properties | 등식의 성질 | 1 | equality-same-op, divide-sign-drop |
| m.m1.eq.solve | 일차방정식의 풀이 | 2, m.m1.expr.linear-calc | transpose-no-sign, clear-denominator-partial (+3단원 distribute-partial·distribute-minus-wrong 재사용) |
| m.m1.eq.apply | 일차방정식의 활용 | 3 | answer-wrong-quantity, speed-time-mix |

- 새 오개념 7개의 아이 문장을 feedback.json 에 더한다.
- 해가 음수일 수 있는 문제는 `signed: true` 와 부호 버튼 안내 문장을 쓴다.
- 활용 문제는 x 로 놓은 값과 묻는 값이 다른 경우(가장 큰 수, 가로, 형이 걸린 시간, 원가)에 x 값을 오답 answer-wrong-quantity 로 잇는다.
- 쉬어가기: 알콰리즈미·디오판토스(역사, 출처), 자판기·양팔 저울(현장), 퍼즐 4장(경쟁 문구 없음).
- 화면 코드 변경 없음.

## 2. 검증

- `tests/content/m1-equations-answers.test.ts`: 양변을 [x 의 계수, 상수항] 분수 쌍으로 두고 정확히 풀어 정답과 오답을 다시 계산한다. 항등식·자연수 조건 문제는 완전 탐색으로 확인한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [ ] 4개 노드가 노드 기준 테스트를 통과한다.
- [ ] 정답·오답 값이 검증 테스트로 모두 확인된다.
- [ ] m1-sequence.md 에 4단원 노드 표가 있다.
