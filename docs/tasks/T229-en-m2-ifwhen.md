# T229 중2 영어 4단원 What If...? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.e6.why.because`(초6), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-01, 9영01-04, 9영01-06. 폴더 `content/english/middle/m2/w04-ifwhen/`.

- `en.m2.ifwhen.words` 생활·감정 단어와 연결어 소리 · vocab · 선수 없음 · 영재 3층
- `en.m2.ifwhen.if` if, when, because, although · form · 선수 words, en.e6.why.because · 영재 3층
- `en.m2.ifwhen.listen` 대화 듣고 말하는 사람의 의도 찾기 · listening · 선수 if · 영재 3층 + 🌟 4층
- `en.m2.ifwhen.theme` 월드 테마: 청소년 수면 시간과 등교 시간 (시사) · writing · 선수 listen

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mif-*`, feedback.json).
- 감정 낱말(nervous·worried·relieved·upset·stressed)과 자음+모음 연음(if it, when I, look at).
- 접속사는 조건 if·때 when·까닭 because·반대 although를 다룬다. if·when 뒤 현재형(미래 뜻), because+so·although+but 겹쳐 쓰기 금지를 짚는다. unless 는 "더 해 보기"·영재·평가 G 문항에서만 보여 준다.
- 접속사 빈칸 문제는 뜻이 하나로 정해지도록 보기를 골랐다(예: because/although 가 둘 다 말이 되는 문장은 내지 않고, if 가 습관 뜻으로 읽힐 수 있는 문장에는 if 보기 대신 문법상 틀린 So 를 넣음).
- 의도 찾기는 부탁·제안·거절·조언·사과·허락 구하기, 그리고 I'd love to, but / Actually / I'm afraid 뒤의 진짜 뜻.
- 테마 글의 수치(십대 권장 8~10시간)는 "많은 의사가 말한다"는 일반 표현으로만 쓰고 특정 기관·연구 이름은 넣지 않았다.
- 단원 평가 `en.m2.ut.ifwhen`: 3회 × 25문항, 회마다 듣기. 올림피아드는 잠 시간·준비 시간 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_ifwhen.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-ifwhen-answers.test.ts`(채점 문제 156개).
- 시간 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
