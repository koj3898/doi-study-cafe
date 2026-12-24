# T279 고1 영어(공통영어1) 2단원 Main Ideas (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 2단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없을 때 보호자 확인 후 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영1-01-02, 10공영1-01-06, 10공영1-01-07, 10공영1-02-05. 폴더 `content/english/high/h1/w02-main/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.main.words | 설명문·연구 단어 | vocab | en.h1.start.theme | 3층 |
| en.h1.main.thefact | 동격의 that, 명사절 주어 | form | words, en.m2.digital.that | 3층 |
| en.h1.main.read | 설명문 읽고 요지·구조 찾아 요약하기 | reading | thefact, en.m3.science.read | 3층 + 🌟 4층 |
| en.h1.main.theme | 월드 테마: 청소년 SNS 사용 시간, 제한해야 할까? | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 설명문·연구 단어: research·survey·evidence·increase·decrease·affect·effect·conclude 같은 연구 글 낱말을 익히고, affect(영향을 주다)와 effect(영향)를 가려 쓰며 conclude → conclusion처럼 낱말 가족으로 넓혀.
- 동격의 that, 명사절 주어: the fact that ~, the idea that ~처럼 이름을 나타내는 말 뒤에서 내용을 풀어 주는 동격의 that을 관계대명사 that과 가려 쓰고, That·Whether·What으로 시작하는 명사절 주어와 가주어 It을 익혀.
- 설명문 읽고 요지·구조 찾아 요약하기: 물음·화제 → 설명(까닭·예·자료) → 정리(In short) 짜임의 설명문에서 요지를 찾고, 원인·결과·비교·대조·문제·해결 같은 전개 방식을 신호 말로 알아보며, 훑어 읽기와 찾아 읽기를 써서 한 문장으로 요약해.
- 올림피아드 4층: 설명문 읽고 요지·구조 찾아 요약하기 노드.
- 월드 테마: 청소년 SNS 사용 시간을 제한하자는 주장과 반대 주장을 쉬운 영어 기사로 읽고, 건강을 걱정하는 생각과 스스로 조절하는 힘을 기르자는 생각을 견준 뒤, the fact that ~을 넣어 내 의견을 영어로 써 본다. (시사)
- 단원 평가 `en.h1.ut.main`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_main.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-main-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 389개 중 95.1%(쓰인 횟수 기준 96.2%)가 목록 안. 목록 밖: teens, multitasking, hormone(단어 풀이 있음), conclusion·solution(목록 낱말의 파생어).
- 문장 형식: 동격의 that([별표 4] "고": The fact that ~), 명사절 주어와 가주어 It.
- 화면 표: 영어 콘텐츠 표 쓰지 않기 검사에 맞춰 전개 방식 정리는 목록으로 썼다.
- 성취기준 연결표: 이 단원이 맡은 4개 코드가 `full` 로 바뀌었다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
