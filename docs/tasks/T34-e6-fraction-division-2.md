# T34 초6 7단원 분수의 나눗셈 확장

- 담당: Claude · 리뷰: Codex
- 선행 작업: T25·T26(Codex), T29
- 요청: 보호자 (2026-12-13) "Codex 추가 작업 내용 확인 후 이어서 작업 재개"
- 브랜치: `feat/T34-e6-fraction-division-2`

## 1. 범위

2학기 분수의 나눗셈은 분모가 같은 분수의 나눗셈 → (자연수)÷(분수) → (분수)÷(분수) 순서로 배운다. (분수)÷(분수)는 T26 에서 이미 만들었으므로 앞의 두 노드를 더하고, T26 노드의 선수 노드를 바꾼다.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.fdiv.same-denom | 분모가 같은 (분수) ÷ (분수) | m.e6.fdiv.by-whole | keep-denominator, invert-dividend |
| m.e6.fdiv.whole-by-frac | (자연수) ÷ (분수) | m.e6.fdiv.same-denom | div-as-mul |

- `m.e6.fdiv.by-fraction` 의 선수 노드를 `m.e6.fdiv.whole-by-frac` 로 바꾼다.
- 새 오개념 2개(keep-denominator, div-as-mul) 아이 문장을 feedback.json 에 더한다.

## 2. 검증

`tests/content/e6-fraction-division-2-answers.test.ts`: 분수를 정수 쌍으로 계산해 정답·오답 연결을 확인하고, 영재 조건은 완전 탐색한다.

## 3. 완료 기준

- [x] 노드 2개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 7단원 노드 표 추가
