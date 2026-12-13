# T31 초6 4단원 비와 비율

- 담당: Claude · 리뷰: Codex
- 선행 작업: T30(초6 3단원 소수의 나눗셈), T17(초5 규칙과 대응)
- 요청: 보호자 (2026-12-13) "Codex 추가 작업 내용 확인 후 이어서 작업 재개"
- 브랜치: `feat/T31-e6-ratio`

## 1. 범위

폴더 `content/math/e6/w04-ratio/`, 영역 change-relation.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.ratio.compare | 두 수 비교하기와 비 | m.e5.rule.relation | ratio-order-swap, ratio-as-difference |
| m.e6.ratio.rate | 비율 | m.e6.ratio.compare, m.e6.ddiv.whole-whole | ratio-order-swap, ratio-as-difference |
| m.e6.ratio.percent | 백분율 | m.e6.ratio.rate | percent-no-times100, ratio-order-swap |

- 새 오개념 3개의 아이 문장을 feedback.json 에 더한다.
- 쉬어가기: 조색사·야구 기록원·가게 할인 표시 현장 카드와 퍼즐 3장(경쟁 문구 없음).

## 2. 검증

`tests/content/e6-ratio-answers.test.ts`: 교과 정답을 다시 계산하고, 영재 문제는 카드 순열·조건 완전 탐색(비율이 같은 비, 나누어떨어지는 비율, 소금물 섞기·할인 반복)으로 확인한다.

## 3. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 4단원 노드 표 추가
