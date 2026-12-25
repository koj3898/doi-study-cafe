# T321 고2 수학(대수) 4단원 삼각함수의 그래프 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T320, `docs/curriculum/h-math-sequence.md` 고2 4단원
- 요청: 보호자 (2026-12-24) "고증 수학 과정 작업 시작하자.", "34단원, 영어처럼 진행"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 12대수02-02. 폴더 `content/math/high/h2/w04-trig-graphs/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| m.h2.tg.graph | 삼각함수의 그래프 | m.h2.trig.define | 3층 |
| m.h2.tg.property | 삼각함수의 성질 | graph, m.h2.trig.relation | 3층 |
| m.h2.tg.equation | 삼각함수를 포함한 방정식과 부등식 | graph, property | 3층 + 🌟 4층 |

- 노드마다 개념·원리·실생활·응용·심화 3·3·3·5·2문항, 영재 3층 × 3문항(힌트 3개 이상, 풀이·사고력 태그), 흥미 카드 2장, 단원 전체 오개념 6개(노드에 연결, 전역 피드백 문장 포함).
- 삼각함수의 그래프: y = sin x, y = cos x 는 정의역이 실수 전체, 치역이 {y | −1 ≤ y ≤ 1} 이고 주기가 2π 인 주기함수이다. y = tan x 는 x = nπ + $\frac{\pi}{2}$ (n 은 정수) 에서 정의되지 않고 이 직선들이 점근선이며 주기는 π 이다. y = a sin (bx + c) + d, y = a cos (bx + c) + d 의 최댓값은 |a| + d, 최솟값은 −|a| + d, 주기는 2π/|b| 이고, y = a tan (bx + c) + d 의 주기는 π/|b| 이다.
- 삼각함수의 성질: 삼각함수의 그래프와 단위원에서 다음 성질이 성립한다. sin (2nπ + θ) = sin θ, cos (2nπ + θ) = cos θ, tan (nπ + θ) = tan θ. sin (−θ) = −sin θ, cos (−θ) = cos θ, tan (−θ) = −tan θ. sin (π ± θ) = ∓sin θ, cos (π ± θ) = −cos θ, tan (π ± θ) = ±tan θ. sin ($\frac{\pi}{2}$ ± θ) = cos θ, cos ($\frac{\pi}{2}$ ± θ) = ∓sin θ, tan ($\frac{\pi}{2}$ − θ) = 1/tan θ. 이를 이용하면 모든 각의 삼각함수 값을 0 이상 $\frac{\pi}{2}$ 이하의 각으로 바꿔 구할 수 있다.
- 삼각함수를 포함한 방정식과 부등식: sin x = k, cos x = k, tan x = k 꼴의 방정식은 y = sin x 등의 그래프와 직선 y = k 의 교점의 x좌표로 풀고, 부등식은 그래프가 직선보다 위 또는 아래에 있는 x 의 범위로 푼다. 주어진 범위 안의 해만 답이 되며, 삼각함수가 이차식으로 들어 있으면 sin x = t 등으로 치환하되 −1 ≤ t ≤ 1 임에 주의한다.
- 단원 평가 `m.h2.ut.trigraph`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이.
- 생성기: `/mnt/project-files/gen/hm/h2_trigraph.py`(도우미 `mlib.py`). 모든 정답은 sympy 로 계산한 값이다. 다음 단원 개념을 근거 없이 쓰지 않는다(T303 리뷰).

## 2. 검증

- `tests/content/h2-trig-graphs-answers.test.ts`: 채점 문제 150개의 정답 표(고르기는 보기 글)와 채점 엔진이 정답을 정답으로 받는지.
- 노드 기준, 전역 피드백, 수식 표시(`math-text-high.test.ts`), 단원 평가 형식(`validate:content`), 연결표.
- 단원 평가 지문이 모든 수학 학습 문제와 띄어쓰기를 무시해도 겹치지 않는다(생성기 검사).

## 3. 완료 기준

- [x] 개념 노드 3개가 노드 기준·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
