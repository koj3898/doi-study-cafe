# T280 고1 영어(공통영어1) 3단원 Different Tables (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 3단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없을 때 보호자 확인 후 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영1-01-04, 10공영1-01-05, 10공영1-01-08. 폴더 `content/english/high/h1/w03-tables/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.tables.words | 음식·예절 문화 단어 | vocab | en.h1.main.theme | 3층 |
| en.h1.tables.musthave | 조동사 + have + 과거분사 | form | words, en.m2.ever.perfect | 3층 |
| en.h1.tables.listen | 대화 듣고 관점·함축 의미 비교하기 | listening | musthave, en.m3.world.listen | 3층 + 🌟 4층 |
| en.h1.tables.theme | 월드 테마: 세계의 식사 예절, 어디까지 존중할까? | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 음식·예절 문화 단어: custom·manners·polite·rude·utensil·respect·offend·tradition 같은 식탁 문화와 예절 낱말을 익히고, impolite·disrespect·unusual·inappropriate처럼 앞붙이로 반대말을 만들어.
- 조동사 + have + 과거분사: must have(틀림없다)·may/might have(지도 모른다)·can't have(리가 없다)로 지난 일을 세기에 따라 짐작하고, should have(했어야 했는데)·shouldn't have로 지난 일을 아쉬워해.
- 대화 듣고 관점·함축 의미 비교하기: 같은 행동을 두고 문화마다 다른 관점을 대화에서 듣고 누가·무엇에 대해·어떻게 보는지 비교하며, Help yourself, I've had enough처럼 말 뒤에 숨은 속뜻을 상황에서 추론하고, Neither way is wrong처럼 포용하는 말로 답해.
- 올림피아드 4층: 대화 듣고 관점·함축 의미 비교하기 노드.
- 월드 테마: 나라마다 다른 식사 예절을 쉬운 영어 글로 읽고, 여행자가 그 나라 풍습을 따라야 한다는 생각과 주인도 방문객을 이해해야 한다는 생각을 견준 뒤, should have ~로 내 경험을 넣어 내 의견을 영어로 써 본다. (세계 문화)
- 단원 평가 `en.h1.ut.tables`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_tables.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-tables-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 357개 중 95.5%(쓰인 횟수 기준 98.5%)가 목록 안. 목록 밖: noodles, slurp, utensil, savory, bland(단어 풀이 있음), noisily·cafeteria(목록 낱말의 파생어·학교 생활 낱말), im-·un-(반대말 앞붙이 설명).
- 다른 단원 평가와 겹침: 모든 영어 단원 평가 문제와 새 학습 문제를 맞대어 겹치는 문제가 없음(T279 CI 지적 뒤 추가한 점검).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
