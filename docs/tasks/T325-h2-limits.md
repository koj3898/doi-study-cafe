# T325 고2 수학(미적분Ⅰ) 8단원 함수의 극한 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T324, `docs/curriculum/h-math-sequence.md` 고2 8단원
- 요청: 보호자 (2026-12-24) "고증 수학 과정 작업 시작하자.", "34단원, 영어처럼 진행"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 12미적Ⅰ-01-01, 12미적Ⅰ-01-02. 폴더 `content/math/high/h2/w08-limits/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| m.h2.lim.meaning | 함수의 극한의 뜻 | m.h1.ri.ratgraph, m.h1.func.meaning | 3층 |
| m.h2.lim.calc | 함수의 극한의 성질과 계산 | meaning | 3층 |
| m.h2.lim.coef | 극한을 이용한 미정계수와 대소 관계 | calc | 3층 + 🌟 4층 |

- 노드마다 개념·원리·실생활·응용·심화 3·3·3·5·2문항, 영재 3층 × 3문항(힌트 3개 이상, 풀이·사고력 태그), 흥미 카드 2장, 단원 전체 오개념 6개(노드에 연결, 전역 피드백 문장 포함).
- 함수의 극한의 뜻: x 가 a 가 아니면서 a 에 한없이 가까워질 때 f(x) 의 값이 일정한 값 L 에 한없이 가까워지면 f(x) 는 L 에 수렴한다고 하고 $\displaystyle\lim_{x\to a}$ f(x) = L 로 나타낸다. 이때 x = a 에서의 함숫값 f(a) 는 극한값과 다를 수도 있고, 정의되지 않아도 된다. x 가 a 보다 작으면서 a 에 가까워질 때의 극한을 좌극한, 크면서 가까워질 때의 극한을 우극한이라 하며, 극한값이 존재하려면 좌극한과 우극한이 모두 존재하고 서로 같아야 한다. f(x) 의 값이 한없이 커지면 양의 무한대로 발산한다고 한다.
- 함수의 극한의 성질과 계산: $\displaystyle\lim_{x\to a}$ f(x) = L, $\displaystyle\lim_{x\to a}$ g(x) = M (L, M 은 실수) 이면 cf(x), f(x) ± g(x), f(x)g(x) 의 극한은 각각 cL, L ± M, LM 이고, M ≠ 0 이면 f(x)/g(x) 의 극한은 L/M 이다. 분모와 분자가 모두 0 에 가까워지는 꼴은 인수분해하거나 근호를 유리화해 약분하고, x → ∞ 일 때 분수식은 분모의 최고차항으로 분모와 분자를 나눈다. ∞ − ∞ 꼴은 유리화하거나 묶어서 다른 꼴로 바꾼다.
- 극한을 이용한 미정계수와 대소 관계: $\displaystyle\lim_{x\to a}$ f(x)/g(x) 가 실수로 수렴하고 $\displaystyle\lim_{x\to a}$ g(x) = 0 이면 $\displaystyle\lim_{x\to a}$ f(x) = 0 이다. 또 수렴하는 극한값이 0 이 아니고 $\displaystyle\lim_{x\to a}$ f(x) = 0 이면 $\displaystyle\lim_{x\to a}$ g(x) = 0 이다. 이를 이용해 식의 미정계수를 구하고, x → ∞ 일 때의 극한으로 다항함수의 차수와 최고차항의 계수를 정한다. a 에 가까운 x 에서 f(x) ≤ h(x) ≤ g(x) 이고 lim f(x) = lim g(x) = L 이면 lim h(x) = L 이다.
- 단원 평가 `m.h2.ut.limits`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이.
- 생성기: `/mnt/project-files/gen/hm/h2_limits.py`(도우미 `mlib.py`). 모든 정답은 sympy 로 계산한 값이다. 다음 단원 개념을 근거 없이 쓰지 않는다(T303 리뷰).

## 2. 검증

- `tests/content/h2-limits-answers.test.ts`: 채점 문제 150개의 정답 표(고르기는 보기 글)와 채점 엔진이 정답을 정답으로 받는지.
- 노드 기준, 전역 피드백, 수식 표시(`math-text-high.test.ts`), 단원 평가 형식(`validate:content`), 연결표.
- 단원 평가 지문이 모든 수학 학습 문제와 띄어쓰기를 무시해도 겹치지 않는다(생성기 검사).

## 3. 완료 기준

- [x] 개념 노드 3개가 노드 기준·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
