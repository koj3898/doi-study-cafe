# T228 중2 영어 3단원 Who Is She? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m1.art.review`(중1 7단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-03, 9영02-07. 폴더 `content/english/middle/m2/w03-person/`.

- `en.m2.person.words` 인물·업적 단어 · vocab · 선수 없음 · 영재 3층
- `en.m2.person.who` 관계대명사 who, which, that · form · 선수 words · 영재 3층
- `en.m2.person.write` 읽은 내용을 요약해 인물 소개 글 쓰기 · writing · 선수 who, en.m1.art.review · 영재 3층 + 🌟 4층
- `en.m2.person.theme` 월드 테마: 세계의 인물 한 명 소개하기 (세계 문화) · writing · 선수 write

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mper-*`, feedback.json).
- 관계대명사는 주격 who/which/that을 중심으로, 목적격 생략은 심화 카드에서만 다룬다. whose·what은 다루지 않는다.
- who/which 고르기 보기에는 that을 함께 내지 않았고, 빈칸 쓰기는 that도 정답으로 받는다.
- 실존 인물은 널리 확인된 사실만 쓴다: 김연아(1990 부천 출생, 2010 동계 올림픽 금메달), 말랄라 유사프자이(1997 파키스탄 출생, 2014 노벨 평화상 최연소 수상), 세종대왕(한글 창제), 마리 퀴리(첫 여성 노벨상 수상자, 서로 다른 두 과학 분야 노벨상). 흥미 카드는 인물·역사 종류를 쓰지 않았다.
- 단원 평가 `en.m2.ut.person`: 3회 × 25문항, 회마다 듣기. 올림피아드는 연표 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_person.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-person-answers.test.ts`(채점 문제 156개).
- 연표 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
