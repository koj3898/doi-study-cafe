# T225 중1 영어 8단원 Media and Me (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-08, 9영02-08, 9영02-09. 폴더 `content/english/middle/m1/w08-media/`.

- `en.m1.media.words` 인터넷·매체 단어 · vocab · 선수 없음 · 영재 3층
- `en.m1.media.wh` 의문사 의문문과 이메일 형식 · form · 선수 words · 영재 3층
- `en.m1.media.listen` 방송·안내 방송 듣고 필요한 정보 찾기 · listening · 선수 wh · 영재 3층 + 🌟 4층
- `en.m1.media.theme` 월드 테마: 광고 속 과장 표현 찾기 (시사) · writing · 선수 listen

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mmed-*`, feedback.json).
- 매체 낱말은 방향이 반대인 짝(upload/download, sender/receiver)을 함께 다룬다. 인터넷 안전 수칙을 읽기 지문으로 썼다.
- 의문사 + do/does/did + 동사원형, Who 주어 의문문, 이메일 네 부분(제목·인사·본문·맺음말).
- 듣기 노드는 숫자(-teen/-ty)·시각 세부 정보와 but·instead·delayed 뒤의 바뀐 정보 잡기를 다룬다.
- 의문사 고르기 보기에 둘 다 맞는 짝(When/What time 등)은 함께 내지 않았다.
- 단원 평가 `en.m1.ut.media`: 3회 × 25문항, 회마다 듣기. 올림피아드는 방송 편성표 시간 계산과 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m1_media.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-media-answers.test.ts`(채점 문제 156개).
- 시간 계산과 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
