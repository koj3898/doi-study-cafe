# T36 초6 9단원 공간과 입체

- 담당: Claude · 리뷰: Codex
- 선행 작업: T23(초5 직육면체), T33(초6 직육면체의 부피)
- 요청: 보호자 (2026-12-13) 초6 남은 단원 계속 진행
- 브랜치: `feat/T36-e6-space-solids`

## 1. 범위

폴더 `content/math/e6/w09-space-solids/`, 영역 geometry-measurement. 새 화면 코드 없이 기존 `grid-figure`(칸 글자 labels)로 "위에서 본 모양에 수를 쓴 그림"을 그린다. 그림의 위쪽이 뒤, 아래쪽이 앞이며 문제 문장에 이 약속을 함께 쓴다(문제 화면엔 소개 글이 안 보이므로).

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.space.views | 위, 앞, 옆에서 본 모양 | m.e5.cuboid.meaning | view-sum-not-max |
| m.e6.space.count | 쌓기나무의 개수 구하기 | m.e6.space.views | count-cells-only |
| m.e6.space.from-views | 앞, 옆에서 본 모양으로 쌓기나무 추리하기 | m.e6.space.count | fill-all-max |

- 새 오개념 3개의 아이 문장을 feedback.json 에 더한다.
- 쉬어가기: 건축 도면·물류 창고·CT 촬영 현장 카드, 퍼즐 3장(경쟁 문구 없음).
- 옆에서 본 모양은 순서가 헷갈리지 않도록 "앞줄, 뒷줄" 이름으로만 말하고, 왼쪽부터 순서로 묻는 것은 앞에서 본 모양만 쓴다.

## 2. 검증

`tests/content/e6-space-answers.test.ts`: 문제 그림의 칸 글자에서 위에서 본 모양을 다시 읽어 앞·옆 모양과 개수를 계산한다. 추리 문제와 영재 문제는 칸마다 높이를 모두 넣어 보는 완전 탐색, 입체 문제는 좌표로 쌓기나무와 드러난 면을 센다.

## 3. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 9단원 노드 표 추가
