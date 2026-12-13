# T23 초5 11단원 콘텐츠: 직육면체

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(노드 작성 기준), T15(쉬어가기 카드 출처), T21(`grid-figure` 도구)
- 요청: 보호자 (2026-12-13) "계속" → 로드맵 3단계 "초5 전 단원 콘텐츠"
- 브랜치: `feat/T23-cuboid`

## 1. 범위

`docs/curriculum/e5-sequence.md` 11단원. 노드 3개, 폴더 `content/math/e5/w11-cuboid/`, 영역 `geometry-measurement`.
겉넓이·부피는 2022 개정에서 6학년 내용이라 다루지 않는다(모서리 길이의 합까지만).

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e5.cuboid.meaning | 직육면체와 정육면체 (면·모서리·꼭짓점) | m.e5.area.rectangle |
| 2 | m.e5.cuboid.faces | 직육면체의 성질과 겨냥도 | 1 |
| 3 | m.e5.cuboid.net | 정육면체와 직육면체의 전개도 | 2 |

## 2. `grid-figure` 칸 글자

전개도의 면 이름·주사위 눈을 보이기 위해 `labels: [행, 열, 글자][]` 설정을 더한다. 읽기용 이름(aria-label)에도 들어간다. `/dev/ui` 예시와 e2e 로 확인한다.

## 3. 작성 기준

T14 2절과 같다. 역사 카드는 출처를 달고 `reviewed: true`(T15). 퍼즐은 경쟁 대신 혼자 탐구·함께 나누기(T18).

- 오개념 6종: `edge-vertex-confuse`, `cube-cuboid-confuse`, `parallel-as-perpendicular`, `hidden-count`, `net-overlap`, `opposite-adjacent`. 아이용 문장은 `content/meta/feedback.json`.
- 전개도 문제는 문제마다 그림(모눈 칸 + 숫자)을 붙이고, 문장에서 "그림"을 가리킨다(문제 화면에 그림이 함께 보임).

## 4. 검증

`tests/content/cuboid-answers.test.ts`: 전개도는 정육면체를 굴려 실제로 접어 보고(겹치면 전개도 아님) 마주 보는 면을 구한다. 6칸 폴리오미노 35가지에서 전개도 11가지를 골라 대칭·줄 길이를 센다. 정육면체 꼭짓점 삼각형·정사각형, 직육면체 쌓기(곱 분해), 겉면 색칠 후 자르기는 완전 탐색한다.

## 5. 완료 기준

- [x] 3개 노드가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] 오개념 6종 문장이 feedback.json 에 있다
- [x] `grid-figure` 칸 글자와 e2e 확인
- [x] `e5-sequence.md` 노드 표 추가
