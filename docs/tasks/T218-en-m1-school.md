# T218 중1 영어 1단원 New School, New Me (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `docs/curriculum/en-sequence.md` 중1 1단원. 선수 노드 `en.e6.often.often`(초6 4단원)은 아직 없음(초5~초6은 다른 세션이 차례로 만드는 중). 없는 동안 그래프에 "빠진 선수"로만 남는다.
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행", "Duet과 작업 중복되지 않게 … 재개" → 이 세션은 중1~중3(T218~T241), Duet 세션은 초5~초6(T204~T217).
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-03, 9영02-11, 9영01-09. 폴더 `content/english/middle/m1/w01-school/`. 영어 중학교 첫 콘텐츠라 홈에서 영어·중학교를 고르면 이 단원이 보인다.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m1.school.words | 학교·성격 단어 | vocab | 없음 | 3층 |
| en.m1.school.third | 3인칭 단수 -s와 be동사 (현재) | form | words, en.e6.often.often | 3층 |
| en.m1.school.intro | 친구를 배려하며 나와 친구 소개하기 | speaking | third | 3층 + 🌟 4층 |
| en.m1.school.theme | 월드 테마: 세계의 학교 생활 (세계 문화) | writing | intro | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 10개(`en-msch-*`, feedback.json).
- 말하기 단원이라 배려하는 대답 고르기, 되묻기(How about you?), Do/Does 묻고 답하기, he/she로 소개하기를 넣었다.
- 월드 테마: 일본(점심 뒤 교실 청소)·핀란드(보통 7살 입학)·미국(노란 스쿨버스)·한국(학교 점심)을 소개하고 "학생이 자기 교실을 직접 청소해야 할까?"를 다룬다. 나라별 내용은 "many·usually·most"로 일반화해 적었다.
- 단원 평가 `en.m1.ut.school`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기. 올림피아드는 세 사람 정보 듣고 가려내기와 단서 짝짓기 추리.
- 생성기: /mnt/project-files/gen/en_m1_school.py (공통 도우미 engen.py).

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-school-answers.test.ts`(채점 문제 155개 정답 글 비교).
- `tests/unit/scope.test.ts`: 영어 중학교가 이제 콘텐츠가 있으므로 그대로 고른다.
- 단서 짝짓기 추리 문제는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
