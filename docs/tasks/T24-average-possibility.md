# T24 초5 12단원 콘텐츠: 평균과 가능성

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(노드 작성 기준), T15(쉬어가기 카드 출처)
- 요청: 보호자 (2026-12-13) "계속" → 로드맵 3단계 "초5 전 단원 콘텐츠"
- 브랜치: `feat/T24-average-possibility`

## 1. 범위

`docs/curriculum/e5-sequence.md` 12단원. 노드 4개, 폴더 `content/math/e5/w12-average-possibility/`, 영역 `data-probability`(자료와 가능성, 첫 노드).
평균은 나누어떨어지는 자연수만 쓴다(소수의 나눗셈은 6학년). 가능성을 수로 나타내기는 교과에서 0, 1/2, 1 까지만 쓰고, 분수 가능성은 영재 트랙에서만 다룬다.

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e5.avg.meaning | 평균의 뜻과 구하기 | m.e5.mixed.all |
| 2 | m.e5.avg.use | 평균을 이용하여 문제 해결하기 | 1 |
| 3 | m.e5.chance.words | 일이 일어날 가능성을 말로 표현하기 | (없음) |
| 4 | m.e5.chance.number | 일이 일어날 가능성을 수로 표현하기 | 3 |

## 2. 작성 기준

T14 2절과 같다. 역사·인물 카드는 출처를 달고 `reviewed: true`(T15). 퍼즐은 경쟁 대신 혼자 탐구·함께 나누기(T18).

- 오개념 7종: `avg-no-divide`, `avg-skip-zero`, `total-compare`, `missing-as-average`, `unlikely-as-impossible`, `two-outcomes-half`, `zero-one-swap`. 아이용 문장은 `content/meta/feedback.json`.
- 가능성 말 표현 보기는 늘 같은 순서(불가능하다 → 확실하다), 수 표현 보기는 `0`, `1/2`, `1`.
- 주사위는 문장마다 "1부터 6까지 눈이 있는 주사위"라고 밝힌다(문제 화면에 소개 글이 안 보임).

## 3. 검증

`tests/content/average-chance-answers.test.ts`: 평균은 자료로 다시 계산하고, 평균 조건 문제(서로 다른 자연수 등)는 완전 탐색한다. 가능성은 주사위 2개(36가지)·동전 3개(8가지)·카드 뽑기를 모두 늘어놓고 세어 말·수 표현과 분수를 다시 구한다.

## 4. 완료 기준

- [x] 4개 노드가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] 오개념 7종 문장이 feedback.json 에 있다
- [x] `e5-sequence.md` 노드 표 추가
