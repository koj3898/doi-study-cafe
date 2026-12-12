# T19 초5 7단원 콘텐츠: 수의 범위와 어림하기

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(노드 작성 기준), T15(쉬어가기 카드 출처), T16~T18(검증 방식)
- 요청: 보호자 (2026-12-12) "다음 진행" → 로드맵 3단계 "초5 전 단원 콘텐츠"
- 브랜치: `feat/T19-range-round`

## 1. 범위

`docs/curriculum/e5-sequence.md` 7단원. 노드 5개, 폴더 `content/math/e5/value-range/`, 영역 `number-operation`.

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e5.range.inequality | 이상과 이하, 초과와 미만 | (초4) |
| 2 | m.e5.range.interval | 수의 범위 나타내기와 활용 | 1 |
| 3 | m.e5.round.updown | 올림과 버림 | 2 |
| 4 | m.e5.round.half | 반올림 | 3 |
| 5 | m.e5.round.choose | 어림하기의 활용 | 4 |

폴더 이름(`value-range`)은 추천 순서가 6단원(`shape-area`) 다음이 되도록 정했다.

## 2. 작성 기준

T14 2절과 같다. 역사·인물 카드는 출처를 달고 `reviewed: true`(T15). 쉬어가기 퍼즐은 경쟁 대신 혼자 탐구하거나 함께 나누는 활동으로 쓴다(T18 리뷰).

- 오개념 5종: `boundary-include`(경계 포함 여부), `updown-confuse`(올림·버림 바꿈), `roundup-zero`(아랫자리가 0인데 올림), `round-wrong-place`(반올림 자리 착각), `wrong-estimate-method`(상황에 맞지 않는 어림). 아이용 문장은 `content/meta/feedback.json`.

## 3. 입력 보완 (이 단원에 필요한 최소 변경)

소수 답(4.3, 38.5 등)과 큰 수 답(25,000 등)이 처음 나온다.

- 수 하나 입력칸의 화면 키보드를 `inputMode="decimal"` 로 바꿔 태블릿에서 소수점을 쓸 수 있게 한다.
- "25,000" 처럼 세 자리마다 쓴 쉼표는 빼고 읽는다(`parseNumberInput`). 자리가 맞지 않는 쉼표("2,50")는 읽지 않아 입력 안내로 처리한다(시도로 세지 않음).

## 4. 검증

`tests/content/range-round-answers.test.ts`: 범위 문제는 조건 함수로 1 ~ 10000 을 완전 탐색하고, 올림·버림·반올림은 정수 계산 함수로 다시 구한다. 거꾸로 구하는 문제(가장 작은 수, 개수)도 완전 탐색으로 확인한다. `tests/unit/number-input.test.ts`: 쉼표·소수 입력.

## 5. 완료 기준

- [x] 5개 노드가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] 오개념 5종 문장이 feedback.json 에 있다
- [x] 소수·쉼표 입력이 동작한다
- [x] `e5-sequence.md` 노드 표 추가
