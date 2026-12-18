# T223 중1 영어 6단원 Shopping Smart (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.e6.compare.er`(초6 2단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-02, 9영01-04, 9영01-08. 폴더 `content/english/middle/m1/w06-shop/`.

- `en.m1.shop.words` 가격·쇼핑 단어 · vocab · 선수 없음 · 영재 3층
- `en.m1.shop.est` 비교급·최상급, many / much · form · 선수 words, en.e6.compare.er · 영재 3층
- `en.m1.shop.read` 상품 비교 글 읽고 정보 판단하기 · reading · 선수 est · 영재 3층 + 🌟 4층
- `en.m1.shop.theme` 월드 테마: 싸게 산 물건, 정말 이득일까? (경제) · writing · 선수 read

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mshop-*`, feedback.json).
- 초6에서 배운 -er 비교급에 more/most, 최상급, good·bad 불규칙, many/much를 더했다. 두 꼴이 모두 맞는 2음절 형용사(simple, quiet 등)는 쓰지 않았다.
- 읽기 노드는 광고의 사실/의견 가리기, 할인 값·묶음 값·단위 값 계산을 다룬다. 'up to ~% off'는 '최대'라는 것을 짚었다.
- fifteen/fifty처럼 -teen/-ty 값을 듣고 가리는 문제를 넣었다.
- 단원 평가 `en.m1.ut.shop`: 3회 × 25문항, 회마다 듣기. 올림피아드는 가격 비교 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m1_shop.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-shop-answers.test.ts`(채점 문제 156개).
- 할인·묶음·단위 값 계산 문제와 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
