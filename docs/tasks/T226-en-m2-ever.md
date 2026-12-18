# T226 중2 영어 1단원 Have You Ever...? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m1.past.verbs`, `en.m1.past.pastprog`(중1 3단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-04, 9영02-01, 9영02-11. 폴더 `content/english/middle/m2/w01-ever/` (중2 영어 첫 단원).

- `en.m2.ever.pp` 과거분사 형태와 소리 · vocab · 선수 en.m1.past.verbs · 영재 3층
- `en.m2.ever.perfect` 현재완료 (경험·계속) · form · 선수 pp, en.m1.past.pastprog · 영재 3층
- `en.m2.ever.talk` 경험 묻고 답하기 · speaking · 선수 perfect · 영재 3층 + 🌟 4층
- `en.m2.ever.theme` 월드 테마: 여행지 쓰레기, 관광객의 책임은? (사회) · writing · 선수 talk

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mevr-*`, feedback.json).
- 과거분사는 과거형과 가려 쓰기, -ed 세 소리(/t/·/d/·/ɪd/)를 함께 다룬다.
- 현재완료는 경험(ever, never, ~ times)과 계속(for/since)만 다룬다. 완료·결과 용법(have lost, have gone to 등)은 중3 이후로 미뤄 이 단원 문제에 넣지 않았다(PR 260 Codex P1 반영).
- 현재완료와 과거형 고르기는 yesterday·ago·for·since 같은 때 말로 답이 하나가 되게 했다.
- 대화 노드는 Yes, I have. 짧은 대답과, 자세한 때는 과거형(When did you ~?)으로 묻기를 다룬다.
- 단원 평가 `en.m2.ut.ever`: 3회 × 25문항, 회마다 듣기. 올림피아드는 기간 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_ever.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-ever-answers.test.ts`(채점 문제 156개).
- 기간 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
