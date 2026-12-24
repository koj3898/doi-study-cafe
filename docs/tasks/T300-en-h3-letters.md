# T300 고3 영어(영어 독해와 작문) 7단원 Dear Admissions (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 7단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독02-05, 12영독02-08. 폴더 `content/english/high/h3/w07-letters/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.letters.words | 진학·서식 단어 | vocab | en.h3.opinion.theme | 3층 |
| en.h3.letters.writingto | 서식 글의 요청·안내 표현 | form | words, en.h2.voices.inversion | 3층 |
| en.h3.letters.write | 목적에 맞는 이메일·자기소개서 쓰기 | writing | writingto, en.h3.opinion.write | 3층 + 🌟 4층 |
| en.h3.letters.theme | 월드 테마: 대학 전 갭이어, 해 볼 만할까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 진학·서식 단어: application·applicant·admission·scholarship·deadline·require·attach·recommendation·volunteer·experience·inquiry·sincerely 같은 진학·서식 낱말을 익히고, apply→application→applicant, recommend→recommendation, require→requirement처럼 낱말 꼴을 가려 써서 캠프 모집 안내를 읽고 지원 조건을 말해.
- 서식 글의 요청·안내 표현: I am writing to + 동사원형으로 이메일의 목적을 밝히고, I would appreciate it if you could + 동사원형으로 정중히 부탁하며(it을 빠뜨리지 않음), Attached is/are + 첨부물(뒤의 이름 낱말에 is·are를 맞춘 도치), Please find attached ~로 첨부를 알리고, I look forward to + -ing로 끝맺어.
- 목적에 맞는 이메일·자기소개서 쓰기: 이메일은 제목 → 인사 → 목적(I am writing to ~) → 부탁·첨부 → 끝맺음, 자기소개서는 경험 → 구체적인 장면 → 배운 점 → 지원 까닭 → 꿈 차례로 읽고 쓰며, 목적과 읽는 사람 정하기 → 떠올리고 고르기 → 초안 → 점검표로 고쳐 쓰기의 쓰기 전략을 스스로 적용해.
- 올림피아드 4층: 목적에 맞는 이메일·자기소개서 쓰기 노드.
- 월드 테마: 고등학교와 대학 사이에 한 해를 쉬며 일·여행·봉사를 하는 갭이어가 성장하고 하고 싶은 공부를 찾게 돕는다는 생각과 공부 습관을 잃고 돈이 든다는 걱정을 쉬운 영어 글로 읽고 견준 뒤, 선배에게 보내는 이메일 꼴로 I am writing to ~, I would suggest ~를 넣어 내 의견을 영어로 써 본다. (사회)
- 단원 평가 `en.h3.ut.letters`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_letters.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-letters-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 305개 중 94.1%(쓰인 횟수 기준 97.6%)가 목록 안. 목록 밖 낱말(vet, patience, email, tion, thoughts, transcript, entrance, ation)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
