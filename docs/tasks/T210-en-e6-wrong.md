# T210 초6 영어 1단원 What's Wrong? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 1단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-01, 6영01-04, 6영02-07. 폴더 `content/english/elementary/e6/w01-wrong/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.wrong.health | 몸·아픈 곳 단어 | vocab | 없음 | 3층 |
| en.e6.wrong.should | What's wrong? You should ___. | form | health, en.e5.can.can | 3층 |
| en.e6.wrong.listen | 대화 듣고 증상과 조언 찾기 | listening | should | 3층 + 🌟 4층 |
| en.e6.wrong.theme | 월드 테마: 하루 게임 시간, 얼마가 적당할까? | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 몸·아픈 곳 단어: headache·stomachache·toothache처럼 몸 + ache 낱말과 a cold·a fever·a sore throat를 익혀. 아픈 곳은 I have a ___.로 말해.
- What's wrong? You should ___.: What's wrong?으로 어디가 아픈지 묻고, You should ___. / You shouldn't ___.로 아픈 곳에 맞는 조언을 해. should 뒤에는 can처럼 동작 낱말을 그대로 써.
- 대화 듣고 증상과 조언 찾기: 아픈 사람과 의사·친구의 대화를 듣고, 누가 아픈지와 증상(I have a ___)을 먼저 찾고 조언(You should/shouldn't ___)을 따로 정리해.
- 올림피아드 4층: 대화 듣고 증상과 조언 찾기 노드.
- 월드 테마: 게임을 너무 오래 할 때 몸에 생기는 일을 영어 글로 읽고, 두 친구의 의견을 견준 뒤 하루 게임 시간에 대한 내 생각과 조언을 영어로 써 본다. (시사)
- 단원 평가 `en.e6.ut.wrong`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_wrong.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-wrong-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
