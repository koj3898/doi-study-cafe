# T53 중2 3단원 일차부등식

- 담당: Claude · 리뷰: Codex
- 선행 작업: T52(중2 식의 계산)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자", "Codex 추가작업 내용 확인 후 이어서 작업 재개"
- 브랜치: `feat/T53-m2-inequalities`

## 1. 범위

폴더 `content/math/m2/w03-inequalities/`, 영역 change-relation. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m2.ineq.meaning | 부등식과 그 해 | m.m1.int.order, m.m1.expr.value | ineq-negative-no-flip, ineq-boundary-include, ineq-words-mismatch, ineq-round-direction |
| m.m2.ineq.solve | 일차부등식의 풀이 | 1, m.m1.eq.properties | ineq-negative-no-flip, ineq-boundary-include, clear-denominator-partial(중1) |
| m.m2.ineq.apply | 일차부등식의 활용 | 2 | ineq-round-direction, answer-wrong-quantity(중1), ineq-boundary-include, ineq-words-mismatch |

- 해의 방향이 중요한 문제는 보기(choice)로, 경계값은 "x > a 로 나타낼 때 a" 처럼 수로 답한다(음수 가능 문제는 부호 버튼).
- 수직선 그림은 "○/● 와 화살표 방향" 보기로 묻는다(수직선 도구에 열린/닫힌 점이 없음).
- 연립부등식은 2022 개정에서 고1 이라 교과 단계에서 다루지 않고, 영재 문제에서만 "두 부등식을 모두 만족" 으로 쓴다.

## 2. 검증

- `tests/content/m2-inequalities-answers.test.ts`: 해의 범위는 0.25 간격 격자에서 원래 부등식을 직접 계산해 같은지 확인, 활용 문제는 자연수를 차례로 넣어 최대·최소를 다시 찾는다. 오답 연결 값도 그 실수로 계산해 확인.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념 4개가 feedback.json 에 연결된다.
