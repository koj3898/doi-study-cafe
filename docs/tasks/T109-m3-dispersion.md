# T109 중3 7단원 대푯값과 산포도 (개념 노드와 단원 평가)

- 담당: Claude · 리뷰: Claude 자체 검토(Codex 사용 한도로 보호자 결정 2026-12-15 "Codex 없이 진행")
- 선행 작업: T61 중3 학습 순서, T64 단원 평가 기능, T108 원의 성질
- 요청: 보호자 (2026-12-14) "초6 나머지 단원과 중3과정까지 승인 없이 계속 이어서 작업 완료해줘"
- 브랜치: `claude/project-thread-deb9j2` (작업 환경 규칙상 이 브랜치 이름을 쓴다)

## 1. 범위

폴더 `content/math/m3/w07-dispersion/`, 영역 data-probability. 화면 코드 변경 없음.

| 노드 ID | 이름 | 선수 노드 |
| --- | --- | --- |
| m.m3.stat.representative | 중앙값과 최빈값 | m.m1.stat.average |
| m.m3.stat.deviation | 편차와 분산 | 1, m.m3.root.meaning |
| m.m3.stat.standard | 표준편차 | 2, m.m3.root.calc |
| m.m3.stat.compare | 자료의 분포 비교 | 1, 3 |

- 각 노드는 교과 5단계 3·3·3·5·2문항, 영재 3층 × 3문항, 쉬어가기 카드 2장(퍼즐 포함)과 오개념을 갖는다.
- 자료는 지문에 쉼표로 적고, 표준편차가 무리수이면 √a 또는 a√b 꼴의 수를 묻는다.
- 새 오개념 8개의 아이용 문장을 `content/meta/feedback.json`에 넣는다.
- 단원 평가 `content/math/m3/unit-tests/m.m3.ut.dispersion.json`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 복합 이상은 풀이 포함.

## 2. 검증

- 공통 도우미 `tests/content/stats-calc.ts`: 평균·중앙값·최빈값·분산·표준편차를 정의대로 계산하고 지문의 자료 목록을 읽는다.
- `tests/content/m3-statistics-answers.test.ts`: 노드의 정답 문제마다 자료를 읽어 다시 계산한다.
- `tests/content/m3-unit-test-dispersion-answers.test.ts`: 단원 평가 75문항을 다시 계산한다. 합친 집단과 변환한 자료는 조건에 맞는 자료를 직접 만들어 확인하고, 미지수는 정수를 하나씩 대입해 찾는다. 개념 학습과 지문이 겹치지 않는지도 본다.
- `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`.

## 3. 완료 기준

- [x] 4개 노드가 노드 기준 테스트와 정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항의 정답을 다시 계산해 확인하고, 정답을 일부러 바꾸면 테스트가 실패한다.
- [ ] 전체 콘텐츠·린트·타입·테스트와 CI E2E가 통과한다.
