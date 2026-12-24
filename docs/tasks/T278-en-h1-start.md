# T278 고1 영어(공통영어1) 1단원 A Fresh Start (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 1단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없을 때 보호자 확인 후 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영1-01-01, 10공영1-01-03, 10공영1-02-03, 10공영1-02-08. 폴더 `content/english/high/h1/w01-start/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.start.words | 새 학교·목표 단어 | vocab | en.m3.future.theme | 3층 |
| en.h1.start.willhave | 미래완료와 진행형 확장 | form | words, en.m2.ever.perfect | 3층 |
| en.h1.start.talk | 목표와 계획을 예의 있게 말하기 | speaking | willhave, en.m3.express.talk | 3층 + 🌟 4층 |
| en.h1.start.theme | 월드 테마: 고교학점제, 과목은 무엇을 기준으로 고를까? | writing | talk | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 10개(feedback.json).
- 새 학교·목표 단어: goal·achieve·credit·required·elective·confident·career 같은 고등학교 생활과 목표 낱말을 익히고, achieve → achievement, confident → confidence처럼 낱말 가족으로 넓혀.
- 미래완료와 진행형 확장: by + 미래의 때와 함께 쓰는 미래완료(will have + 과거분사)로 그때까지 끝나 있을 일을 말하고, 지금만 그렇게 구는 be being, 부드러운 진행형 We are hoping, 강조의 재귀대명사 myself를 익혀.
- 목표와 계획을 예의 있게 말하기: I'm planning to ~, My goal is to ~로 계획을 말하고, To be honest, I'm a bit nervous about ~로 마음을 털어놓으며, Would you mind ~ing?, I'm afraid ~, I see your point, but ~처럼 상대를 배려하는 말로 주고받아.
- 올림피아드 4층: 목표와 계획을 예의 있게 말하기 노드.
- 월드 테마: 학생이 과목을 골라 듣는 고교학점제를 쉬운 영어 글로 읽고, 진로에 맞춰 고르자는 생각과 좋아하는 과목을 고르자는 생각을 견준 뒤, 상대 의견을 존중하며 내 기준을 영어로 써 본다. (사회)
- 단원 평가 `en.h1.ut.start`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_start.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-start-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 354개 중 96.6%(쓰인 횟수 기준 98.6%)가 목록 안. 목록 밖: motivated, semester(단어 풀이 있음), 이름·꼴 설명 조각.
- 문장 형식: 미래완료·진행형 확장(He's being rude, We are hoping)·재귀대명사 강조는 [별표 4]에서 "고"로 표시된 형식이다.
- 성취기준 연결표: 이 단원이 맡은 4개 코드가 `full` 로 바뀌었다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
