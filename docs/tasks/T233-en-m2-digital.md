# T233 중2 영어 8단원 Digital Life (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m1.media.words`, `en.m1.media.wh`(중1 8단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-06, 9영01-09, 9영02-09. 폴더 `content/english/middle/m2/w08-digital/`.

- `en.m2.digital.words` 디지털·정보 윤리 단어 · vocab · 선수 en.m1.media.words · 영재 3층
- `en.m2.digital.that` 간접의문문, 명사절 that · form · 선수 words, en.m1.media.wh · 영재 3층
- `en.m2.digital.listen` 여러 관점의 대화 듣고 목적 파악하기 · listening · 선수 that · 영재 3층 + 🌟 4층
- `en.m2.digital.theme` 월드 테마: 온라인 정보, 무엇을 믿을까? (시사) · writing · 선수 listen

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 6개(`en-mdg-*`, feedback.json).
- 사실과 의견 가리기, 믿을 만한 정보 확인 세 가지(출처·날짜·다른 곳).
- 간접의문문은 의문사 + 주어 + 동사, Yes/No 는 if·whether. 빈칸 짧은 답은 if·whether 를 모두 받고, 고르기 보기에는 둘을 함께 내지 않는다. 명사절 that 은 think·know·believe·It is true that. 짧은 답의 that 은 "t로 시작" 조건으로 답을 하나로 정했다. Who do you think ~? 꼴은 "더 해 보기"·평가 G 문항에서만.
- 듣기 목적은 정보·설득·경고·부탁·사과, 관점은 agree·disagree·That's true, but.
- 단원 평가 `en.m2.ut.digital`: 3회 × 25문항, 회마다 듣기. 올림피아드는 사용 시간·조회 수·비율 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_digital.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-digital-answers.test.ts`(채점 문제 156개).
- 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
