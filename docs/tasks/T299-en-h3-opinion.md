# T299 고3 영어(영어 독해와 작문) 6단원 Agree to Disagree (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 6단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독01-08, 12영독02-03. 폴더 `content/english/high/h3/w06-opinion/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.opinion.words | 지역·공동체 단어 | vocab | en.h3.data.theme | 3층 |
| en.h3.opinion.would | 완곡하고 정중한 의견 표현 | form | words, en.h2.case.unless | 3층 |
| en.h3.opinion.write | 다른 의견을 인정하며 내 의견 쓰기 | writing | would, en.h3.cause.write | 3층 + 🌟 4층 |
| en.h3.opinion.theme | 월드 테마: 오래된 동네 재개발, 무엇을 지켜야 할까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 6개(feedback.json).
- 지역·공동체 단어: community·neighborhood·resident·local·heritage·tradition·preserve·redevelop·include·diverse·perspective·compromise 같은 지역·공동체 낱말을 익히고, include→inclusive→inclusion, diverse→diversity, preserve→preservation처럼 낱말 꼴을 가려 써서 오래된 시장 이야기를 읽고 여러 관점을 말해.
- 완곡하고 정중한 의견 표현: I would suggest that + 주어 + (should) 동사원형, I would suggest + -ing, It might be worth + -ing로 부드럽게 제안하고(suggest·worth 뒤에 to 동사원형을 쓰지 않음), While I understand ~, I'm not sure that ~으로 상대를 인정하며 다른 생각을 말해(While 문장 뒤에 but을 또 쓰지 않음).
- 다른 의견을 인정하며 내 의견 쓰기: 포용적 의견 글을 쟁점 소개(Some ~, while others ~) → 다른 의견 인정과 내 의견(While I understand ~, I'm not sure ~) → 근거(예·숫자) → 둘 다 살리는 제안(I would suggest ~) → 양쪽을 존중하는 맺음 차례로 읽고 쓰며, 상대를 탓하는 말 대신 부드러운 표현을 고르고, 공통점과 바꿔 말하기로 공감하며 내 의견을 전해.
- 올림피아드 4층: 다른 의견을 인정하며 내 의견 쓰기 노드.
- 월드 테마: 좁은 골목과 작은 가게가 있는 오래된 동네를 새 아파트로 바꾸면 안전하고 따뜻하다는 생각과 오래 산 주민과 동네의 역사를 지켜야 한다는 생각을 쉬운 영어 글로 읽고 견준 뒤, While I understand ~, I would suggest ~ 같은 정중한 표현으로 다른 의견을 인정하며 내 의견을 영어로 써 본다. (사회)
- 단원 평가 `en.h3.ut.opinion`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_opinion.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-opinion-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 350개 중 93.4%(쓰인 횟수 기준 98.3%)가 목록 안. 목록 밖 낱말(neighborhood, neighborhoods, inclusive, inclusion, safety, thoughts, redevelopment, tion)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
