# T60 올림피아드 4층 (단원마다 경시 최상위 문제)

- 담당: Claude
- 선행 작업: T11(영재 심화 트랙), 초5~중1 단원 콘텐츠(T14~T49)
- 브랜치: `claude/project-thread-vcu68x`
- 요청: 보호자 (2026-12-13) "초5-중3 각 단계에 해당하는 수학올림피아드 수준의 문제도 각 파트에 추가하는 거 가능해?" → 제안("영재 3층 위에 올림피아드 4층, 단원마다 2~3문제, 3층 통과 후 열림")에 "그렇게 해줘."

## 목표

각 단원에서 KMO(한국수학올림피아드) 초·중등부 1차 수준의 문제를 풀어 볼 수 있게 한다.
기출을 옮기지 않고, 같은 유형·같은 사고(경우 나누기, 불변량, 거꾸로 풀기, 일반화, 비둘기집, 보조선)로 **새로 만든다**(저작권).
그 단원 교과 범위 안의 지식만으로 풀리게 한다. 다음 학년 공식이 필요하면 내지 않는다.

## 1. 트랙 구조

T11 의 3층 위에 4층을 하나 더 둔다.

| 층 | 이름(아이 화면) | 수준 | 문제 수 | 열리는 조건 |
| --- | --- | --- | --- | --- |
| 4 | 🌟 올림피아드 | KMO 초·중등부 1차 수준 | 3 | 그 노드 3층(🏔️) 통과 |

- **단원마다 한 노드**에만 4층을 둔다(보통 단원의 마지막 노드, 아래 표). 3문제 중 1문제 이상 맞히면 통과.
- 교과 숙달도·익힘 판정과 무관하다(T11 과 같음). 시간 표시 없음, 틀리면 "좋은 시도야! 힌트를 하나 볼까?".
- 문제마다 사고력 태그, 힌트 3개 이상(뒤로 갈수록 구체적), 풀이 필수.
- 정답은 채점 엔진이 판정할 수 있는 형식(`number`, `fraction`, `number-set`, `choice`)으로 낸다. 서술·증명 문제는 넣지 않는다(검증이 안 되므로).
- 모든 정답은 `tests/content/olympiad-*.test.ts` 에서 계산·완전 탐색으로 다시 구해 확인한다.

## 2. 코드·DB 변경

- `GiftedTier` 에 4, `attempts.stage` 에 `gifted4`, `node_progress.gifted_tier` 범위 0~4.
- 마이그레이션 `supabase/migrations/20261213000000_olympiad_tier.sql` (운영 DB 는 보호자가 SQL 편집기에서 실행).
- 포인트: 4층 통과 80 (3층 50). 배지 🌟 "올림피아드 첫 별"(4층 첫 통과).
- 화면: 기존 트랙 화면(`/learn/[nodeId]/gifted?tier=4`)과 나의 진도 층 표시를 그대로 쓴다.

## 3. 4층을 두는 노드

