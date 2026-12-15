# T108 중3 6단원 원의 성질 (개념 노드와 단원 평가)

- 담당: Claude · 리뷰: Claude 자체 검토(Codex 사용 한도로 보호자 결정 2026-12-15 "Codex 없이 진행")
- 선행 작업: T61 중3 학습 순서, T64 단원 평가 기능, T107 삼각비
- 요청: 보호자 (2026-12-14) "초6 나머지 단원과 중3과정까지 승인 없이 계속 이어서 작업 완료해줘"
- 브랜치: `claude/project-thread-deb9j2` (작업 환경 규칙상 이 브랜치 이름을 쓴다)

## 1. 범위

폴더 `content/math/m3/w06-circle/`, 영역 geometry-measurement. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m3.circle.chord | 원의 현 | m.m2.tri.center |
| m.m3.circle.angle | 원주각 | 1, m.m1.circle.sector |
| m.m3.circle.tangent | 원의 접선 | 1, m.m2.pyth.theorem |
| m.m3.circle.apply | 원의 성질 활용 | 2, 3 |

- 각 노드는 교과 5단계 3·3·3·5·2문항, 영재 3층 × 3문항, 쉬어가기 카드 2장(퍼즐 포함)과 오개념을 갖는다.
- 그림 없이 문장으로 길이·각을 묻고, 각도 답에는 단위 안내를 붙인다.
- 새 오개념 8개의 아이용 문장을 `content/meta/feedback.json`에 넣는다.
- 단원 평가 `content/math/m3/unit-tests/m.m3.ut.circle.json`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이 포함.

## 2. 검증

- `tests/content/m3-circle-answers.test.ts`: 노드의 정답 문제마다 원과 점을 좌표에 직접 놓고 길이·각·넓이를 재어 정답을 다시 구한다. 현의 성질·원주각·접선의 성질을 공식으로 쓰지 않는다.
- `tests/content/m3-unit-test-circle-answers.test.ts`: 단원 평가 75문항을 같은 방법(이분법으로 찾은 접점, 직선의 교점, 격자점 직접 세기)으로 다시 구하고, 개념 학습과 지문이 겹치지 않는지 본다.
- 이 검증에서 "둘레 30, 내접원 반지름 3인 삼각형"은 존재하지 않음(둘레 30이면 반지름은 최대 약 2.89)을 찾아 반지름 2(예: 5, 12, 13 삼각형)로 고쳤다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항의 정답을 다시 계산해 확인하고, 정답을 일부러 바꾸면 테스트가 실패한다.
- [ ] 전체 콘텐츠·린트·타입·테스트와 CI E2E가 통과한다.
