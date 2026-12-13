# T32 초6 5단원 여러 가지 그래프

- 담당: Claude · 리뷰: Codex
- 선행 작업: T31(초6 4단원 비와 비율), T24(초5 평균과 가능성)
- 요청: 보호자 (2026-12-13) "Codex 추가 작업 내용 확인 후 이어서 작업 재개"
- 브랜치: `feat/T32-e6-graphs`

## 1. 범위

폴더 `content/math/e6/w05-graphs/`, 영역 data-probability.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.graph.band | 띠그래프 | m.e6.ratio.percent | graph-percent-as-count, percent-total-not-100 |
| m.e6.graph.circle | 원그래프 | m.e6.graph.band | 위 둘 + graph-choice-mismatch |
| m.e6.graph.choose | 여러 가지 그래프 비교하기 | m.e6.graph.circle, m.e5.avg.use | graph-choice-mismatch, graph-percent-as-count |

## 2. 새 시각 도구 `percent-graph`

- `src/components/visual/PercentGraph.tsx`, config `{ kind: "band" | "circle", items: [{ label, percent, show? }], ticks? }`.
- 항목의 백분율만큼 띠나 원을 나누고 이름과 백분율(글자 18px)을 쓴다. `show: false` 인 항목은 백분율 대신 "?" 를 보여 준다.
- 눈금(ticks): 띠그래프는 10 % 마다, 원그래프는 둘레 5 % 마다.
- 화면 읽기용 aria-label 에 모든 항목을 적는다. 누르는 기능은 없다.
- `/dev/ui` 에 띠·원그래프 예시, e2e 테스트 추가.

## 3. 검증

`tests/content/e6-graphs-answers.test.ts`: 문제 그래프의 백분율 합이 100 인지, 가린 항목이 하나 이하인지 확인하고, 그래프 값에서 정답을 다시 계산한다. 영재 문제는 조합·조건을 완전 탐색한다.

## 4. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] percent-graph 도구가 띠·원그래프를 그리고 e2e 로 확인된다
- [x] `e6-sequence.md` 5단원 노드 표 추가
