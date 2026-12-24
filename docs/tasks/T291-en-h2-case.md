# T291 고2 영어(영어Ⅱ) 6단원 Make Your Case (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고2 6단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영Ⅱ-01-04, 12영Ⅱ-02-03, 12영Ⅱ-02-05, 12영Ⅱ-02-09. 폴더 `content/english/high/h2/w06-case/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h2.case.words | 토론·논증 단어 | vocab | en.h2.poems.theme | 3층 |
| en.h2.case.unless | 조건 접속 표현 확장 | form | words, en.m2.ifwhen.if | 3층 |
| en.h2.case.talk | 근거를 세워 상대를 존중하며 설득하기 | speaking | unless, en.h2.present.talk | 3층 + 🌟 4층 |
| en.h2.case.theme | 월드 테마: 주 4일 등교, 도입할 만할까? | writing | talk | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 6개(feedback.json).
- 토론·논증 단어: debate·claim·evidence·argue·persuade·convince·opponent·rebuttal·agree·disagree·respect 같은 토론 낱말을 익히고, argue→argument, persuade→persuasion→persuasive, agree→agreement, respect→respectful처럼 낱말 꼴을 가려 써서 토론 글을 읽고 말해.
- 조건 접속 표현 확장: unless(= if ~ not, ~하지 않으면)는 뒤에 not을 겹쳐 쓰지 않고, in case(~할 경우에 대비해서)·as long as(~하기만 하면)·provided (that)(~라는 조건으로)로 조건과 대비를 말하며, 이 표현들 뒤에서도 앞으로의 일은 현재형으로 써.
- 근거를 세워 상대를 존중하며 설득하기: 주장(I think ~) → 근거(A survey shows ~) → 상대 의견 인정하기(I see your point, but ~ / That's a good point. However, ~) → 해결책 차례로 말하고, 의견을 반박하되 사람을 공격하지 않으며, 논리·믿음·감정 전략을 알맞게 써서 설득해.
- 올림피아드 4층: 근거를 세워 상대를 존중하며 설득하기 노드.
- 월드 테마: 주 4일 등교로 쉬는 시간이 늘어난다는 생각과 하루 수업이 길어지고 금요일 돌봄이 걱정된다는 생각을 쉬운 영어 글로 읽고 견준 뒤, unless·as long as·in case를 넣고 반대 의견을 존중하며 내 의견을 영어로 써 본다. (사회)
- 단원 평가 `en.h2.ut.case`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h2_case.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h2-case-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 311개 중 93.6%(쓰인 횟수 기준 97.3%)가 목록 안. 목록 밖 낱말(shorten, rebuttal, activities, persuasive, activity, opponents, opponent, persuasion)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
