# T224 중1 영어 7단원 Art Around Us (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.e6.describe.has`(초6), `en.m1.past.diary`(중1 3단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-02, 9영02-06. 폴더 `content/english/middle/m1/w07-art/`.

- `en.m1.art.words` 감상·느낌 형용사 · vocab · 선수 없음 · 영재 3층
- `en.m1.art.looks` 감각동사 + 형용사, 동명사 · form · 선수 words, en.e6.describe.has · 영재 3층
- `en.m1.art.review` 작품 감상문 쓰기 · writing · 선수 looks, en.m1.past.diary · 영재 3층 + 🌟 4층
- `en.m1.art.theme` 월드 테마: 거리의 그래피티는 예술일까? (예술) · writing · 선수 review

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mart-*`, feedback.json).
- 감상 낱말과 함께 -ing(느낌을 주는 것)/-ed(느낌을 받는 사람) 형용사를 가려 쓰게 했다.
- 초6의 It looks + 형용사를 look·sound·feel·smell·taste로 넓히고, 명사 앞 like, -ly 부사 금지를 짚었다. 동명사는 주어, enjoy·finish 뒤, 전치사 뒤로 다룬다.
- 감상문은 소개 → 묘사 → 느낌과 까닭 → 추천 차례, 까닭은 작품에서 보이는 것으로 쓴다.
- 단원 평가 `en.m1.ut.art`: 3회 × 25문항, 회마다 듣기. 올림피아드는 안내판 읽기·값 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m1_art.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-art-answers.test.ts`(채점 문제 156개).
- 단서 짝짓기와 값 계산은 직접 풀어 답이 하나인지 확인했다. 'He was boring'처럼 문법상 바른 다른 뜻 문장은 오답 보기로 쓰지 않았다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
