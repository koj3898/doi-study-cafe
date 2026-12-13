# T49 중1 10단원 자료의 정리와 해석

- 담당: Claude · 리뷰: Codex
- 선행 작업: T48(중1 입체도형의 성질)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T49-m1-statistics`

## 1. 범위

폴더 `content/math/m1/w10-statistics/`, 영역 data-probability. 화면 코드 변경 없음.

2022 개정 교육과정에서 대푯값(중앙값·최빈값)은 중3 에서 중1 로 옮겨졌다([9수04-01]). 그래서 이 단원 첫 노드로 둔다.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.stat.average | 대푯값 | m.e5.avg.use | median-unsorted, median-even-pick, mode-as-frequency |
| m.m1.stat.stem-leaf | 줄기와 잎 그림과 도수분포표 | 1 | stem-leaf-count-stems, class-boundary-wrong, class-width-count |
| m.m1.stat.histogram | 히스토그램과 도수분포다각형 | 2 | hist-area-no-width, polygon-area-differs, polygon-no-end-classes (+class-width-count) |
| m.m1.stat.relative | 상대도수와 그 그래프 | 3, m.e6.ratio.percent | relative-sum-not-one, relative-compare-count, relative-inverse |

- 새 오개념 12개의 아이 문장을 feedback.json 에 더한다.
- 줄기와 잎 그림·도수분포표·상대도수 분포표는 문제 문장 안에 KaTeX `array` 표로 넣는다(문제마다 표를 다시 붙임).
- 히스토그램·도수분포다각형은 `coord-plane` 생활 그래프(xLabel·yLabel)에 막대를 직사각형 polyline, 다각형을 점선 polyline 으로 그린다.
- 쉬어가기: 존 튜키·나이팅게일(역사, 출처), 평균 연봉·여론 조사(현장), 퍼즐 4장.

## 2. 검증

- `tests/content/m1-statistics-answers.test.ts`: 대푯값 조건 문제는 자연수 자료 완전 탐색, 줄기와 잎 문제는 문장 속 표에서 자료를 읽어 다시 계산, 히스토그램 문제는 그림의 막대 좌표에서 도수를 읽어 다시 계산(다각형 넓이 = 히스토그램 넓이도 확인).
- 화면 확인: 줄기와 잎 표, 히스토그램 스크린샷.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [ ] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [ ] m1-sequence.md 에 10단원 노드 표가 있다.
