# T30 초6 3단원 소수의 나눗셈

- 담당: Claude · 리뷰: Codex
- 선행 작업: T29(초6 1단원), T22(초5 소수의 곱셈)
- 요청: 보호자 (2026-12-13) "Codex 추가 작업 내용 확인 후 이어서 작업 재개"
- 브랜치: `feat/T30-e6-decimal-div`

## 1. 범위

폴더 `content/math/e6/w03-decimal-division/`. 2단원(각기둥과 각뿔)은 Codex 작업(T27·T28)이라 건너뛰고 3단원을 만든다.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.ddiv.dec-whole | (소수) ÷ (자연수) | m.e5.dmul.dec-whole, m.e6.fdiv.by-whole | quotient-point-misplace |
| m.e6.ddiv.zero | 몫에 0 이 필요한 (소수) ÷ (자연수) | m.e6.ddiv.dec-whole | remainder-stop, quotient-zero-skip |
| m.e6.ddiv.whole-whole | (자연수)÷(자연수)의 몫을 소수로, 몫 어림하기 | m.e6.ddiv.zero, m.e6.fdiv.whole-whole | quotient-point-misplace, divide-reverse |

- 새 오개념 3개(quotient-point-misplace, quotient-zero-skip, remainder-stop)의 아이 문장을 feedback.json 에 더한다.
- 쉬어가기: 스테빈(소수 표기), 알 우클리디시(소수 계산 기록) 인물 카드는 https 출처와 함께 reviewed:true, 요리사 레시피 현장 카드, 퍼즐 3장.

## 2. 검증

`tests/content/e6-decimal-div-answers.test.ts`: 모든 나눗셈을 정수 연산으로 다시 계산하고, 오답(0 을 빠뜨린 몫, 중간에 멈춘 몫, 소수점을 빼먹은 몫) 연결을 확인한다. 영재 문제는 숫자 카드 순열, 나누어떨어지는 자리 탐색, 1 ÷ n 이 끝나는 n 개수, 3/7 의 100번째 자리 같은 조건을 완전 탐색으로 확인한다.

## 3. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 3단원 노드 표 추가
