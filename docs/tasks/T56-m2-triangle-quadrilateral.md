# T56 중2 6단원 삼각형과 사각형의 성질

- 담당: Claude · 리뷰: Codex
- 선행 작업: T55(중2 일차함수)
- 요청: 보호자 (2026-12-13) "중2완료까지 계속 진행하자"
- 브랜치: `feat/T56-m2-triangle-quadrilateral`

## 1. 범위

폴더 `content/math/m2/w06-triangle-quadrilateral/`, 영역 geometry-measurement. 화면 코드 변경 없음(중1 `coord-plane` 의 grid:false·axes:false 도형 그림 모드 사용).

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m2.tri.isosceles | 이등변삼각형의 성질 | m.m1.cong.congruence | isosceles-apex-base-swap, isosceles-converse-side, exterior-angle-adjacent |
| m.m2.tri.right | 직각삼각형의 합동과 각의 이등분선 | 1 | hypotenuse-not-opposite-right, rhs-without-hypotenuse, aaa-congruence(중1 재사용) |
| m.m2.tri.center | 삼각형의 외심과 내심 | 2, m.m1.fig.position | circumcenter-incenter-swap, circumradius-full-hypotenuse, center-angle-formula-swap |
| m.m2.quad.properties | 평행사변형과 여러 가지 사각형 | 2, m.m1.fig.parallel | parallelogram-adjacent-equal, parallelogram-condition-insufficient, diagonal-property-mix |

- 외심·내심 노드의 선수를 순서 문서의 "1" 에서 "2"(직각삼각형의 합동)로 바꿨다. 내심의 성질은 각의 이등분선 성질(RHA)로 보이기 때문이다. `docs/curriculum/m2-sequence.md` 도 함께 고쳤다.
- 각 문제는 "(단위 ° 는 빼고 수만 답해.)" 로 끝내고, 그림이 있는 문제도 문장만으로 조건이 모두 드러나게 쓴다.
- 무게중심·닮음·피타고라스 정리가 필요한 문제는 넣지 않았다(7·8단원).

## 2. 검증

- `tests/content/m2-triangle-quadrilateral-answers.test.ts`: 정답을 공식으로 다시 쓰지 않고 문제 조건대로 좌표 위에 도형을 만들어(각으로 삼각형 만들기, 외심·내심 계산, 이등분선과 변의 교점, 수선의 발) 각·길이·넓이를 재서 비교한다. "점의 위치와 상관없다"는 문제(정삼각형 내부 점, ∠EAF = 45° 등)는 여러 위치에서 같은 값이 나오는지 확인한다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념 11개가 feedback.json 에 연결된다.
- [x] 단계마다 생활 문제와 3층 영재 문제(태그·힌트 3개·풀이)를 갖춘다.
