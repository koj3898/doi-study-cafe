# T330 고2 수학(미적분Ⅰ) 13단원 적분 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T329, `docs/curriculum/h-math-sequence.md` 고2 13단원
- 요청: 보호자 (2026-12-24) "고증 수학 과정 작업 시작하자.", "34단원, 영어처럼 진행"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 12미적Ⅰ-03-01, 12미적Ⅰ-03-02, 12미적Ⅰ-03-03, 12미적Ⅰ-03-04, 12미적Ⅰ-03-05, 12미적Ⅰ-03-06. 폴더 `content/math/high/h2/w13-integrals/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| m.h2.int.indef | 부정적분 | m.h2.der.rules | 3층 |
| m.h2.int.definite | 정적분 | indef | 3층 + 🌟 4층 |
| m.h2.int.area | 곡선으로 둘러싸인 도형의 넓이 | definite | 3층 |
| m.h2.int.motion | 속도와 거리 | definite, m.h2.da.motion | 3층 |

- 노드마다 개념·원리·실생활·응용·심화 3·3·3·5·2문항, 영재 3층 × 3문항(힌트 3개 이상, 풀이·사고력 태그), 흥미 카드 2장, 단원 전체 오개념 4개(노드에 연결, 전역 피드백 문장 포함).
- 부정적분: 함수 F(x) 의 도함수가 f(x), 곧 F′(x) = f(x) 일 때 F(x) 를 f(x) 의 부정적분이라 하고 $\displaystyle\int f(x)\,dx$ = F(x) + C (C 는 적분상수) 로 나타낸다. f(x) 의 부정적분끼리는 상수만큼만 다르다. n 이 0 또는 자연수일 때 $\displaystyle\int x^{n}\,dx = \frac{x^{n+1}}{n+1} + C$ 이고, 0 이 아닌 상수 k 에 대하여 $\displaystyle\int kf(x)\,dx$ = k$\displaystyle\int f(x)\,dx$, $\displaystyle\int \{f(x) \pm  g(x)\}\,dx$ = $\displaystyle\int f(x)\,dx$ ± $\displaystyle\int g(x)\,dx$ 이다. 이를 이용해 다항함수의 부정적분을 구한다.
- 정적분: 닫힌구간 [a, b] 에서 연속인 함수 f(x) 의 한 부정적분을 F(x) 라 할 때 F(b) − F(a) 를 f(x) 의 a 에서 b 까지의 정적분이라 하고 $\displaystyle\int_{a}^{b} f(x)\,dx$ 로 나타낸다. 이 값은 어떤 부정적분을 골라도 같고, 구간에서 f(x) ≥ 0 이면 곡선 y = f(x) 와 x 축 및 두 직선 x = a, x = b 로 둘러싸인 도형의 넓이와 같다. 정적분은 실수배·합·차로 나누어 계산할 수 있고 $\displaystyle\int_{a}^{c} f(x)\,dx$ + $\displaystyle\int_{c}^{b} f(x)\,dx$ = $\displaystyle\int_{a}^{b} f(x)\,dx$ 이며, $\displaystyle\int_{a}^{a} f(x)\,dx$ = 0, $\displaystyle\int_{b}^{a} f(x)\,dx$ = −$\displaystyle\int_{a}^{b} f(x)\,dx$ 로 정한다. 또 f(t) 가 연속일 때 $\dfrac{d}{dx}\displaystyle\int_{a}^{x} f(t)\,dt = f(x)$ 이다.
- 곡선으로 둘러싸인 도형의 넓이: 닫힌구간 [a, b] 에서 연속인 함수 f(x) 에 대하여 곡선 y = f(x) 와 x 축 및 두 직선 x = a, x = b 로 둘러싸인 도형의 넓이는 $\displaystyle\int_{a}^{b} |f(x)|\,dx$ 이다. f(x) 의 부호가 바뀌는 점에서 구간을 나누어, f(x) ≤ 0 인 구간은 정적분 값의 부호를 바꾸어 더한다. 두 곡선 y = f(x), y = g(x) 와 두 직선 x = a, x = b 로 둘러싸인 도형의 넓이는 $\displaystyle\int_{a}^{b} |f(x) - g(x)|\,dx$ 이다. 두 곡선만으로 둘러싸인 도형은 양 끝 교점의 x 좌표를 a, b 로 잡고, 교점마다 두 곡선의 위아래가 바뀌는지 확인해 구간을 나누어 구한다.
- 속도와 거리: 수직선 위를 움직이는 점 P 의 시각 t 에서의 속도가 v(t) 이고 시각 t = a 에서의 위치가 x₀ 일 때, 시각 t 에서의 위치는 x₀ + $\displaystyle\int_{a}^{t} v(s)\,ds$ 이다. 시각 t = a 에서 t = b 까지 점 P 의 위치의 변화량은 $\displaystyle\int_{a}^{b} v(t)\,dt$ 이고, 움직인 거리는 $\displaystyle\int_{a}^{b} |v(t)|\,dt$ 이다. 속도의 부호가 바뀌면 운동 방향이 바뀌므로, 움직인 거리는 속도가 0 이 되는 시각에서 구간을 나누어 구한다.
- 단원 평가 `m.h2.ut.integrals`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이.
- 생성기: `/mnt/project-files/gen/hm/h2_integral.py`(도우미 `mlib.py`). 모든 정답은 sympy 로 계산한 값이다. 다음 단원 개념을 근거 없이 쓰지 않는다(T303 리뷰).

## 2. 검증

- `tests/content/h2-integrals-answers.test.ts`: 채점 문제 174개의 정답 표(고르기는 보기 글)와 채점 엔진이 정답을 정답으로 받는지.
- 노드 기준, 전역 피드백, 수식 표시(`math-text-high.test.ts`), 단원 평가 형식(`validate:content`), 연결표.
- 단원 평가 지문이 모든 수학 학습 문제와 띄어쓰기를 무시해도 겹치지 않는다(생성기 검사).

## 3. 완료 기준

- [x] 개념 노드 4개가 노드 기준·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
