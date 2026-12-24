# T303 고1 수학(공통수학1) 1단원 다항식의 연산 (개념 노드·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`, 한도가 차 있으면 별도 Claude 리뷰어)
- 선행: T302, `docs/curriculum/h-math-sequence.md` 고1 1단원
- 요청: 보호자 (2026-12-24) "고증 수학 과정 작업 시작하자.", "34단원, 영어처럼 진행"
- 병합: 자동 검사와 리뷰에서 지적이 없으면 Claude 가 병합. DB 변경 없음.

## 1. 범위

성취기준 10공수1-01-01. 폴더 `content/math/high/h1/w01-polynomial-ops/`.

| 노드 ID | 이름 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- |
| m.h1.poly.arrange | 다항식의 정리와 덧셈·뺄셈 | m.m3.poly.identities | 3층 |
| m.h1.poly.multiply | 다항식의 곱셈과 곱셈 공식의 변형 | arrange, m.m3.poly.identities | 3층 |
| m.h1.poly.divide | 다항식의 나눗셈 | multiply | 3층 + 🌟 4층 |

- 노드마다 개념·원리·실생활·응용·심화 3·3·3·5·2문항, 영재 3층 × 3문항(힌트 3개 이상, 풀이·사고력 태그), 흥미 카드 2장(생활 속 수학·퍼즐), 오개념 11개(전역 피드백 문장 포함).
- 다항식의 정리(내림차순·오름차순), 덧셈·뺄셈(빼는 식의 모든 항 부호), 곱셈 공식((a + b + c)², 세제곱, a³ ± b³), 곱셈 공식의 변형, 다항식의 나눗셈(A = BQ + R, 조립제법).
- 단원 평가 `m.h1.ut.polynomial-ops`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이.
- 생성기: `/mnt/project-files/gen/hm/h1_polyops.py`(도우미 `mlib.py`). 모든 정답은 sympy 로 전개·나눗셈·대입해 계산한 값이다. 직육면체 문제는 실제 세 모서리(예: 1, 2, 5)에서 합과 겉넓이를 만들어, 그런 직육면체가 있는 숫자만 쓴다. a + b, ab 로 묻는 문제는 a, b 가 실수가 되는 값만 쓴다.

## 2. 검증

- `tests/content/h1-polynomial-ops-answers.test.ts`: 채점 문제 150개의 정답 표(고르기는 보기 글)와 채점 엔진이 정답을 정답으로 받는지.
- 노드 기준(`node-standards.test.ts`), 전역 피드백(`feedback-text.test.ts`), 수식 표시(`math-text-high.test.ts`), 단원 평가 형식(`validate:content`).
- 단원 평가 지문이 모든 수학 학습 문제와 띄어쓰기를 무시해도 겹치지 않는다(생성기 검사).

## 3. 완료 기준

- [x] 개념 노드 3개가 노드 기준·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다 (CI).
