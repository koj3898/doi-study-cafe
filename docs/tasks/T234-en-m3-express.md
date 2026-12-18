# T234 중3 영어 1단원 Express Yourself (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m2.person.who`(중2 3단원), `en.m2.music.recommend`(중2 7단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-02, 9영02-06, 9영02-10. 폴더 `content/english/middle/m3/w01-express/` (중3 영어 첫 폴더).

- `en.m3.express.words` 감정·태도 단어 · vocab · 선수 없음 · 영재 3층
- `en.m3.express.what` 관계대명사 what, It is ~ that 강조 · form · 선수 words, en.m2.person.who · 영재 3층
- `en.m3.express.talk` 감정과 의견을 강조해 말하기 · speaking · 선수 what, en.m2.music.recommend · 영재 3층 + 🌟 4층
- `en.m3.express.theme` 월드 테마: 투표 나이, 몇 살이 알맞을까? (시사) · writing · 선수 talk

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 5개(`en-mex-*`, feedback.json).
- what 고르기 문제는 앞에 꾸밈받는 명사가 없는 자리만 내고, 명사가 있는 자리는 that이 답이 되게 했다(what·that이 둘 다 맞는 보기 없음).
- It is ~ that 강조는 that만 다룬다(강조 who·which는 다루지 않음). 동사 강조 do, 수사 의문문은 심화 카드에서만 소개하고 단원 평가 G·O 층에서만 묻는다.
- 테마는 특정 나라·법 개정 사실 대신 "한국은 18살", "몇몇 나라는 일부 선거에서 16살"처럼 널리 알려진 사실만 쓴다. 실존 인물 없음.
- 단원 평가 `en.m3.ut.express`: 3회 × 25문항, 회마다 듣기. 올림피아드는 비율 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m3_express.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m3-express-answers.test.ts`(채점 문제 156개).
- 비율·시간 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
