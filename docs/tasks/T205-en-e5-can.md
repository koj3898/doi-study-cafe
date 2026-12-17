# T205 초5 영어 4단원 Can You Swim? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: T204 초5 3단원, `docs/curriculum/en-sequence.md` 4단원
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행", 영어 작업 이어받기 (2026-12-17)
- 병합: Codex P0·P1 처리와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-02, 6영02-07, 6영02-10. 폴더 `content/english/elementary/e5/w04-can/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.can.actions | 동작 단어와 can/can't 소리 | vocab | 없음 | 3층 |
| en.e5.can.can | can / can't, Can I ___? | form | actions | 3층 |
| en.e5.can.ask | 그림 보고 할 수 있는 일 묻고 답하기 | speaking | can | 3층 + 🌟 4층 |
| en.e5.can.theme | 월드 테마: 로봇은 무엇을 할 수 있을까? (과학) | writing | ask | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(`en-can-*`, feedback.json).
- 약하게 들리는 can과 길고 세게 들리는 can't를 듣기 문제로 구별한다.
- 그림표(Minho·Sora·강아지 Max가 할 수 있는 일)는 표 대신 목록으로 그린다. 할 수 있으면 ✅, 못 하면 ⬜(아직 못 해)로 적어 빨간 X를 쓰지 않는다. 대답은 he·she·it으로 받는다.
- Can I ___?(허락)과 Can you ___?(능력)를 나눠 묻고 답한다. May I ___?는 "더 해 보기"에서만 다룬다.
- 올림피아드 4층(ask 노드): 그림표와 다른 말 찾기, ✅ 수 세기, 단서로 할 수 있는 일 짝짓기.
- 단원 평가 `en.e5.ut.can`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e5_can.py (공통 도우미 engen.py).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e5-can-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 그림표 문제는 ✅·⬜로, 자리 추리(1·2·3회 25번, 4층 3번)는 단서가 답 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
