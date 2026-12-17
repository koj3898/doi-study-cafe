# T258 초5 4단원 약분과 통분, 5단원 분수의 덧셈과 뺄셈 단원 평가

- 담당: Claude
- 선행 작업: T64 단원 평가 기능, T14(초5 MVP 분수 단원)
- 브랜치: `claude/project-thread-b1037q`
- 요청: 보호자 (2026-12-17) 진행 현황 점검 뒤 "1,2 번 해결하자" (2번이 이 작업). 초5 12개 단원 중 이 두 단원만 25문항 × 3회 단원 평가가 없고 단원 도전(`m.e5.ch.frac-simplify-common`)만 있었다.

## 범위

T64 형식으로 두 단원에 25문항씩 3회분을 넣는다. 회마다 기본 8·응용 7·복합 5·영재 3·올림피아드 2문항.

- `content/math/elementary/e5/unit-tests/m.e5.ut.frac-simplify.json` (약분과 통분): 크기가 같은 분수, 약분·기약분수, 공약수 세기, 통분(공통분모·분자), 크기 비교, 범위 안의 분수 세기, 진분수 중 기약분수 세기, 서로 다른 분수 세기(올림피아드). 노드: `m.e5.frac.equivalent`, `m.e5.frac.simplify`, `m.e5.frac.common-denominator`, `m.e5.frac.compare`.
- `content/math/elementary/e5/unit-tests/m.e5.ut.frac-add-sub.json` (분수의 덧셈과 뺄셈): 진분수·대분수의 덧셈과 뺄셈(받아올림·받아내림), 생활 문장제, 거꾸로 풀기, 둘레, □ 안의 수, 이어 붙인 테이프, 단위분수 쪼개기 합, 두 단위분수의 합 쌍 세기, 1/2 + 1/4 + …, 진분수 모두 더하기(올림피아드). 노드: `m.e5.frac.add-proper`, `m.e5.frac.add-mixed`, `m.e5.frac.sub-proper`, `m.e5.frac.sub-mixed`.

## 형식

- 계산 답은 기약분수(`requireSimplest`), 1 보다 크면 대분수 칸(`mixed`). "크기가 같은 분수를 써 봐"처럼 꼴이 정해진 답은 `acceptEquivalent: false`.
- 크기 비교는 고르기(보기 마지막은 "크기가 같다").
- 문장 끝 조사가 수 읽기에 따라 달라지지 않게 "… 인 분수", "… 일 때"처럼 썼다.
- 복합·영재·올림피아드는 풀이 필수. 개념 학습 문제와 문장이 겹치지 않는다.

## 완료 기준

- [x] 3회 × 25문항 수준별 배합과 형식 검사(`unitTestIssues`)
- [x] `tests/content/e5-unit-test-fractions-answers.test.ts`: 문제 문장 속 수를 차례로 읽어 같은 번호의 규칙으로 다시 계산·완전 탐색하고, 채점 엔진이 정답으로 받는지, 지문이 겹치지 않는지 확인
- [ ] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 통과 (CI)
