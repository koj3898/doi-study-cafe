# T203 초5 영어 2단원 My Day (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: T202 초5 1단원(`en.e5.hello.be` 선수), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행"
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-01, 6영01-04, 6영02-07. 폴더 `content/english/elementary/e5/w02-day/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.day.time | 시각과 일과 동사 | vocab | 없음 | 3층 |
| en.e5.day.present | What time do you ___? (일반동사 현재) | form | time, en.e5.hello.be | 3층 |
| en.e5.day.listen | 하루 일과 듣고 시각 찾기 | listening | present | 3층 + 🌟 4층 |
| en.e5.day.theme | 월드 테마: 학교 시작 시간, 늦춰야 할까? (사회) | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(`en-day-*`, feedback.json). 적용 노드는 듣기 단원이라 듣기 문제를 단계마다 넣었다(대화 속 두 사람의 시각 가려 듣기, 차례 말 듣기, 시각 셈).
- 올림피아드 4층(listen 노드): 세 사람 시각 듣고 가장 이른 사람, 숫자 시각과 영어 읽기 맞추기, 읽고 시각 셈.
- 3인칭 -s(gets, goes)는 권장 언어 형식 확인 전이라 "더 해 보기"와 영재·평가 고난도 문제에만 넣었다.
- 단원 평가 `en.e5.ut.day`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e5_day.py (공통 도우미 engen.py, 정답 자리는 문제마다 돌림).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e5-day-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 시각 셈 문제(일어난 뒤 몇 분, 잠잔 시간, 열려 있는 시간)는 직접 계산해 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
