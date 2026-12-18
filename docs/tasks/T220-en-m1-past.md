# T220 중1 영어 3단원 Past Adventures (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.e6.story.irregular`(초6 7단원, Duet 담당이라 아직 없을 수 있음), T219 `en.m1.doing.ing`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-04, 9영02-08. 폴더 `content/english/middle/m1/w03-past/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m1.past.verbs | 불규칙 과거형 넓히기 | vocab | en.e6.story.irregular | 3층 |
| en.m1.past.pastprog | 과거형과 과거진행형 | form | verbs, en.m1.doing.ing | 3층 |
| en.m1.past.diary | 겪은 일을 일기로 쓰기 | writing | pastprog | 3층 + 🌟 4층 |
| en.m1.past.theme | 월드 테마: 『로빈 후드』 부자에게서 빼앗아도 될까? (세계 문학) | writing | diary | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(`en-mpast-*`, feedback.json).
- 불규칙 과거형은 모양 묶음(모음 바뀜·-ought/-aught·-t·그대로)으로, 과거진행형은 when(이어지던 일 + 끼어든 일)·while로.
- 쓰기 단원이라 일기 차례(날짜·날씨 → 있었던 일 → 느낌), 차례 말, because 를 붙인 느낌을 단계마다 넣었다. 느낌 낱말(relieved, embarrassed, disappointed …)은 "더 해 보기"와 고난도에서.
- 월드 테마 지문은 영국 옛이야기 로빈 후드를 새로 풀어 쓴 글(번역본 인용 없음).
- 단원 평가 `en.m1.ut.past`: 3회 × 25문항, 회마다 듣기.
- 생성기: /mnt/project-files/gen/en_m1_past.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-past-answers.test.ts`(채점 문제 156개).
- 단서 짝짓기 추리는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
