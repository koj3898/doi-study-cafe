# T288 고2 영어(영어Ⅰ) 3단원 Many Voices (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고2 3단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영Ⅰ-01-03, 12영Ⅰ-01-04, 12영Ⅰ-01-08, 12영Ⅰ-02-03. 폴더 `content/english/high/h2/w03-voices/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h2.voices.words | 관광·지역 문화 단어 | vocab | en.h2.art.theme | 3층 |
| en.h2.voices.inversion | 도치 | form | words, en.h2.art.itwas | 3층 |
| en.h2.voices.listen | 인터뷰 듣고 심정·관점 파악하고 배려하며 의견 말하기 | listening | inversion, en.h1.source.listen | 3층 + 🌟 4층 |
| en.h2.voices.theme | 월드 테마: 관광객이 몰리는 마을, 입장료를 받아야 할까? | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 10개(feedback.json).
- 관광·지역 문화 단어: tourist·resident·tradition·custom·heritage·attraction·souvenir·preserve·privacy 같은 관광과 지역 문화 낱말을 익히고, tour → tourist → tourism, tradition → traditional처럼 낱말 가족으로 넓혀 여행지 글을 읽고 존중하는 말을 해.
- 도치: never·rarely·little·not a ~ 같은 부정어를 앞에 두면 조동사 + 주어 순서로 바꿔 강조하고, So/Neither + 조동사 + 주어로 '나도 그래'를 말하며, Down came the rain처럼 장소·방향 말을 앞에 둔 도치를 알아봐. 주어가 대명사면 Here it comes처럼 바꾸지 않아.
- 인터뷰 듣고 심정·관점 파악하고 배려하며 의견 말하기: 인터뷰에서 누가 말하는지, 심정 말(proud, upset, relieved)과 But 뒤의 진짜 하고 싶은 말을 찾아 말하는 사람의 심정과 관점을 추론하고, 마음 알아주기(That must be hard for you) → 관점 인정하기(I see your point) → 부드러운 제안(Maybe we could ~) 차례로 배려하며 의견을 말해.
- 올림피아드 4층: 인터뷰 듣고 심정·관점 파악하고 배려하며 의견 말하기 노드.
- 월드 테마: 입장료로 마을을 고치고 인파를 줄일 수 있다는 생각과 돈이 적은 사람만 못 오게 한다는 생각을 쉬운 영어 글로 읽고 견준 뒤, 배려하는 말과 도치를 넣어 내 의견을 영어로 써 본다. (세계 문화)
- 단원 평가 `en.h2.ut.voices`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h2_voices.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h2-voices-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 343개 중 95.9%(쓰인 횟수 기준 98.4%)가 목록 안. 목록 밖 낱말(yards, entrance, souvenir, al, ism, bakery, ist, tion)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
