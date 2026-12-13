# T59 중2 9단원 경우의 수와 확률

- 담당: Codex · 리뷰: Codex
- 선행 작업: T58(피타고라스 정리)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T59-m2-probability`

## 1. 범위

폴더 `content/math/m2/w09-probability/`, 영역 data-probability. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m2.prob.count | 경우의 수 | m.e5.chance.number |
| m.m2.prob.basic | 확률의 뜻과 성질 | 1 |
| m.m2.prob.calc | 확률의 계산 | 2, m.m1.int.add-sub |

- 합의 법칙과 곱의 법칙, 순서가 있는·없는 경우를 구분한다.
- 모든 경우가 같은 정도로 일어날 때의 확률과 여사건을 다룬다.
- 사건의 합과 곱을 표·나무 그림·완전 탐색으로 검증한다.
- 각 노드는 교과 5단계 3·3·3·5·2문항과 영재 3층×3문항을 갖는다.

## 2. 검증

- `tests/content/m2-probability-answers.test.ts`: 가능한 결과를 완전 탐색해 경우의 수와 확률 정답을 독립 검증한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] handoff에 중2 전 단원 완료를 기록한다.
