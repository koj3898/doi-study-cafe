# T240 중3 영어 7단원 Persuade Me (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 중3 7단원
- 요청: 보호자 (2026-12-18) "Claude가 진행하던 영어 과정 확인 후 이어서 진행해줘." (원래 세션 T218~T236 다음)
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-05, 9영02-06, 9영02-07. 폴더 `content/english/middle/m3/w07-persuade/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m3.persuade.words | 주장·근거 단어 | vocab | 없음 | 3층 |
| en.m3.persuade.however | however, therefore, 양보 표현 | form | words, en.m2.ifwhen.if | 3층 |
| en.m3.persuade.essay | 근거를 들어 주장하는 글 쓰기 | writing | however, en.m2.health.write | 3층 + 🌟 4층 |
| en.m3.persuade.theme | 월드 테마: 동물원은 필요할까? | writing | essay | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 10개(feedback.json).
- 주장·근거 단어: opinion·claim·reason·evidence·agree·disagree·benefit·drawback 같은 주장하는 글의 낱말을 익히고, 확인할 수 있는 사실과 사람마다 다른 의견을 가려내.
- however, therefore, 양보 표현: However(반대)와 Therefore(결론)로 문장의 흐름을 잇고, Although·Even though + 문장으로 상대의 생각을 인정하면서 내 주장을 펼쳐. although와 but은 함께 쓰지 않아.
- 근거를 들어 주장하는 글 쓰기: 주장(I believe that) → 근거(First, Second) → 증거(According to) → 반론과 답(Some people say ~. However, ~) → 결론(Therefore) 짜임으로 근거를 들어 주장하는 글을 써.
- 올림피아드 4층: 근거를 들어 주장하는 글 쓰기 노드.
- 월드 테마: 동물원이 멸종 위기 동물을 보호하고 교육한다는 생각과 좁은 곳에서 동물이 고통받는다는 생각을 쉬운 영어 글로 읽고 견준 뒤, 동물원이 필요한지 내 의견을 까닭·예·결론을 들어 영어로 써 본다. (사회)
- 단원 평가 `en.m3.ut.persuade`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_m3_persuade.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-m3-persuade-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
