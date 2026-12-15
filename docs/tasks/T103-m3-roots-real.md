# T103 중3 1단원 제곱근과 실수 (개념 노드와 단원 평가)

- 담당: Claude · 리뷰: Claude 자체 검토(Codex 사용 한도로 보호자 결정 2026-12-15 "Codex 없이 진행")
- 선행 작업: T61 중3 학습 순서, T64 단원 평가 기능, T101 피타고라스 정리
- 요청: 보호자 (2026-12-14) "초6 나머지 단원과 중3과정까지 승인 없이 계속 이어서 작업 완료해줘"
- 브랜치: `claude/project-thread-deb9j2` (작업 환경 규칙상 이 브랜치 이름을 쓴다)

## 1. 범위

중3에는 아직 콘텐츠가 없어서, 단원마다 개념 노드와 단원 평가를 한 PR로 만든다. 원래 T62로 잡아 두었던 이 단원을 T103으로 진행한다.

폴더 `content/math/m3/w01-roots-real/`, 영역 number-operation. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m3.root.meaning | 제곱근의 뜻과 성질 | m.m2.pyth.theorem |
| m.m3.root.real | 무리수와 실수 | 1, m.m2.rational.decimal |
| m.m3.root.calc | 근호를 포함한 식의 계산 | 1, m.m2.expr.mixed |

- 각 노드는 교과 5단계 3·3·3·5·2문항, 영재 3층 × 3문항, 쉬어가기 카드 2장(퍼즐 포함, 역사 카드는 출처 확인)과 오개념을 갖는다.
- 답이 무리수이면 a√b 꼴로 바꿔 a, b 나 그 합처럼 자연수로 답하게 한다.
- 새 오개념 9개의 아이용 문장을 `content/meta/feedback.json`에 넣는다.
- 단원 평가 `content/math/m3/unit-tests/m.m3.ut.roots-real.json`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이 포함.

## 2. 검증

- `tests/content/real-eval.ts`: 근호가 있는 식을 실수로 계산하는 테스트 도우미(중3 공용).
- `tests/content/m3-roots-answers.test.ts`: 노드 정답을 근호 식 계산과 완전 탐색으로 다시 구한다.
- `tests/content/m3-unit-test-roots-real-answers.test.ts`: 단원 평가 75문항을 근호 식 계산·모든 경우 대입으로 다시 구하고, 개념 학습과 지문이 겹치지 않는지 본다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항의 정답을 다시 계산해 확인하고, 정답을 일부러 바꾸면 테스트가 실패한다.
- [ ] 전체 콘텐츠·린트·타입·테스트와 CI E2E가 통과한다.
