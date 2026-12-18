# T236 중3 영어 3단원 Wishes and Regrets (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m2.ifwhen.if`(중2 4단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-04, 9영02-08. 폴더 `content/english/middle/m3/w03-wish/`.

- `en.m3.wish.words` 바람·후회 표현 단어 · vocab · 선수 없음 · 영재 3층
- `en.m3.wish.ifwere` 가정법 과거, I wish · form · 선수 words, en.m2.ifwhen.if · 영재 3층
- `en.m3.wish.letter` 바람을 담은 편지·이메일 쓰기 · writing · 선수 ifwere · 영재 3층 + 🌟 4층
- `en.m3.wish.theme` 월드 테마: 세계 시민으로 할 수 있는 일 (사회) · writing · 선수 letter

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 5개(`en-mwsh-*`, feedback.json).
- 가정법 be동사는 were를 가르친다. 고르기 보기에는 were와 was를 함께 내지 않고, 빈칸 쓰기는 was도 정답으로 받는다.
- 가정법 오답 보기는 am·have·can·will처럼 주절 would와 맞지 않는 꼴만 쓴다. 가정법 과거완료(had p.p., would have p.p.)는 다루지 않는다(should have는 낱말 소개만).
- as if + 과거는 심화 카드에서 소개하고 단원 평가 G층에서만 묻는다.
- 단원 평가 `en.m3.ut.wish`: 3회 × 25문항, 회마다 듣기. 올림피아드는 저축·요일·비율 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m3_wish.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m3-wish-answers.test.ts`(채점 문제 156개).
- 계산 문제와 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
