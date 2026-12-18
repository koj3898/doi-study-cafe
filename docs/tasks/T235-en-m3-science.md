# T235 중3 영어 2단원 Science Today (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m2.invent.passive`(중2 2단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-03, 9영01-07. 폴더 `content/english/middle/m3/w02-science/`.

- `en.m3.science.words` 과학 설명문 단어 · vocab · 선수 없음 · 영재 3층
- `en.m3.science.participle` 분사의 명사 수식, 현재완료진행 · form · 선수 words, en.m2.invent.passive · 영재 3층
- `en.m3.science.read` 설명문 읽고 중심 내용과 함축 의미 찾기 · reading · 선수 participle · 영재 3층 + 🌟 4층
- `en.m3.science.theme` 월드 테마: 유전자 편집 작물, 먹어도 될까? (과학) · writing · 선수 read

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 5개(`en-msci-*`, feedback.json).
- 분사 고르기는 뒤에 목적어가 오면 -ing, by ~가 오면 p.p.처럼 답이 하나로 정해지는 자리만 낸다(falling/fallen leaves처럼 둘 다 되는 꼴은 보기로 내지 않음).
- 현재완료진행 오답 보기는 has/have 불일치, been·-ing 빠짐 같은 비문만 쓰고, 현재완료(has rained)처럼 바른 다른 꼴은 내지 않는다. 상태 동사(know 등)는 다루지 않는다.
- 감정 분사(boring/bored)는 심화 카드에서 소개하고 단원 평가 G층에서만 묻는다.
- 과학 사실은 교과서 수준의 일반 사실만 쓰고(물은 해수면에서 100°C에 끓는다 등), 실험·연구는 지어낸 예시로 둔다. 테마는 특정 나라 승인·제품 이름을 쓰지 않는다.
- 단원 평가 `en.m3.ut.science`: 3회 × 25문항, 회마다 듣기. 올림피아드는 평균·시간·길이 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m3_science.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m3-science-answers.test.ts`(채점 문제 156개).
- 계산 문제와 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
