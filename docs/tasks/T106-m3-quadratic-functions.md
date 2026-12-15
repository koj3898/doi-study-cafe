# T106 중3 4단원 이차함수 (개념 노드와 단원 평가)

- 담당: Claude · 리뷰: Claude 자체 검토(Codex 사용 한도로 보호자 결정 2026-12-15 "Codex 없이 진행")
- 선행 작업: T61 중3 학습 순서, T64 단원 평가 기능, T105 이차방정식
- 요청: 보호자 (2026-12-14) "초6 나머지 단원과 중3과정까지 승인 없이 계속 이어서 작업 완료해줘"
- 브랜치: `claude/project-thread-deb9j2` (작업 환경 규칙상 이 브랜치 이름을 쓴다)

## 1. 범위

폴더 `content/math/m3/w04-quadratic-functions/`, 영역 change-relation. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m3.qfunc.meaning | 이차함수의 뜻 | m.m2.func.meaning |
| m.m3.qfunc.graph | y=ax²의 그래프 | 1, m.m1.coord.plane |
| m.m3.qfunc.transform | 이차함수 그래프의 이동 | 2, m.m3.poly.identities |
| m.m3.qfunc.expression | 이차함수의 식 구하기 | 3 |

- 각 노드는 교과 5단계 3·3·3·5·2문항, 영재 3층 × 3문항, 쉬어가기 카드 2장(퍼즐 포함)과 오개념을 갖는다.
- 그래프는 그림 없이 꼭짓점·축·지나는 점·교점의 좌표와 길이, 넓이를 정수로 묻는다.
- 새 오개념 7개의 아이용 문장을 `content/meta/feedback.json`에 넣는다.
- 단원 평가 `content/math/m3/unit-tests/m.m3.ut.quadratic-functions.json`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이 포함.

## 2. 검증

- `tests/content/m3-quadratic-function-answers.test.ts`: 노드의 정답 문제마다 함숫값을 직접 계산하고, 꼭짓점은 양옆 값이 같은 대칭점을 찾아 정답을 다시 구한다.
- `tests/content/m3-unit-test-quadratic-functions-answers.test.ts`: 단원 평가 75문항을 같은 방법, 촘촘한 x 값에서의 직접 비교, 격자점 직접 세기로 다시 구하고, 개념 학습과 지문이 겹치지 않는지 본다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항의 정답을 다시 계산해 확인하고, 정답을 일부러 바꾸면 테스트가 실패한다.
- [ ] 전체 콘텐츠·린트·타입·테스트와 CI E2E가 통과한다.
