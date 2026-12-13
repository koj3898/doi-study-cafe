# T20 초5 8단원 콘텐츠: 분수의 곱셈

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(노드 작성 기준), T15(쉬어가기 카드 출처), T16~T19(검증 방식)
- 요청: 보호자 (2026-12-13) "진행하자" → 로드맵 3단계 "초5 전 단원 콘텐츠"
- 브랜치: `feat/T20-frac-mul`

## 1. 범위

`docs/curriculum/e5-sequence.md` 8단원. 노드 4개, 폴더 `content/math/e5/w08-frac-mul/`, 영역 `number-operation`.

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e5.fmul.frac-whole | (분수) × (자연수) (대분수 × 자연수 포함) | m.e5.frac.simplify, m.e5.frac.add-mixed |
| 2 | m.e5.fmul.whole-frac | (자연수) × (분수) | 1 |
| 3 | m.e5.fmul.proper | 진분수의 곱셈 (세 분수의 곱 포함) | 2 |
| 4 | m.e5.fmul.mixed | 대분수의 곱셈 | 3 |

폴더 이름: 추천 순서가 폴더 이름순이라, 8단원부터는 `w` + 단원 번호(`w08-`, `w09-` …)로 시작해 7단원(`value-range`) 뒤에 오게 한다.

## 2. 작성 기준

T14 2절과 같다. 역사 카드는 출처를 달고 `reviewed: true`(T15). 퍼즐은 경쟁 대신 혼자 탐구·함께 나누기(T18).

- 오개념 4종: `mul-both`(분모에도 곱함), `mul-den`(자연수를 분모에 곱함), `product-always-bigger`(곱하면 항상 커진다), `mixed-partwise`(대분수를 자연수 부분·분수 부분 따로 곱함). 아이용 문장은 `content/meta/feedback.json`.
- 답이 1 보다 큰 분수면 대분수 입력(`mixed: true`), 자연수면 수 입력으로 받는다. 분수 답은 기약분수.
- 진분수의 곱셈 소개는 넓이 모형(겹쳐 색칠)으로 보여 준다.

## 3. 검증

`tests/content/frac-mul-answers.test.ts`: 기약분수 계산 함수로 모든 정답과 오답 연결 값(분모에도 곱한 값, 대분수 부분끼리 곱한 값)을 다시 구하고, 조건 문제는 완전 탐색한다.

## 4. 완료 기준

- [x] 4개 노드가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] 오개념 4종 문장이 feedback.json 에 있다
- [x] `e5-sequence.md` 노드 표 추가
