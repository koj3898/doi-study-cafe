# T219 중1 영어 2단원 What Are You Doing? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: T218 중1 1단원(`en.m1.school.third` 선수), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-01, 9영01-02. 폴더 `content/english/middle/m1/w02-doing/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m1.doing.sounds | -ing 동사와 연음·축약 듣기 | vocab | 없음 | 3층 |
| en.m1.doing.ing | 현재진행형 be + -ing | form | sounds, en.m1.school.third | 3층 |
| en.m1.doing.listen | 전화 대화 듣고 하는 일 찾기 | listening | ing | 3층 + 🌟 4층 |
| en.m1.doing.theme | 월드 테마: 스마트폰 없는 하루 (시사) | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(`en-mdo-*`, feedback.json).
- -ing 철자 규칙(e 빼기, 자음 두 번, -ie → y), 줄임말(They're/their/there), 현재형과 현재진행형 가리기(now·Look! / usually·every), 마음 동사(like·know·want)는 진행형으로 쓰지 않기.
- 듣기 단원이라 전화 대화에서 누가·어디서·무엇을 하는지 나눠 듣기를 단계마다 넣었다. 과거진행형(was -ing)과 가까운 미래 계획(I'm meeting ~ tomorrow)은 "더 해 보기"와 영재·평가 고난도에만.
- 단원 평가 `en.m1.ut.doing`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기.
- 생성기: /mnt/project-files/gen/en_m1_doing.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-doing-answers.test.ts`(채점 문제 155개 정답 글 비교).
- 단서 짝짓기 추리는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
