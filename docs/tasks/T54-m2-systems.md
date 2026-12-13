# T54 중2 4단원 연립일차방정식

- 담당: Claude · 리뷰: Codex
- 선행 작업: T53(중2 일차부등식)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T54-m2-systems`

## 1. 범위

폴더 `content/math/m2/w04-systems/`, 영역 change-relation. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m2.system.meaning | 미지수가 두 개인 일차방정식 | m.m1.eq.solve | solution-natural-miss, answer-wrong-quantity(중1) |
| m.m2.system.solve | 연립일차방정식의 풀이 | 1, m.m2.expr.mixed | system-subtract-sign, system-multiply-partial, answer-wrong-quantity |
| m.m2.system.apply | 연립일차방정식의 활용 | 2 | answer-wrong-quantity, digit-place-swap |

- 해는 순서쌍이지만 입력은 수 하나라서 "해에서 x 의 값", "xy 의 값" 처럼 묻는다.
- 자연수 해는 표(KaTeX array)로 찾는 방법을 개념에서 보여 준다.
- 해가 무수히 많거나 없는 경우는 심화(선택) 단계와 영재 문제에서만 다룬다.

## 2. 검증

- `tests/content/m2-systems-answers.test.ts`: 2×2 연립방정식은 크라메르 공식으로 정확히 다시 풀고, 자연수 해·자릿수·나머지 조건은 완전 탐색, 활용 문제는 구한 값을 처음 조건에 다시 넣어 확인한다. 오답 연결 값(부호 실수·상수항에 안 곱함·묻지 않은 양)도 계산해 확인.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념 4개가 feedback.json 에 연결된다.
