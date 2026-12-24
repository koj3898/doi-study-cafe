# T289 고2 영어(영어Ⅰ) 4단원 Present It (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고2 4단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영Ⅰ-01-07, 12영Ⅰ-02-01, 12영Ⅰ-02-07, 12영Ⅰ-02-08. 폴더 `content/english/high/h2/w04-present/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h2.present.words | 환경·발표 단어 | vocab | en.h2.voices.theme | 3층 |
| en.h2.present.tohave | to부정사 심화 | form | words, en.m2.health.to | 3층 |
| en.h2.present.talk | 자료를 띄워 함께 발표하기 | speaking | tohave, en.h1.together.talk | 3층 + 🌟 4층 |
| en.h2.present.theme | 월드 테마: 급식 남은 음식, 퇴비로 바꿀 수 있을까? | writing | talk | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 환경·발표 단어: leftovers·waste·compost·soil·survey·data·chart·slide·convert·audience·summarize 같은 환경과 발표 낱말을 익히고, present → presentation → presenter, reduce → reduction처럼 낱말 가족으로 넓혀 조사 자료를 읽고 발표해.
- to부정사 심화: seem to have + 과거분사로 앞선 때의 일을 짐작하고, It is easy for us to ~(일의 성질)와 It is kind of you to ~(사람의 성격)를 가려 의미상 주어를 쓰며, too ~ to(너무 ~해서 …할 수 없다)와 persuade·ask·encourage + 목적어 + to부정사를 써.
- 자료를 띄워 함께 발표하기: 여는 말 → 자료 보여 주기(As you can see on this slide) → 넘겨주기(Now, ○○ will explain) → 매체 쓰기(Let me show you a video) → 맺는말(To sum up) 짜임으로, 내용에 맞는 매체를 골라 역할을 나눠 함께 발표하고 질문을 받아.
- 올림피아드 4층: 자료를 띄워 함께 발표하기 노드.
- 월드 테마: 급식 남은 음식을 퇴비로 바꾸면 쓰레기가 줄고 흙이 기름져진다는 생각과 냄새·관리가 걱정이라는 생각을 쉬운 영어 글로 읽고 견준 뒤, It is ~ for us to ~와 too ~ to ~를 넣어 내 의견을 영어로 써 본다. (과학)
- 단원 평가 `en.h2.ut.present`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h2_present.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h2-present-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 322개 중 96.0%(쓰인 횟수 기준 94.3%)가 목록 안. 목록 밖 낱말(compost, scraps, composting, cafeteria, trash, summarize, cafeterias, reduction)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
