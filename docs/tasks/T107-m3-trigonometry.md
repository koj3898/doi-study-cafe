# T107 중3 5단원 삼각비 (개념 노드와 단원 평가)

- 담당: Claude · 리뷰: Claude 자체 검토(Codex 사용 한도로 보호자 결정 2026-12-15 "Codex 없이 진행")
- 선행 작업: T61 중3 학습 순서, T64 단원 평가 기능, T106 이차함수
- 요청: 보호자 (2026-12-14) "초6 나머지 단원과 중3과정까지 승인 없이 계속 이어서 작업 완료해줘"
- 브랜치: `claude/project-thread-deb9j2` (작업 환경 규칙상 이 브랜치 이름을 쓴다)

## 1. 범위

폴더 `content/math/m3/w05-trigonometry/`, 영역 geometry-measurement. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m3.trig.meaning | 삼각비의 뜻 | m.m2.sim.triangle, m.m2.pyth.theorem |
| m.m3.trig.values | 삼각비의 값 | 1, m.m3.root.calc |
| m.m3.trig.apply | 삼각비의 활용 | 2 |

- 각 노드는 교과 5단계 3·3·3·5·2문항, 영재 3층 × 3문항, 쉬어가기 카드 2장(퍼즐 포함, 역사 카드는 출처 확인)과 오개념을 갖는다.
- 삼각비 값은 기약분수로, 무리수가 나오는 길이·넓이는 a√3 꼴의 a처럼 정수로 답하게 한다. 삼각비 표가 필요한 활용 문제는 tan 값 등을 지문에 준다.
- 새 오개념 6개의 아이용 문장을 `content/meta/feedback.json`에 넣는다.
- 단원 평가 `content/math/m3/unit-tests/m.m3.ut.trigonometry.json`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이 포함.

## 2. 검증

- `tests/content/m3-trigonometry-answers.test.ts`: 노드의 정답 문제마다 삼각형을 좌표에 직접 그려 길이·각·넓이를 재어 정답을 다시 구한다. 특수한 각도 표 대신 Math 함수로 계산한다.
- `tests/content/m3-unit-test-trigonometry-answers.test.ts`: 단원 평가 75문항을 같은 방법(두 점 사이 거리, 신발끈 공식, 이분법으로 구한 관측 위치)으로 다시 구하고, 개념 학습과 지문이 겹치지 않는지 본다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 3개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항의 정답을 다시 계산해 확인하고, 정답을 일부러 바꾸면 테스트가 실패한다.
- [ ] 전체 콘텐츠·린트·타입·테스트와 CI E2E가 통과한다.
