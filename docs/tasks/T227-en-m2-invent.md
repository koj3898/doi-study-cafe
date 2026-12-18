# T227 중2 영어 2단원 Inventions (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m2.ever.pp`(중2 1단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-03, 9영01-04. 폴더 `content/english/middle/m2/w02-invent/`.

- `en.m2.invent.words` 발명·과정 단어 · vocab · 선수 없음 · 영재 3층
- `en.m2.invent.passive` 수동태 (be + 과거분사) · form · 선수 words, en.m2.ever.pp · 영재 3층
- `en.m2.invent.read` 발명 과정 글 읽고 순서·원인 찾기 · reading · 선수 passive · 영재 3층 + 🌟 4층
- `en.m2.invent.theme` 월드 테마: 일상을 바꾼 발명품 (과학) · writing · 선수 read

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-minv-*`, feedback.json).
- 낱말 가족(invent·inventor·invention)과 순서 말(First → Next/Then → Finally).
- 수동태는 현재·과거(is/are, was/were)와 by 행위자, made of/from을 다룬다. 미래 수동(will be)은 영재 층에서만 보여 준다.
- 읽기 노드는 과정 순서와 원인·결과(so, as a result, because, because of)를 가린다. 발명 이야기는 지어낸 인물(Lina)이나 널리 알려진 일반 과정(초콜릿, 병 전등)만 쓰고, 연도·인물 같은 확인이 필요한 사실은 넣지 않았다.
- 단원 평가 `en.m2.ut.invent`: 3회 × 25문항, 회마다 듣기. 올림피아드는 과정 시간 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_invent.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-invent-answers.test.ts`(채점 문제 156개).
- 시간 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
