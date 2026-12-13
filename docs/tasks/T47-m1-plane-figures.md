# T47 중1 8단원 평면도형의 성질

- 담당: Claude · 리뷰: Codex
- 선행 작업: T46(중1 작도와 합동)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T47-m1-plane-figures`

## 1. 범위

폴더 `content/math/m1/w08-plane-figures/`, 영역 geometry-measurement. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.poly.diagonal | 다각형과 대각선 | m.m1.fig.basics | diagonal-count-double, diagonal-include-sides |
| m.m1.poly.angles | 다각형의 내각과 외각 | 1, m.m1.fig.parallel | interior-sum-n180, exterior-sum-varies |
| m.m1.circle.sector | 원과 부채꼴 | m.e6.circle.area | chord-proportional |
| m.m1.circle.measure | 부채꼴의 호의 길이와 넓이 | 3 | circumference-area-mix, radius-diameter-mix, arc-only-perimeter |

- 새 오개념 8개의 아이 문장을 feedback.json 에 더한다.
- π 가 들어간 답은 "□π 에서 □", "(aπ + b) 에서 a + b" 처럼 수 하나로 답하게 문장에 형식을 적는다.
- 각 문제는 "(단위 ° 는 빼고 수만 답해.)" 를 붙인다.
- 그림이 필요한 영재 문제(정사각형 속 사분원, 아벨로스, 창고와 줄)는 놓인 모양을 문장에 모두 적는다.
- 쉬어가기: 축구공 무늬·벌집(현장), 아르키메데스와 원주율(역사, 출처), 악수·한 바퀴 걷기·피자 나누기·뢸로 삼각형 퍼즐.

## 2. 검증

- `tests/content/m1-plane-figures-answers.test.ts`: 대각선 수·교점 수·부분의 수·변 없는 삼각형·중심을 품은 삼각형은 완전 탐색, 정오각형 대각선 각·내심/외심 각·원 위 각은 좌표로 그려 다시 재고, 호의 길이·넓이는 π 의 계수로 다시 계산한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [ ] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [ ] m1-sequence.md 에 8단원 노드 표가 있다.
