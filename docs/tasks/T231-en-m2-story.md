# T231 중2 영어 6단원 Stories We Love (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.m2.health.to`(중2 5단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-05, 9영01-07, 9영01-10. 폴더 `content/english/middle/m2/w06-story/`.

- `en.m2.story.words` 인물 감정 단어 · vocab · 선수 없음 · 영재 3층
- `en.m2.story.gerund` 동명사와 to부정사, 지각동사 · form · 선수 words, en.m2.health.to · 영재 3층
- `en.m2.story.read` 이야기 읽고 인물의 감정과 숨은 뜻 추론하기 · reading · 선수 gerund · 영재 3층 + 🌟 4층
- `en.m2.story.theme` 월드 테마: 『크리스마스 캐럴』 스크루지는 왜 변했나 (세계 문학) · writing · 선수 read

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 6개(`en-mst-*`, feedback.json).
- -ing만 쓰는 동사(enjoy·finish·keep·mind·give up), to만 쓰는 동사(want·hope·decide·plan·promise)를 문제로 낸다. like·love·start 처럼 둘 다 되는 동사와 stop 은 빈칸 문제에 쓰지 않는다. remember to/-ing 는 "더 해 보기"·평가 G 문항에서만.
- 지각동사(see·watch·hear·feel + 목적어 + 동사원형/-ing)는 짧은 답에서 두 꼴을 모두 받고, 고르기 보기에는 동사원형과 -ing를 함께 내지 않는다.
- 이야기 지문: 「마지막 잎새」(오 헨리)와 『크리스마스 캐럴』(찰스 디킨스, 1843)은 저작권이 끝난 작품의 줄거리를 새로 풀어 쓰고 made=false·source 로 밝혔다. 나머지(욕심 많은 왕, 릴리 이야기 등)는 새로 지은 글이다.
- 단원 평가 `en.m2.ut.story`: 3회 × 25문항, 회마다 듣기. 테마에만 나온 인물(스크루지 등)은 평가에 쓰지 않는다. 올림피아드는 쪽수·시간·낱말 수 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m2_story.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m2-story-answers.test.ts`(채점 문제 156개).
- 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
