# T33 초6 6단원 직육면체의 부피와 겉넓이

- 담당: Claude · 리뷰: Codex
- 선행 작업: T32(초6 5단원), T23(초5 직육면체)
- 요청: 보호자 (2026-12-13) "Codex 추가 작업 내용 확인 후 이어서 작업 재개"
- 브랜치: `feat/T33-e6-cuboid-volume`

## 1. 범위

폴더 `content/math/e6/w06-cuboid-volume/`, 영역 geometry-measurement.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.cuboid.surface | 직육면체의 겉넓이 | m.e5.cuboid.net, m.e5.area.rectangle | surface-missing-faces |
| m.e6.cuboid.volume | 직육면체의 부피 | m.e6.cuboid.surface | volume-add-edges |
| m.e6.cuboid.unit | 1 m³ 와 부피의 단위 | m.e6.cuboid.volume | m3-scale |

- 새 오개념 3개의 아이 문장을 feedback.json 에 더한다.
- 쉬어가기: 포장 디자이너·이삿짐 견적 현장 카드, 아르키메데스 인물 카드(https 출처), 퍼즐 3장.

## 2. 검증

`tests/content/e6-cuboid-volume-answers.test.ts`: 공식으로 다시 계산하고, 영재 문제는 쌓기나무 모형(칸마다 드러난 면 세기, 칠해진 면 수 세기)과 세 수 조합 완전 탐색으로 확인한다.

## 3. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 6단원 노드 표 추가
