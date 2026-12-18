# T221 중1 영어 4단원 Rules and Manners (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.e6.wrong.should`(초6 1단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-02, 9영01-03. 폴더 `content/english/middle/m1/w04-rules/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m1.rules.words | 규칙·장소 표지 단어 | vocab | 없음 | 3층 |
| en.m1.rules.must | must, have to, should, 명령문 | form | words, en.e6.wrong.should | 3층 |
| en.m1.rules.read | 안내문·규칙 글 읽고 중심 내용 찾기 | reading | must | 3층 + 🌟 4층 |
| en.m1.rules.theme | 월드 테마: 교복, 꼭 입어야 할까? (사회) | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mrule-*`, feedback.json).
- 표지(No ___, Keep ___, Exit/Entrance, Push/Pull, Caution), must·have to·should·명령문, must not(금지)과 don't have to(필요 없음) 가리기, had to는 "더 해 보기"에서.
- 읽기 단원이라 안내문의 중심 내용·세부 내용 가리기, 조건 읽기(키·나이·요금)를 단계마다 넣었다. must not·don't have to 문제는 상황(휴일, 무료, 금지 장소)을 적어 답이 하나가 되게 했다.
- 단원 평가 `en.m1.ut.rules`: 3회 × 25문항, 회마다 듣기. 올림피아드는 조건 여러 개 읽기와 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m1_rules.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-rules-answers.test.ts`(채점 문제 156개).
- 요금·키·나이 조건 문제와 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
