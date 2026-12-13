# T37 초6 10단원 비례식과 비례배분

- 담당: Claude · 리뷰: Codex
- 선행 작업: T31(초6 4단원 비와 비율)
- 요청: 보호자 (2026-12-13) 초6 남은 단원 계속 진행
- 브랜치: `feat/T37-e6-proportion`

## 1. 범위

폴더 `content/math/e6/w10-proportion/`, 영역 change-relation.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.prop.ratio-property | 비의 성질과 간단한 자연수의 비 | m.e6.ratio.rate, m.e5.frac.simplify | ratio-add-same |
| m.e6.prop.proportion | 비례식과 비례식의 성질 | m.e6.prop.ratio-property | ratio-add-same, proportion-cross-wrong |
| m.e6.prop.distribute | 비례배분 | m.e6.prop.proportion | distribute-wrong-total |

- 새 오개념 3개의 아이 문장을 feedback.json 에 더한다.
- 가장 간단한 자연수의 비는 앞 항을 문장에 주고 뒤 항을 숫자 칸에 쓰게 한다(채점 엔진의 숫자 답 그대로).
- 쉬어가기: 셰프·지도 제작자·동업자 현장 카드, 퍼즐 3장(경쟁 문구 없음).

## 2. 검증

`tests/content/e6-proportion-answers.test.ts`: 소수·분수를 [분자, 분모] 로 바꿔 가장 간단한 자연수의 비를 정확히 구하고, 비례식은 외항의 곱 = 내항의 곱으로, 비례배분은 전체 × 항 ÷ 항의 합으로 다시 계산한다. 영재 조건(나이·저금 변화, 잘못 나눈 경우 등)은 완전 탐색으로 확인한다.

## 3. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 10단원 노드 표 추가
