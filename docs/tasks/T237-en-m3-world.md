# T237 중3 영어 4단원 Around the World (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m3.express.what`(중3 1단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-02, 9영01-09, 9영01-10. 폴더 `content/english/middle/m3/w04-world/`.

- `en.m3.world.words` 나라·문화 단어 · vocab · 선수 없음 · 영재 3층
- `en.m3.world.where` 관계부사 where, when, so ~ that · form · 선수 words, en.m3.express.what · 영재 3층
- `en.m3.world.listen` 문화 소개 듣고 세부 정보 비교하기 · listening · 선수 where · 영재 3층 + 🌟 4층
- `en.m3.world.theme` 월드 테마: 문화재는 어디에 있어야 할까? (세계 문화) · writing · 선수 listen

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 4개(`en-mwld-*`, feedback.json).
- 관계부사 고르기 보기에는 that을 내지 않는다(때 뒤 that은 when 대신 쓸 수 있어 답이 둘이 됨). which 보기는 뒤에 빠진 것이 없는 문장에서만 오답으로 쓴다.
- so ~ that 오답 보기는 very·too·such(형용사만 있을 때)처럼 비문이 되는 꼴만 쓴다. such a ~ that은 심화 카드에서 소개하고 단원 평가 G층에서만 묻는다.
- 축제·관습은 널리 알려진 사실만 쓴다(송끄란 4월 태국 새해, 홀리 봄 색 가루, 멕시코 망자의 날, 추석·추수감사절 수확, 대만 풍등·영국 본파이어 나이트). 테마는 특정 유물·나라 이름을 쓰지 않는다. 시차 문제는 문제 안에 시차를 준다.
- 단원 평가 `en.m3.ut.world`: 3회 × 25문항, 회마다 듣기. 올림피아드는 거스름돈·시각·시차 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m3_world.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m3-world-answers.test.ts`(채점 문제 156개).
- 계산 문제와 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
