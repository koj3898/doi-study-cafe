# T39 초6 12단원 원기둥, 원뿔, 구

- 담당: Claude · 리뷰: Codex
- 선행 작업: T27(각기둥과 각뿔), T38(원의 넓이)
- 요청: 보호자 (2026-12-13) 초6 남은 단원 계속 진행
- 브랜치: `feat/T39-e6-cylinder-cone-sphere`

## 1. 범위

폴더 `content/math/e6/w12-cylinder-cone-sphere/`, 영역 geometry-measurement. 원기둥의 부피·겉넓이 공식과 원뿔·구의 부피는 중학교 내용이라 넣지 않고, 구성 요소·전개도·회전체·단면을 다룬다(전개도 넓이는 원의 넓이와 직사각형 넓이로 구한다).

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.round.cylinder | 원기둥과 원기둥의 전개도 | m.e6.solid.prism-pyramid, m.e6.circle.circumference | cylinder-side-width |
| m.e6.round.cone-sphere | 원뿔과 구 | m.e6.round.cylinder | cone-slant-height |

- 새 오개념 2개의 아이 문장을 feedback.json 에 더한다.
- 쉬어가기: 캔 공장·도예가 현장 카드, 퍼즐 2장(경쟁 문구 없음).
- 피타고라스 정리는 쓰지 않는다: 빗변이 필요한 영재 문제는 문장에 세 변의 길이를 준다.

## 2. 검증

`tests/content/e6-cylinder-cone-sphere-answers.test.ts`: 원주율을 정수 314 로 두고 옆면·밑면 넓이, 둘레를 다시 계산한다. 거꾸로 구하는 문제는 범위 안의 자연수를 모두 넣어 하나만 맞는지 확인한다.

## 3. 완료 기준

- [x] 노드 2개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 12단원 노드 표 추가
