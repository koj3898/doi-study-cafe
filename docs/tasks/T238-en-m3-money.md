# T238 중3 영어 5단원 Smart Money (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 중3 5단원
- 요청: 보호자 (2026-12-18) "Claude가 진행하던 영어 과정 확인 후 이어서 진행해줘." (원래 세션 T218~T236 다음)
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-04, 9영01-06, 9영01-08. 폴더 `content/english/middle/m3/w05-money/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m3.money.words | 경제 기사 단어 | vocab | en.m1.shop.words | 3층 |
| en.m3.money.hadpp | 과거완료, 분사구문 기초 | form | words, en.m3.science.participle | 3층 |
| en.m3.money.read | 경제 기사 읽고 필자의 의도 찾기 | reading | hadpp | 3층 + 🌟 4층 |
| en.m3.money.theme | 월드 테마: 현금 없는 사회, 괜찮을까? | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 경제 기사 단어: earn ↔ spend, income·expense·budget·save·interest·allowance·discount 같은 돈 낱말과 spend money on, save for 같은 표현을 익혀 짧은 경제 기사를 읽어.
- 과거완료, 분사구문 기초: 과거의 두 일 가운데 더 먼저 일어난 일을 had + p.p.로 말하고, 같은 주어의 앞 문장을 -ing로 줄여(Seeing the price, ~) 짧게 이어 말해.
- 경제 기사 읽고 필자의 의도 찾기: 짧은 경제 기사와 광고를 읽고 사실과 의견을 가려, 필자가 알리려는지(inform)·설득하려는지(persuade)·경고하려는지(warn) 의도를 찾고 숫자 근거를 따져 봐.
- 올림피아드 4층: 경제 기사 읽고 필자의 의도 찾기 노드.
- 월드 테마: 카드와 휴대폰으로만 결제하는 가게가 늘어나는 이야기를 영어 글로 읽고, 빠르고 편하다는 생각과 누군가는 소외된다는 생각을 견준 뒤, 현금 없는 사회에 대한 내 의견을 까닭과 예를 들어 영어로 써 본다. (경제)
- 단원 평가 `en.m3.ut.money`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_m3_money.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-m3-money-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
