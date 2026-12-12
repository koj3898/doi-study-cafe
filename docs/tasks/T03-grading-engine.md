# T03 채점 엔진과 콘텐츠 로더

- 담당: Codex
- 선행 작업: T01
- 브랜치: `feat/T03-grading`

## 목표

`docs/content-schema.md` 의 모든 정답 규격을 코드로 채점하고, 콘텐츠 파일을 읽어 화면에 넘겨 주는 기능을 만든다. 화면 코드는 만들지 않는다.

## 할 일

1. `src/lib/content/`:
   - `loadNode(id)`: 노드 JSON 로드 + 타입(`ConceptNode`) 반환. 타입은 스키마와 일치하게 작성.
   - `listNodes({ subject, grade })`
   - `buildGraph()`: 전체 노드의 선수 관계 그래프. 존재하지 않는 선수 ID는 경고 목록으로 반환(오류로 멈추지 않음 — 아직 안 만든 노드가 있음).
2. `src/lib/engine/grade.ts`: `grade(problem, response) → { correct: boolean, misconception?: string, feedbackKey: string }`
   - `number`, `fraction`(acceptEquivalent / requireSimplest / rejectValues), `choice`, `fraction-set`(순서 무관, 중복 제거, 같은 크기는 같은 원소로 보지 않음 — 분자·분모 그대로 비교), `rule:equivalent-fraction`(params.to, params.notEqual), `self-check`(항상 `correct: null` 성격의 별도 상태 `"self"` 반환).
   - 분모 0, 음수, 빈 입력은 `invalid` 로 구분해 반환(오답으로 세지 않음).
   - `wrongAnswers` 에 맞는 오답이면 `misconception` 채움.
3. `feedbackKey` 는 `correct`, `not-simplest`, `wrong-denominator`, `rejected`, `invalid`, `wrong` 중 하나.

## 완료 기준

- [ ] 예시 노드의 모든 문제에 대해 정답·대표 오답 각각 테스트 (예: c1에 [6,8] → 오답 `wrong-denominator`, r1에 [8,12] → `not-simplest`, p2에 [4,8] → `subtract-same`, d1 순서 바꾼 정답 → 정답)
- [ ] 정답 규격별 단위 테스트 커버리지 90% 이상
- [ ] 화면 코드 변경 없음
