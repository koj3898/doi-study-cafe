# T48 중1 9단원 입체도형의 성질

- 담당: Claude · 리뷰: Codex
- 선행 작업: T47(중1 평면도형의 성질)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T48-m1-solid-figures`

## 1. 범위

폴더 `content/math/m1/w09-solid-figures/`, 영역 geometry-measurement. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.solid.polyhedron | 다면체 | m.m1.fig.basics, m.e6.solid.prism-pyramid | prism-pyramid-count-mix, frustum-side-shape |
| m.m1.solid.rotation | 회전체 | m.e6.round.cone-sphere | axis-cut-shape, section-radius-width |
| m.m1.solid.prism-measure | 기둥의 겉넓이와 부피 | m.m1.circle.measure, m.e6.cuboid.volume | surface-one-base, cylinder-lateral-radius |
| m.m1.solid.pyramid-sphere | 뿔과 구의 겉넓이와 부피 | 3, 2 | cone-no-third, cone-lateral-height, sphere-surface-pi-r2 |

- 새 오개념 9개의 아이 문장을 feedback.json 에 더한다.
- π 가 들어간 답은 8단원처럼 "□π 에서 □", "(aπ + b) 에서 a + b" 형식을 문장에 적는다.
- 그림 없이 풀 수 있게 입체의 크기·놓인 모양·자르는 위치를 문장에 모두 적는다. 앞 문제를 가리킬 때도 조건을 다시 적는다(문제 화면에는 한 문제씩 보임).
- 쉬어가기: 플라톤의 입체·아르키메데스의 묘비(역사, 출처), 도자기 물레·캔 모양(현장), 오일러의 수·도넛·종이 원기둥·오렌지 껍질 퍼즐.

## 2. 검증

- `tests/content/m1-solid-figures-answers.test.ts`: 정다면체 종류(꼭짓점 각 조건), 오각기둥의 공간 대각선, 정육면체 꼭짓점의 정삼각형·한 평면 위 네 점, 칠한 조각, 최소 겉넓이 직육면체, 구멍 뚫린 정육면체의 부피·겉넓이는 완전 탐색. 겉넓이·부피는 공식으로 π 의 계수를 다시 계산하고 오개념 오답 값도 확인한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [ ] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [ ] m1-sequence.md 에 9단원 노드 표가 있다.
