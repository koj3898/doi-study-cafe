# T281 고1 영어(공통영어1) 4단원 Charts and Facts (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 4단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없을 때 보호자 확인 후 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영1-02-01, 10공영1-02-02, 10공영1-02-04, 10공영1-02-06, 10공영1-02-07. 폴더 `content/english/high/h1/w04-charts/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.charts.words | 도표·증감 단어 | vocab | en.h1.tables.theme | 3층 |
| en.h1.charts.compare | 비교 표현 확장 | form | words, en.m2.music.asas | 3층 |
| en.h1.charts.write | 도표를 설명하고 의견 붙여 쓰기 | writing | compare, en.m3.persuade.essay | 3층 + 🌟 4층 |
| en.h1.charts.theme | 월드 테마: 공공 미술, 세금으로 만들어도 될까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 도표·증감 단어: chart·graph·percentage·rise·fall·rapidly·gradually·majority 같은 도표와 변화 낱말을 익히고, rose rapidly(움직임 + -ly)와 a rapid rise(꾸미는 말 + 이름)를 가려 써.
- 비교 표현 확장: as many/much ~ as, not as ~ as, the same ~ as로 두 대상을 견주고, one of the + 최상급 + 복수 이름, 비교급을 강조하는 much·far를 써서 도표의 자료를 정확하게 비교해.
- 도표를 설명하고 의견 붙여 쓰기: The chart shows ~로 도표를 소개하고, 가장 큰 것·같은 것 같은 두드러진 점을 숫자와 비교 표현으로 설명한 뒤, 사실과 의견을 나눠 In my opinion, ~과 예를 붙여 쓰고, 숫자·문법·반복 낱말을 점검해 고쳐 써.
- 올림피아드 4층: 도표를 설명하고 의견 붙여 쓰기 노드.
- 월드 테마: 세금으로 만드는 공공 미술에 대한 찬반을 쉬운 영어 글로 읽고, 적은 비용으로 모두가 즐긴다는 생각과 안전·교육이 더 중요하다는 생각을 견준 뒤, 조사 숫자와 비교 표현을 넣어 내 의견을 영어로 써 본다. (예술)
- 단원 평가 `en.h1.ut.charts`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_charts.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-charts-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 310개 중 94.5%(쓰인 횟수 기준 96.7%)가 목록 안. 목록 밖: percentage·majority·fluctuate·mural(단어 풀이 있음), activity·neighborhood·safety·hobby(목록 낱말의 파생어나 생활 낱말), vs(도표 비교 표시).
- 다른 단원 평가와 겹침: 모든 영어 단원 평가 문제와 새 학습 문제를 맞대어 겹치는 문제가 없음. 단원 평가에서 글·도표를 묻는 문제는 문제 안에 도표나 지문을 넣었다(T280 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
