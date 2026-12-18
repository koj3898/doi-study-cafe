# T217 초6 영어 8단원 Why Is That? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 8단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-06, 6영02-09, 6영01-08. 폴더 `content/english/elementary/e6/w08-why/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.why.opinion | 의견·감정 단어 | vocab | 없음 | 3층 |
| en.e6.why.because | Why do you ___? Because ___. I think ___. | form | opinion, en.e5.weather.like | 3층 |
| en.e6.why.talk | 의견과 까닭 말하기 | speaking | because, en.e6.dream.talk | 3층 + 🌟 4층 |
| en.e6.why.theme | 월드 테마: 교실에서 반려동물을 키워도 될까? | writing | talk | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 의견·감정 단어: fun ↔ boring, safe ↔ dangerous, quiet ↔ noisy처럼 내 생각(의견)을 말하는 낱말을 반대말끼리 익혀. 좋은 쪽 낱말과 아쉬운 쪽 낱말을 가려 찬성·반대 의견을 알아들어.
- Why do you ___? Because ___. I think ___.: Why로 까닭을 묻고 Because로 답해. Because와 I think 뒤에는 '누가 + 무엇을 한다'가 있는 문장을 쓰고, 'I like summer because I can swim.'처럼 한 문장으로 이어 말할 수도 있어.
- 의견과 까닭 말하기: 주제 → 의견(I think) → 까닭(Because) → 예(For example) → 다시 의견(So I think) 차례로 내 생각을 발표해. 친구의 의견에는 I agree·I don't agree로 답하고, 생각이 달라도 까닭을 들어 예의 있게 말해.
- 올림피아드 4층: 의견과 까닭 말하기 노드.
- 월드 테마: 학급 반려동물을 키우는 반의 이야기를 쉬운 영어 글로 읽고, 찬성과 반대 두 친구의 생각을 견준 뒤 교실에서 반려동물을 키우는 것에 대한 내 의견을 까닭과 예를 들어 영어로 써 본다. (사회)
- 단원 평가 `en.e6.ut.why`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_why.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-why-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
