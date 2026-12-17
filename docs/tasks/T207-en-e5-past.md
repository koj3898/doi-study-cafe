# T207 초5 영어 6단원 What Did You Do? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: T206 초5 5단원, `docs/curriculum/en-sequence.md` 6단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex P0·P1 처리와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-03, 6영02-08, 6영01-09. 폴더 `content/english/elementary/e5/w06-past/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.past.verbs | 과거형 동사의 소리와 철자 (-ed) | vocab | 없음 | 3층 |
| en.e5.past.did | What did you do? / Did you ___? (과거형 기초) | form | verbs, en.e5.day.present | 3층 |
| en.e5.past.diary | 예시 글 보고 지난 일 쓰기 (대문자·문장부호) | writing | did | 3층 + 🌟 4층 |
| en.e5.past.theme | 월드 테마: 『이솝 우화』 개미와 베짱이 (세계 문학) | writing | diary | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 11개(`en-past-*`, feedback.json).
- -ed 철자 규칙(그냥 -ed, e로 끝나면 -d, 자음 + y는 ied)과 [t]·[d]·[id] 세 소리를 듣기로 구별한다. went·ate 같은 불규칙형은 "더 해 보기"에서만 맛보고 초6 7단원(T216)에서 다룬다.
- Did you ___?에는 동작 낱말을 그대로 쓰고 Yes, I did. / No, I didn't.로 대답한다.
- 예시 일기(날짜 → 한 일 → 느낌)를 읽고 대문자·문장부호를 지켜 지난 일을 쓴다. 채점 엔진은 짧은 답을 비교할 때 대소문자와 문장부호를 무시하므로, 고쳐 쓰기는 고르기·근거 고르기 문제로 묻는다.
- 올림피아드 4층(diary 노드): 일기 속 일의 차례, 고칠 곳 찾기, 단서로 한 일 짝짓기.
- 월드 테마: 개미와 베짱이 이야기를 쉬운 영어로 새로 써서 읽고, 개미가 베짱이를 도와야 할지 의견 쓰기.
- 단원 평가 `en.e5.ut.past`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e5_past.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했다(T206 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e5-past-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층 3번)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
