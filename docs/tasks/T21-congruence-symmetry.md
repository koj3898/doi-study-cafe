# T21 초5 9단원 콘텐츠: 합동과 대칭

- 담당: Claude · 리뷰: Codex
- 선행 작업: T14(노드 작성 기준), T15(쉬어가기 카드 출처), T16~T20(검증 방식)
- 요청: 보호자 (2026-12-13) "계속 진행해" → 로드맵 3단계 "초5 전 단원 콘텐츠"
- 브랜치: `feat/T21-congruence-symmetry`

## 1. 범위

`docs/curriculum/e5-sequence.md` 9단원. 노드 4개, 폴더 `content/math/e5/w09-congruence-symmetry/`, 영역 `geometry-measurement`.

| # | 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- | --- |
| 1 | m.e5.sym.congruent | 도형의 합동 | m.e5.area.triangle |
| 2 | m.e5.sym.congruent-parts | 합동인 도형의 성질 (대응점·대응변·대응각) | 1 |
| 3 | m.e5.sym.line | 선대칭도형과 그 성질 | 2 |
| 4 | m.e5.sym.point | 점대칭도형과 그 성질 | 3 |

## 2. 시각 도구 `grid-figure` (모눈 도형)

대칭 단원은 그림이 있어야 하므로 시각 도구를 하나 더한다. 콘텐츠 JSON에서 설정만 바꿔 쓴다.

| 설정 | 뜻 |
| --- | --- |
| `rows`, `cols` | 모눈 칸 수 (칸은 정사각형) |
| `cells` | 색칠된 칸 `[행, 열]` (0부터) |
| `axes` | 대칭축 `{ "dir": "vertical" \| "horizontal", "at": 격자선 번호 }` (점선) |
| `center` | 대칭의 중심 `[x, y]` (격자선 좌표, 점) |
| `interactive` | 칸을 눌러 색칠해 볼 수 있다 (정답 판정은 수 입력으로 따로 한다) |

- 문제에 그림을 붙일 수 있게, 문제 화면의 그림은 문제마다 새로 그린다(이전 문제에서 칠한 칸이 남지 않도록 `key`).
- `/dev/ui` 에 예시를 두고 e2e 로 축 표시·칸 색칠을 확인한다.

## 3. 작성 기준

T14 2절과 같다. 역사 카드는 출처를 달고 `reviewed: true`(T15). 퍼즐은 경쟁 대신 혼자 탐구·함께 나누기(T18).

- 오개념 6종: `similar-as-congruent`, `orientation-matters`, `wrong-correspond`, `diagonal-axis`, `half-distance`, `line-point-confuse`. 아이용 문장은 `content/meta/feedback.json`.
- 문제 화면에는 소개 글이 보이지 않으므로, 대응점 짝 같은 조건은 문제 문장마다 다시 적는다.
- 막대 7개 숫자 문제는 1·6·7·9 를 쓰는 방식을 문장에 적는다.

## 4. 검증

`tests/content/symmetry-answers.test.ts`: 도형을 좌표·칸 모음으로 만들어 돌리고 뒤집어 정답을 다시 구한다.
점판 삼각형·정사각형(세 변 길이로 합동 판정), 폴리오미노(4칸·5칸) 생성과 대칭 판정, 모눈을 합동인 두 조각으로 나누기, 대칭 색칠 수(완전 탐색), 막대 숫자 돌리기·뒤집기, 문제 그림에서 더 칠할 칸 수.

## 5. 완료 기준

- [x] 4개 노드가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] 오개념 6종 문장이 feedback.json 에 있다
- [x] `grid-figure` 도구와 e2e 확인
- [x] `e5-sequence.md` 노드 표 추가
