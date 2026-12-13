# T45 중1 6단원 기본 도형

- 담당: Claude · 리뷰: Codex
- 선행 작업: T44(좌표평면 시각 도구)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T45-m1-basic-figures`

## 1. 범위

### 1-1. coord-plane 확장

- `grid`(기본 true), `axes`(기본 true): false 면 모눈·좌표축·눈금을 그리지 않아 도형 그림으로 쓴다.
- `texts: {x, y, text}[]`: 그림 속 글자(각의 크기, 직선 이름 l, m).
- 축 이름(xLabel/yLabel)이 있는 생활 그래프는 칸을 정사각형으로 두지 않고 그림 폭(BOX) 기준 가로:세로 4:3 으로 맞춘다(세로로 길어지는 그래프 방지).
- UI 견본과 e2e 에 도형 그림 예를 더한다.

### 1-2. 콘텐츠

폴더 `content/math/m1/w06-basic-figures/`, 영역 geometry-measurement.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.fig.basics | 점, 선, 면 | m.e6.solid.prism-pyramid | ray-direction-ignore, line-count-order |
| m.m1.fig.angles | 각과 맞꼭지각, 수직과 수선 | 1 | vertical-angle-confuse, point-line-distance-wrong |
| m.m1.fig.position | 위치 관계 | 2 | skew-includes-parallel, plane-rule-in-space |
| m.m1.fig.parallel | 동위각과 엇각, 평행선의 성질 | 2 | corresponding-alternate-confuse, parallel-angle-all-equal |

- 새 오개념 8개의 아이 문장을 feedback.json 에 더한다.
- 각 문제는 "(단위 ° 는 빼고 수만 답해.)" 를 붙인다.
- 쉬어가기: 유클리드 원론·에라토스테네스(역사, 출처), 경사로·철골(현장), 퍼즐 4장.

## 2. 검증

- `tests/content/m1-basic-figures-answers.test.ts`: 직선·반직선·선분 개수는 완전 탐색, 공간의 위치 관계는 꼭짓점 좌표로 직선을 만나다/평행/꼬인 위치로 분류해 센다(직육면체·각기둥·정팔면체·사각뿔). 시계 문제는 초 단위로 따라가며 센다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, e2e.

## 3. 완료 기준

- [ ] 도형 그림이 모눈·축 없이 보이고 각 글자가 제자리에 있다(스크린샷).
- [ ] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [ ] m1-sequence.md 에 6단원 노드 표가 있다.
