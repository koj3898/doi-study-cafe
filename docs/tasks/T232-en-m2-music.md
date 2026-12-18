# T232 중2 영어 7단원 Music and Movies (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m2.ever.talk`(중2 1단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-06, 9영02-10. 폴더 `content/english/middle/m2/w07-music/`.

- `en.m2.music.words` 음악·영화 단어 · vocab · 선수 없음 · 영재 3층
- `en.m2.music.asas` as ~ as, 수여동사 (give A B) · form · 선수 words · 영재 3층
- `en.m2.music.recommend` 좋아하는 작품 추천하기 · speaking · 선수 asas, en.m2.ever.talk · 영재 3층 + 🌟 4층
- `en.m2.music.theme` 월드 테마: AI가 만든 노래도 음악일까? (예술) · writing · 선수 recommend

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 6개(`en-mmu-*`, feedback.json).
- 작품이 주는 느낌(-ing)과 사람의 기분(-ed)을 가린다.
- as ~ as / not as ~ as 는 사이에 원래 꼴만 쓴다. 고르기 보기에 so ~ as 는 내지 않는다. as ~ as possible, twice as ~ as 는 "더 해 보기"·평가 G 문항에서만.
- 수여동사는 동사 + 사람 + 물건 / 동사 + 물건 + to·for + 사람 두 꼴. to(give·send·show·tell·lend·teach)와 for(buy·make·cook·get)를 가린다. 빈칸에는 두 꼴이 모두 맞는 보기를 함께 내지 않고, 고쳐 쓰기는 두 꼴을 모두 받는다.
- 추천하기는 무엇·어떤 작품·왜(작품의 특징)와 If you like ~, you'll love it. 작품 이름(Star Kids 등)은 모두 지어낸 것이다.
- 단원 평가 `en.m2.ut.music`: 3회 × 25문항, 회마다 듣기. 올림피아드는 재생 시간·표값·상영 시간 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_music.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-music-answers.test.ts`(채점 문제 156개).
- 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
