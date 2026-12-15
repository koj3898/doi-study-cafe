# T104 중3 2단원 다항식의 곱셈과 인수분해 (개념 노드와 단원 평가)

- 담당: Claude · 리뷰: Claude 자체 검토(Codex 사용 한도로 보호자 결정 2026-12-15 "Codex 없이 진행")
- 선행 작업: T61 중3 학습 순서, T64 단원 평가 기능, T103 제곱근과 실수
- 요청: 보호자 (2026-12-14) "초6 나머지 단원과 중3과정까지 승인 없이 계속 이어서 작업 완료해줘"
- 브랜치: `claude/project-thread-deb9j2` (작업 환경 규칙상 이 브랜치 이름을 쓴다)

## 1. 범위

폴더 `content/math/m3/w02-polynomial-factor/`, 영역 change-relation. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m3.poly.multiply | 다항식의 곱셈 | m.m2.expr.polynomial |
| m.m3.poly.identities | 곱셈 공식 | 1 |
| m.m3.poly.factor | 인수분해 | 2, m.m1.prime.factorize |
| m.m3.poly.factor-apply | 인수분해의 활용 | 3 |

- 각 노드는 교과 5단계 3·3·3·5·2문항, 영재 3층 × 3문항, 쉬어가기 카드 2장(퍼즐 포함)과 오개념을 갖는다.
- 답은 계수·상수항·식의 값처럼 정수 하나로 묻는다. 음수 답에는 부호 입력 안내를 붙인다.
- 새 오개념 8개의 아이용 문장을 `content/meta/feedback.json`에 넣는다.
- 단원 평가 `content/math/m3/unit-tests/m.m3.ut.polynomial-factor.json`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이 포함.

## 2. 검증

- `tests/content/poly-coef.ts`: x 에 0, 1, 2, … 를 넣은 값으로 다항식의 계수를 정확히 되살리는 테스트 도우미(중3 공용).
- `tests/content/m3-polynomial-answers.test.ts`: 노드의 수 정답 문제마다 전개·항등식 대입·모든 경우 세기로 정답을 다시 구한다.
- `tests/content/m3-unit-test-polynomial-factor-answers.test.ts`: 단원 평가 75문항을 같은 방법으로 다시 구하고, 개념 학습과 지문이 겹치지 않는지 본다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항의 정답을 다시 계산해 확인하고, 정답을 일부러 바꾸면 테스트가 실패한다.
- [ ] 전체 콘텐츠·린트·타입·테스트와 CI E2E가 통과한다.
