# T212 초6 영어 3단원 What Do You Want to Be? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 3단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-01, 6영02-04, 6영02-06. 폴더 `content/english/elementary/e6/w03-dream/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.dream.jobs | 직업 단어와 강세 | vocab | 없음 | 3층 |
| en.e6.dream.want | I want to be a ___. / What do you want to be? | form | jobs | 3층 |
| en.e6.dream.talk | 내 꿈과 까닭 말하기 | speaking | want | 3층 + 🌟 4층 |
| en.e6.dream.theme | 월드 테마: 미래에 사라질 직업, 새로 생길 직업 | writing | talk | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 직업 단어와 강세: doctor·teacher·scientist·engineer·pilot·chef·vet 같은 직업 낱말을 익히고, 동작 + -er로 만든 직업을 알아봐. 대부분 앞을 세게, engineer처럼 -eer로 끝나면 끝을 세게 읽어.
- I want to be a ___. / What do you want to be?: What do you want to be?로 꿈을 묻고 I want to be a/an ___.로 대답해. 모음 소리로 시작하는 직업 앞에는 an을 쓰고, 다른 사람의 꿈은 He/She wants to be ___.로 말해.
- 내 꿈과 까닭 말하기: 인사 → 꿈 → 까닭(Because ___) → 할 일(I will ___) → 마무리 차례로 꿈을 발표해. 꿈과 까닭, 할 일이 서로 이어지게 말하고 직업 낱말의 강세를 살려 또렷하게 말해.
- 올림피아드 4층: 내 꿈과 까닭 말하기 노드.
- 월드 테마: 시간이 지나며 사라지고 새로 생기는 직업 이야기를 영어 글로 읽고, 두 친구의 꿈과 까닭을 견준 뒤 미래에도 필요할 직업에 대한 내 생각을 영어로 써 본다. (경제)
- 단원 평가 `en.e6.ut.dream`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_dream.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-dream-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
