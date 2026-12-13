# T22 초5 10단원 콘텐츠: 소수의 곱셈

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(노드 작성 기준), T15(쉬어가기 카드 출처), T16~T21(검증 방식)
- 요청: 보호자 (2026-12-13) "계속" → 로드맵 3단계 "초5 전 단원 콘텐츠"
- 브랜치: `feat/T22-decimal-mul`

## 1. 범위

`docs/curriculum/e5-sequence.md` 10단원. 노드 4개, 폴더 `content/math/e5/w10-decimal-mul/`, 영역 `number-operation`.

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e5.dmul.dec-whole | (소수) × (자연수) | m.e5.fmul.frac-whole |
| 2 | m.e5.dmul.whole-dec | (자연수) × (소수) | 1 |
| 3 | m.e5.dmul.dec-dec | (소수) × (소수) (넓이 모형) | 2 |
| 4 | m.e5.dmul.point-position | 곱의 소수점 위치 | 3 |

## 2. 작성 기준

T14 2절과 같다. 역사·인물 카드는 출처를 달고 `reviewed: true`(T15). 퍼즐은 경쟁 대신 혼자 탐구·함께 나누기(T18).

- 오개념: `decimal-point-ignore`(소수점을 찍지 않음), `decimal-point-align`(덧셈처럼 소수점을 맞춤), `shift-wrong-way`(소수점을 반대로 옮김), 기존 `product-always-bigger`. 아이용 문장은 `content/meta/feedback.json`.
- 답은 수 입력(`number`)으로 받는다. 입력칸은 소수와 쉼표를 받는다(T19).

## 3. 검증

`tests/content/decimal-mul-answers.test.ts`: 소수를 (BigInt 정수, 소수점 아래 자릿수)로 바꿔 부동소수점 오차 없이 모든 정답과 오답 연결 값을 다시 구한다. 숫자 카드 문제는 모든 순열, 조건 문제는 완전 탐색, 거듭 곱하기는 정확한 계산으로 확인한다.

## 4. 완료 기준

- [x] 4개 노드가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] 새 오개념 3종 문장이 feedback.json 에 있다
- [x] `e5-sequence.md` 노드 표 추가
