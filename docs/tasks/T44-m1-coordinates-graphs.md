# T44 중1 5단원 좌표평면과 그래프 (+ 좌표평면 시각 도구)

- 담당: Claude · 리뷰: Codex
- 선행 작업: T43(중1 일차방정식)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T44-m1-coordinates-graphs`

## 1. 범위

### 1-1. 새 시각 도구 `coord-plane`

`src/components/visual/CoordPlane.tsx`. 설정(config):

| 키 | 뜻 |
| --- | --- |
| xMin, xMax, yMin, yMax | 그릴 범위 |
| xStep, yStep | 모눈·눈금 간격(기본 1) |
| xLabel, yLabel | 축 이름(생활 그래프), 없으면 x, y |
| points | `{x, y, label?}` 점과 이름 |
| polylines | `{points: [[x, y], …], dashed?}` 꺾은선(점선 가능) |
| curves | `{kind: "direct" \| "inverse", a}` 정비례·반비례 그래프 |

- 음수 눈금은 − 로, 원점에 O 를 쓴다. 글자는 viewBox 단위 22(학습 화면에서 줄어도 18px 이상).
- y 눈금 글자가 길면(예: 3000) 왼쪽 여백을 늘린다.
- aria-label 에 범위와 점 좌표를 읽어 준다.
- 스키마 tool 목록, 타입, VisualRenderer, UI 견본, e2e 에 더한다. 읽기 전용(조작 없음).

### 1-2. 콘텐츠

폴더 `content/math/m1/w05-coordinates-graphs/`, 영역 change-relation.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.coord.plane | 순서쌍과 좌표 | m.m1.int.order | coord-order-swap, quadrant-sign-wrong |
| m.m1.coord.graph | 그래프와 그 해석 | 1, m.e5.rule.relation | graph-flat-misread, graph-as-picture |
| m.m1.coord.direct | 정비례 관계와 그래프 | 1, m.e6.prop.proportion | direct-as-increase, direct-ratio-wrong (+quadrant-sign-wrong) |
| m.m1.coord.inverse | 반비례 관계와 그래프 | 3 | inverse-as-decrease, inverse-a-wrong (+quadrant-sign-wrong) |

- 새 오개념 8개의 아이 문장을 feedback.json 에 더한다.
- 그래프를 읽는 문제는 문제마다 그림을 붙이고, 문장에 그래프가 무엇을 나타내는지 적는다(문제 화면엔 소개 글이 보이지 않음).
- 쉬어가기: 데카르트·보일의 법칙(역사, 출처), 택시 요금·요리 재료(현장), 퍼즐 4장.

## 2. 검증

- `tests/content/m1-coordinates-answers.test.ts`: 그래프 문제는 콘텐츠의 꺾은선·점 좌표에서 직접 값을 읽어 정답과 비교한다. 넓이는 신발끈 공식, 격자점·시계 문제는 완전 탐색.
- e2e: UI 견본에서 점 2개·곡선·생활 그래프 축 이름 확인.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, e2e.

## 3. 완료 기준

- [ ] coord-plane 이 점·꺾은선·곡선·축 이름을 그린다(스크린샷).
- [ ] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [ ] m1-sequence.md 에 5단원 노드 표가 있다.