| 학년 | 단원 | 노드 |
| --- | --- | --- |
| 초5 | 1 자연수의 혼합 계산 | m.e5.mixed.all |
| 초5 | 2 약수와 배수 | m.e5.multiple.lcm |
| 초5 | 3 규칙과 대응 | m.e5.rule.pattern |
| 초5 | 4 약분과 통분 | m.e5.frac.compare |
| 초5 | 5 분수의 덧셈과 뺄셈 | m.e5.frac.sub-mixed |
| 초5 | 6 다각형의 둘레와 넓이 | m.e5.area.trapezoid-rhombus |
| 초5 | 7 수의 범위와 어림하기 | m.e5.round.choose |
| 초5 | 8 분수의 곱셈 | m.e5.fmul.mixed |
| 초5 | 9 합동과 대칭 | m.e5.sym.point |
| 초5 | 10 소수의 곱셈 | m.e5.dmul.point-position |
| 초5 | 11 직육면체 | m.e5.cuboid.net |
| 초5 | 12 평균과 가능성 | m.e5.chance.number |
| 초6 | 1 분수의 나눗셈 | m.e6.fdiv.by-whole |
| 초6 | 2 각기둥과 각뿔 | m.e6.solid.nets |
| 초6 | 3 소수의 나눗셈 | m.e6.ddiv.whole-whole |
| 초6 | 4 비와 비율 | m.e6.ratio.percent |
| 초6 | 5 여러 가지 그래프 | m.e6.graph.choose |
| 초6 | 6 직육면체의 부피와 겉넓이 | m.e6.cuboid.unit |
| 초6 | 7 분수의 나눗셈 확장 | m.e6.fdiv.by-fraction |
| 초6 | 8 소수의 나눗셈 확장 | m.e6.ddiv.round-remainder |
| 초6 | 9 공간과 입체 | m.e6.space.from-views |
| 초6 | 10 비례식과 비례배분 | m.e6.prop.distribute |
| 초6 | 11 원의 넓이 | m.e6.circle.composite |
| 초6 | 12 원기둥, 원뿔, 구 | m.e6.round.cone-sphere |
| 중1 | 1 소인수분해 | m.m1.prime.gcd-lcm |
| 중1 | 2 정수와 유리수 | m.m1.int.mixed |
| 중1 | 3 문자의 사용과 식 | m.m1.expr.linear-calc |
| 중1 | 4 일차방정식 | m.m1.eq.apply |
| 중1 | 5 좌표평면과 그래프 | m.m1.coord.inverse |
| 중1 | 6 기본 도형 | m.m1.fig.parallel |
| 중1 | 7 작도와 합동 | m.m1.cong.congruence |
| 중1 | 8 평면도형의 성질 | m.m1.poly.angles |
| 중1 | 9 입체도형의 성질 | m.m1.solid.pyramid-sphere |
| 중1 | 10 자료의 정리와 해석 | m.m1.stat.relative |
| 중2 | 1 유리수와 순환소수 | m.m2.rational.to-frac |
| 중2 | 2 식의 계산 | m.m2.expr.mixed |
| 중2 | 3 일차부등식 | m.m2.ineq.apply |
| 중2 | 4 연립일차방정식 | m.m2.system.apply |
| 중2 | 5 일차함수 | m.m2.func.relation |
| 중2 | 6 삼각형과 사각형의 성질 | m.m2.quad.properties |
| 중2 | 7 도형의 닮음 | m.m2.sim.apply |
| 중2 | 8 피타고라스 정리 | m.m2.pyth.distance |
| 중2 | 9 경우의 수와 확률 | m.m2.prob.calc |
| 중3 | 1 제곱근과 실수 | m.m3.root.calc |
| 중3 | 2 다항식의 곱셈과 인수분해 | m.m3.poly.factor-apply |
| 중3 | 3 이차방정식 | m.m3.quad.apply |
| 중3 | 4 이차함수 | m.m3.qfunc.expression |
| 중3 | 5 삼각비 | m.m3.trig.apply |
| 중3 | 6 원의 성질 | m.m3.circle.apply |
| 중3 | 7 대푯값과 산포도 | m.m3.stat.standard |
| 중3 | 8 상관관계 | m.m3.corr.interpret |
| 고1 | 1 다항식의 연산 | m.h1.poly.divide |
| 고1 | 2 나머지정리와 인수분해 | m.h1.poly.factor |
| 고1 | 3 복소수 | m.h1.cplx.calc |
| 고1 | 4 이차방정식 | m.h1.qeq.build |
| 고1 | 5 이차방정식과 이차함수 | m.h1.qf.extreme |
| 고1 | 6 여러 가지 방정식 | m.h1.eqn.quadquad |
| 고1 | 7 여러 가지 부등식 | m.h1.ineq.quad |
| 고1 | 8 경우의 수 | m.h1.cnt.comb |
| 고1 | 9 행렬 | m.h1.mat.mult |
| 고1 | 10 평면좌표와 직선 | m.h1.crd.line |
| 고1 | 11 원의 방정식과 도형의 이동 | m.h1.cir.position |
| 고1 | 12 집합 | m.h1.set.ops |
| 고1 | 13 명제 | m.h1.prop.absineq |
| 고1 | 14 함수 | m.h1.func.inverse |
| 고1 | 15 유리함수와 무리함수 | m.h1.ri.ratgraph |
| 고2 | 1 지수와 로그 | m.h2.exp.log |
| 고2 | 2 지수함수와 로그함수 | m.h2.ef.equation |
| 고2 | 3 삼각함수 | m.h2.trig.relation |
| 고2 | 4 삼각함수의 그래프 | m.h2.tg.equation |
| 고2 | 5 사인법칙과 코사인법칙 | m.h2.law.area |
| 고2 | 6 등차수열과 등비수열 | m.h2.seq.sum |
| 고2 | 7 수열의 합과 수학적 귀납법 | m.h2.ser.induct |
| 고2 | 8 함수의 극한 | m.h2.lim.coef |
| 고2 | 9 함수의 연속 | m.h2.cont.ivt |
| 고2 | 10 미분계수와 도함수 | m.h2.der.rules |
| 고2 | 11 도함수의 활용 (1) | m.h2.dg.extrema |
| 고2 | 12 도함수의 활용 (2) | m.h2.da.equation |
| 고2 | 13 적분 | m.h2.int.definite |
| 고3 | 1 여러 가지 순열 | m.h3.perm.path |
| 고3 | 2 중복조합과 이항정리 | m.h3.comb.hsol |
| 고3 | 3 확률의 뜻과 활용 | m.h3.prob.comp |
| 고3 | 4 조건부확률 | m.h3.cond.indep |
| 고3 | 5 확률분포 | m.h3.dist.binom |
| 고3 | 6 통계적 추정 | m.h3.est.mean |

- 중2·중3 17개 단원은 T260(2026-12-17)에서 같은 방식으로 추가했다.
- 고등 수학 단원(T303~, `docs/curriculum/h-math-sequence.md`)도 단원마다 한 노드에 4층을 두고 이 표에 한 줄씩 더한다.

## 4. 완료 기준

- [ ] 4층 열림 조건(3층 통과), 포인트·배지, `gifted4` 기록 단위 테스트와 RLS 테스트
- [ ] 마이그레이션 파일과 PR 본문에 운영 DB 실행 안내
- [ ] 위 표의 34개 노드에 4층 3문제씩, 스키마·노드 기준 테스트 통과(4층이 있는 노드 = 위 표)
- [ ] 모든 4층 정답을 계산·완전 탐색으로 검증하는 테스트
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 통과

## 범위 밖

- 실제 기출 수록, 시간 재기 모의고사, 서술형(증명) 올림피아드 문제. (중2·중3 4층은 T260 에서 추가)
