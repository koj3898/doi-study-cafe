# T214 초6 영어 5단원 Let's Go Together (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 5단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-06, 6영01-10, 6영02-10. 폴더 `content/english/elementary/e6/w05-together/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.together.events | 행사·약속 단어 (요일·날짜) | vocab | 없음 | 3층 |
| en.e6.together.lets | Let's ___. / How about ___? / Sounds good. | form | events | 3층 |
| en.e6.together.listen | 약속 대화 듣고 순서·시간 정리하기 | listening | lets | 3층 + 🌟 4층 |
| en.e6.together.theme | 월드 테마: 세계의 명절과 축제 | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 행사·약속 단어 (요일·날짜): Monday~Sunday 요일과 first·second·third·fifth 같은 날짜 읽기, party·concert·festival·picnic 같은 행사 낱말을 익혀. 1·2·3일은 따로, 나머지는 -th로 읽어.
- Let's ___. / How about ___? / Sounds good.: Let's + 동작 낱말 그대로로 함께 하자고 말하고, How about + 때·곳·-ing로 다른 생각을 제안해. 좋으면 Sounds good!, 안 되면 Sorry, I can't.와 까닭을 말해.
- 약속 대화 듣고 순서·시간 정리하기: 약속 대화에서 제안이 Sorry, I can't로 바뀌는 과정을 따라가고, 마지막에 둘 다 좋다고 한 약속을 무엇·언제·몇 시·어디서 네 칸으로 정리해. 여러 시각이 나오면 무엇의 시각인지 구별해.
- 올림피아드 4층: 약속 대화 듣고 순서·시간 정리하기 노드.
- 월드 테마: 추석·디왈리·송끄란·추수 감사절처럼 세계의 명절과 축제를 소개하는 영어 글을 읽고, 두 친구의 제안을 견준 뒤 함께 가고 싶은 축제를 Let's로 제안하는 글을 써 본다. (세계 문화)
- 단원 평가 `en.e6.ut.together`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_together.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-together-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
