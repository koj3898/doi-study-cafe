# T55 중2 5단원 일차함수

- 담당: Claude · 리뷰: Codex
- 선행 작업: T54(중2 연립일차방정식)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T55-m2-linear-functions`

## 1. 범위

폴더 `content/math/m2/w05-linear-functions/`, 영역 change-relation. 화면 코드 변경 없음(중1 `coord-plane` 의 polylines 로 직선을 그림).

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m2.func.meaning | 함수와 일차함수 | m.m1.coord.direct | function-one-to-many, function-value-substitute-wrong, linear-form-check |
| m.m2.func.graph | 일차함수의 그래프 | 1, m.m1.coord.plane | translation-direction, intercept-swap, slope-inverted, slope-sign-order |
| m.m2.func.equation | 일차함수의 식 구하기 | 2 | slope-inverted, slope-sign-order, intercept-swap |
| m.m2.func.relation | 일차함수와 일차방정식 | 3, m.m2.system.solve | vertical-horizontal-confuse, intersection-not-solution |

- 직선 그림은 y = ax + b 를 보이는 범위(−6 ~ 6 등)로 잘라 두 끝점의 polyline 으로 넣고, 생활 그래프는 xLabel·yLabel 을 쓴다.
- 기울기가 분수인 답은 부호 있는 분수 입력으로 받는다.

## 2. 검증

- `tests/content/m2-linear-functions-answers.test.ts`: 두 점에서 기울기·절편을 다시 계산, 교점은 공식으로, 넓이는 꼭짓점 신발끈 공식으로 구한다. 그림이 있는 문제는 그림 속 직선 끝점이 문장의 식 위에 있는지 확인한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념 9개가 feedback.json 에 연결된다.
