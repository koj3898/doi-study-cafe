# T230 중2 영어 5단원 Health Choices (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m1.future.will`(중1), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-05, 9영02-06. 폴더 `content/english/middle/m2/w05-health/`.

- `en.m2.health.words` 건강·음식 단어 · vocab · 선수 없음 · 영재 3층
- `en.m2.health.to` to부정사 (형용사·부사적), It is ~ to ___ · form · 선수 words, en.m1.future.will · 영재 3층
- `en.m2.health.write` 까닭을 들어 조언하는 글 쓰기 · writing · 선수 to · 영재 3층 + 🌟 4층
- `en.m2.health.theme` 월드 테마: 설탕세, 필요할까? (경제) · writing · 선수 write

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mhl-*`, feedback.json).
- to부정사는 목적(~하려고)·감정의 까닭(~해서)·명사 꾸미기(~할)와 It is ~ to를 다룬다. 명사적 용법 중 주어 자리(To eat ~ is)는 It is ~ to 와 견줄 때만 보여 준다. It is ~ for 사람 to 는 "더 해 보기"·평가 G 문항에서만.
- 빈칸 보기에는 문법상 다른 바른 꼴이 들어가지 않게 했다(예: went to the gym ___ exercise 는 for exercise 도 맞으므로 lift weights 로 바꿈).
- 조언하는 글은 고민 짚기 → 조언과 까닭(because, That way) → 응원 세 부분. 까닭이 조언과 바로 이어지는지 고르는 문제를 둔다.
- 테마 글은 "일부 나라에 설탕세가 있다"는 일반 사실만 쓰고 나라 이름·세율·연도는 넣지 않았다.
- 단원 평가 `en.m2.ut.health`: 3회 × 25문항, 회마다 듣기. 올림피아드는 설탕·걸음 수·칼로리 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_health.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-health-answers.test.ts`(채점 문제 156개).
- 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
