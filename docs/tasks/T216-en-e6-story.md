# T216 초6 영어 7단원 Once Upon a Time (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 7단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-02, 6영01-06, 6영01-09. 폴더 `content/english/elementary/e6/w07-story/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.story.irregular | 이야기 단어와 불규칙 과거형 | vocab | en.e5.past.verbs | 3층 |
| en.e6.story.first | First, Then, Finally (순서 연결어) | form | irregular | 3층 |
| en.e6.story.read | 짧은 이야기 소리 내어 읽고 순서 맞추기 | reading | first | 3층 + 🌟 4층 |
| en.e6.story.theme | 월드 테마: 『걸리버 여행기』 소인국에 간다면 | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 이야기 단어와 불규칙 과거형: go → went, eat → ate, see → saw처럼 -ed 대신 모양이 바뀌는 지난 일 낱말을 익혀. 소리가 비슷하게 바뀌는 것끼리 묶어 외우고, goed·eated처럼 -ed를 붙이지 않아.
- First, Then, Finally (순서 연결어): First → Then → Next → Finally 연결어로 일이 일어난 차례를 알려 줘. 지난 이야기라 동작 낱말은 지난 일 모양으로 쓰고, First·Next·Finally 뒤에는 쉼표를 찍어.
- 짧은 이야기 소리 내어 읽고 순서 맞추기: 짧은 이야기를 소리 내어 읽으며 때 말(Once upon a time, A few days later, Finally)에 표시하고, 처음 → 가운데 → 끝 순서로 일어난 일을 맞춰. 누가 한 일인지, 일의 까닭과 결과도 이어 봐.
- 올림피아드 4층: 짧은 이야기 소리 내어 읽고 순서 맞추기 노드.
- 월드 테마: 폭풍을 만나 소인국에 간 걸리버 이야기를 쉬운 영어 글로 읽고, 소인국에 머물지 집에 갈지 두 친구의 생각을 견준 뒤 내가 소인국에 간다면 무엇을 할지 영어로 써 본다. (세계 문학)
- 단원 평가 `en.e6.ut.story`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_story.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-story-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
