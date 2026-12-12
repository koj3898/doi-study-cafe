# T18 초5 6단원 콘텐츠: 다각형의 둘레와 넓이

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(노드 작성 기준), T15(쉬어가기 카드 출처), T16·T17(검증 방식)
- 요청: 보호자 (2026-12-12) "다음 진행" → 로드맵 3단계 "초5 전 단원 콘텐츠"
- 브랜치: `feat/T18-polygon-area`

## 1. 범위

`docs/curriculum/e5-sequence.md` 6단원. 노드 5개, 폴더 `content/math/e5/shape-area/`, 영역 `geometry-measurement`(도형과 측정 — 이 영역의 첫 노드).

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e5.area.perimeter | 정다각형과 사각형의 둘레 | (초4 다각형) |
| 2 | m.e5.area.rectangle | 넓이의 단위와 직사각형의 넓이 | 1 |
| 3 | m.e5.area.parallelogram | 평행사변형의 넓이 | 2 |
| 4 | m.e5.area.triangle | 삼각형의 넓이 | 3 |
| 5 | m.e5.area.trapezoid-rhombus | 사다리꼴과 마름모의 넓이 | 4 |

## 2. 작성 기준

T14 2절과 같다. 역사·인물 카드는 출처를 달고 `reviewed: true`(T15).

- 오개념 6종: `perimeter-vs-area`(둘레·넓이 혼동), `perimeter-half`(가로 + 세로만 더함), `square-unit-scale`(1 m² = 100 cm²), `slant-as-height`(기울어진 변을 높이로), `forgot-half`(÷ 2 빠뜨림), `trapezoid-one-base`(사다리꼴 밑변 하나만). 아이용 문장은 `content/meta/feedback.json`.
- 그림 도구가 넓이 모형(모눈)뿐이라, 문제 문장만 읽고 도형을 떠올릴 수 있게 길이와 위치를 모두 글로 적는다.
- 넓이 단위는 cm², m², km² 로 쓰고 답 칸에는 수만 적는다.

## 3. 검증

`tests/content/area-answers.test.ts`: 교과 문제는 공식으로, 영재 문제는 좌표 넓이(신발끈 공식), 폴리오미노 완전 탐색, 정사각형 덮기 완전 탐색, 격자점 세기(픽의 정리)로 정답과 오답 연결 값을 다시 구한다.

## 4. 영향

도형과 측정 영역에 처음으로 노드가 생겨, 학습 레벨(T13)에 이 영역 레벨이 함께 표시된다. 추천 순서는 폴더 이름순이라 규칙과 대응 다음.

## 5. 완료 기준

- [x] 5개 노드가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] 오개념 6종 문장이 feedback.json 에 있다
- [x] `e5-sequence.md` 노드 표 추가
