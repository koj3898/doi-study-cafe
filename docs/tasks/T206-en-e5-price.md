# T206 초5 영어 5단원 How Much Is It? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: T205 초5 4단원, `docs/curriculum/en-sequence.md` 5단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex P0·P1 처리와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-03, 6영01-04, 6영01-07. 폴더 `content/english/elementary/e5/w05-price/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.price.numbers | 큰 수와 물건 단어 | vocab | 없음 | 3층 |
| en.e5.price.howmuch | How much is / are ___? | form | numbers | 3층 |
| en.e5.price.read | 가게 안내문 읽고 정보 찾기 | reading | howmuch | 3층 + 🌟 4층 |
| en.e5.price.theme | 월드 테마: 용돈으로 무엇을 살까? (경제) | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(`en-price-*`, feedback.json).
- hundred·thousand로 큰 수를 읽고, fifteen·fifty처럼 비슷한 수의 소리를 듣기로 구별한다. three thousands처럼 s를 붙이는 실수를 오개념으로 다룬다.
- How much is ___?(하나)·How much are ___?(여럿·짝)과 It's / They're 대답, How many와의 구별.
- 문구점 안내문(물건 값, 여는 시간, Sale "공책 두 권을 사면 연필 한 자루 덤")은 표 대신 목록으로 그린다. 안내문에 기대는 문제는 문제 글에 안내문을 다시 넣는다.
- 올림피아드 4층(read 노드): 남은 돈으로 살 수 있는 개수, 거스름돈, 5,000원으로 살 수 있는 묶음 고르기.
- 월드 테마: 용돈을 모으는 아이와 바로 쓰는 아이의 글, 두 친구의 의견 견주기, 내 생각 쓰기.
- 단원 평가 `en.e5.ut.price`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e5_price.py (공통 도우미 engen.py).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e5-price-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 계산·거스름돈·묶음 문제는 안내문의 값과 Sale 조건으로, 단서 추리(1·2·3회 25번)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
