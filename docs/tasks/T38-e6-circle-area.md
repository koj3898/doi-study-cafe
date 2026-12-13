# T38 초6 11단원 원의 넓이

- 담당: Claude · 리뷰: Codex
- 선행 작업: T18(초5 다각형의 둘레와 넓이), T35(소수의 나눗셈 확장)
- 요청: 보호자 (2026-12-13) 초6 남은 단원 계속 진행
- 브랜치: `feat/T38-e6-circle-area`

## 1. 범위

폴더 `content/math/e6/w11-circle-area/`, 영역 geometry-measurement. 원주율은 문제마다 "(원주율 3.14)" 처럼 문장에 밝힌다(3.1 을 쓰는 문제는 그렇게 적는다). 새 화면 코드 없이 글로만 도형을 설명한다.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.e6.circle.circumference | 원주와 원주율 | m.e5.area.perimeter, m.e6.ddiv.dec-dec | diameter-radius-swap |
| m.e6.circle.area | 원의 넓이 | m.e6.circle.circumference, m.e5.area.rectangle | area-as-circumference, diameter-radius-swap |
| m.e6.circle.composite | 원을 이용한 여러 가지 넓이 | m.e6.circle.area | ring-radius-subtract |

- 새 오개념 3개의 아이 문장을 feedback.json 에 더한다.
- 쉬어가기: 측량사·무대 감독·경기장 설계자 현장 카드, 퍼즐 3장(경쟁 문구 없음).

## 2. 검증

`tests/content/e6-circle-answers.test.ts`: 원주율 3.14 를 314 로 두고 정수로 계산해 소수 오차 없이 원주·넓이·합차를 다시 구한다. 오답 연결(반지름·지름 바꾸기, 원주 식으로 넓이, 반지름 차로 고리)이 실제 그 실수의 결과인지 확인한다.

## 3. 완료 기준

- [x] 노드 3개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `e6-sequence.md` 11단원 노드 표 추가
