# T209 초5 영어 8단원 My Plan (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초5 8단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-06, 6영02-08, 6영02-09. 폴더 `content/english/elementary/e5/w08-plan/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.plan.words | 주말·방학 활동 단어 | vocab | 없음 | 3층 |
| en.e5.plan.going | I'm going to ___. / I will ___. | form | words | 3층 |
| en.e5.plan.write | 내 계획 쓰기 | writing | going, en.e5.past.diary | 3층 + 🌟 4층 |
| en.e5.plan.theme | 월드 테마: 일회용품 줄이기, 내가 할 수 있는 일 | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 주말·방학 활동 단어: go camping·go fishing·visit my grandparents·take pictures 같은 주말·방학 활동 낱말을 익혀. 놀이·운동을 하러 갈 때는 go + -ing로 말하고, tomorrow·next week 같은 앞으로의 때 말도 알아 둬.
- I'm going to ___. / I will ___.: I'm going to + 동작 낱말 그대로, I will + 동작 낱말 그대로로 앞으로의 계획을 말해. What are you going to do?로 묻고, Are you going to ___?에는 Yes, I am. / No, I'm not.으로 대답해.
- 내 계획 쓰기: 제목, 계획 수를 알리는 첫 문장, First·Second·Third로 이은 계획, 마무리 차례로 계획 글을 써. 계획은 going to·will로 앞으로의 일로 쓰고, 일기처럼 대문자와 문장부호를 지켜.
- 올림피아드 4층: 내 계획 쓰기 노드.
- 월드 테마: 일회용 플라스틱이 바다 동물에게 주는 피해와 플라스틱 컵을 쓰지 않으려는 학교 이야기를 영어 글로 읽고, 두 친구의 의견을 견준 뒤 내 생각과 내가 할 일을 영어로 써 본다. (시사)
- 단원 평가 `en.e5.ut.plan`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e5_plan.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e5-plan-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
