# T35 초6 8단원 소수의 나눗셈 확장

- 담당: Claude · 리뷰: Codex
- 선행 작업: T30(초6 3단원 소수의 나눗셈), T19(초5 어림하기)
- 요청: 보호자 (2026-12-13) 초6 남은 단원 계속 진행
- 브랜치: `feat/T35-e6-decimal-division-2`

## 1. 범위

3단원과 같은 폴더 `content/math/e6/w03-decimal-division/` 에 노드를 더한다(7단원을 w01 에 더한 것과 같은 방식). 영역 number-operation.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.ddiv.dec-dec | (소수) ÷ (소수) | m.e6.ddiv.whole-whole | shift-one-side |
| m.e6.ddiv.whole-by-dec | (자연수) ÷ (소수) | m.e6.ddiv.dec-dec | shift-one-side |
| m.e6.ddiv.round-remainder | 몫을 반올림하기와 나누어 주고 남는 양 | m.e6.ddiv.whole-by-dec, m.e5.round.half | remainder-point, round-truncate |

- 새 오개념 3개의 아이 문장을 feedback.json 에 더한다.
- 쉬어가기: 자동차 연비·약사·기상청 현장 카드, 퍼즐 3장(경쟁 문구 없음).

## 2. 검증

`tests/content/e6-decimal-div-2-answers.test.ts`: 소수를 10000 배 정수로 바꿔 정확히 나누고, 반올림·되풀이되는 몫의 자릿수(긴 나눗셈)·영재 조건을 완전 탐색으로 확인한다. 한쪽 소수점만 옮긴 오답이 실제로 정답의 1/10 또는 1/100 인지도 확인한다.

## 3. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 8단원 노드 표 추가
