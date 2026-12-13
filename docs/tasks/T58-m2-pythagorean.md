# T58 중2 8단원 피타고라스 정리

- 담당: Claude · 리뷰: Codex
- 선행 작업: T57(중2 도형의 닮음)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T58-m2-pythagorean`

## 1. 범위

폴더 `content/math/m2/w08-pythagorean/`, 영역 geometry-measurement. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m2.pyth.theorem | 피타고라스 정리 | m.m2.tri.right, m.m1.poly.angles | pyth-no-square, pyth-hypotenuse-add |
| m.m2.pyth.converse | 피타고라스 정리의 역과 삼각형의 분류 | 1 | converse-largest-side, acute-obtuse-reversed |
| m.m2.pyth.distance | 피타고라스 정리의 활용 | 2, m.m1.coord.plane | distance-manhattan, box-diagonal-face |

- 제곱근은 중3 과정이므로 길이가 자연수·유한소수로 떨어지지 않을 때는 "길이의 제곱"을 답으로 묻는다.
- 좌표평면 두 점 사이의 거리, 직육면체의 대각선, 원기둥·직육면체 겉면의 최단 거리, x 축 반사로 최솟값 구하기를 다룬다.

## 2. 검증

- `tests/content/m2-pythagorean-answers.test.ts`: 길이는 좌표로 직접 재고, 피타고라스 수·삼각형 개수는 완전 탐색, 겉면 최단 거리는 전개도 세 경우의 최솟값, 반사 문제는 x 축 위 점을 0.001 간격으로 훑어 최솟값과 비교한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념 6개가 feedback.json 에 연결된다.
- [x] 단계마다 생활 문제와 3층 영재 문제(태그·힌트 3개·풀이)를 갖춘다.
