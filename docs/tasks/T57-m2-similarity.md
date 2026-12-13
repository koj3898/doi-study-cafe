# T57 중2 7단원 도형의 닮음

- 담당: Claude · 리뷰: Codex
- 선행 작업: T56(중2 삼각형과 사각형의 성질)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T57-m2-similarity`

## 1. 범위

폴더 `content/math/m2/w07-similarity/`, 영역 geometry-measurement. 화면 코드 변경 없음(coord-plane 도형 그림 모드).

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m2.sim.meaning | 닮은 도형과 닮음비 | m.e5.sym.congruent | similarity-ratio-reversed, similar-correspond-order, same-shape-name-similar, area-ratio-linear |
| m.m2.sim.triangle | 삼각형의 닮음 조건 | 1, m.m1.cong.congruence | sas-angle-not-included, similar-correspond-order, similarity-ratio-reversed |
| m.m2.sim.parallel | 평행선과 선분의 길이의 비 | 2, m.m1.fig.parallel | parallel-ratio-db, trapezoid-midline-sum, area-ratio-linear |
| m.m2.sim.apply | 닮음의 활용 | 3 | scale-unit-convert, similarity-ratio-reversed, area-ratio-linear |

- 닮은 도형의 넓이·부피의 비(m² : n², m³ : n³)는 1단원 노드에서 소개하고 활용 노드에서 축척·모형·그릇 문제로 다시 쓴다.
- 삼각형의 무게중심과 피타고라스 정리가 필요한 문제는 넣지 않았다. 직각삼각형의 닮음(AB² = BH × BC 등)은 답이 자연수·유한소수가 되도록 수를 골랐다.

## 2. 검증

- `tests/content/m2-similarity-answers.test.ts`: 길이 문제는 조건대로 좌표 위에 삼각형·사다리꼴·평행사변형을 만들어 교점과 길이를 재고, "거리와 상관없다"는 문제(두 기둥의 줄 교점)는 여러 거리에서 같은 값인지 본다. 넓이·부피 문제는 닮음비 k 를 직접 제곱·세제곱해 비교한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념 8개가 feedback.json 에 연결된다.
- [x] 단계마다 생활 문제와 3층 영재 문제(태그·힌트 3개·풀이)를 갖춘다.
