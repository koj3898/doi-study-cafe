# T222 중1 영어 5단원 Future Dreams (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: `en.e5.plan.going`(초5 8단원), `docs/curriculum/en-sequence.md`
- 요청: 보호자 (2026-12-17) "영어 과정 중3 완료까지 계속 진행" · 분담: 이 세션 중1~중3
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영02-04, 9영02-01. 폴더 `content/english/middle/m1/w05-future/`.

- `en.m1.future.words` 우주·미래 단어와 축약 소리 (I'll, won't) · vocab · 선수 없음 · 영재 3층
- `en.m1.future.will` will, be going to, to부정사 (명사적 용법) · form · 선수 words, en.e5.plan.going · 영재 3층
- `en.m1.future.talk` 내 계획과 예측 말하기 · speaking · 선수 will · 영재 3층 + 🌟 4층
- `en.m1.future.theme` 월드 테마: 화성에서 살 수 있을까? (과학) · writing · 선수 talk

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(`en-mfut-*`, feedback.json).
- will과 be going to는 많은 경우 둘 다 맞으므로 두 꼴을 서로 경쟁하는 보기로 내지 않고, 꼴 오류(will goes, I going to, want be)만 가린다.
- 묻는 꼴에 맞춰 답하기(Will you ~? → Yes, I will / Are you going to ~? → No, I'm not)는 다른 시제 꼴(did, was)을 오답 보기로 써서 답이 하나가 되게 했다.
- won't와 want를 소리·뜻으로 가리는 듣기 문제를 넣었다.
- 단원 평가 `en.m1.ut.future`: 3회 × 25문항, 회마다 듣기. 올림피아드는 일정표 읽기와 단서 짝짓기.
- 생성기: /mnt/project-files/gen/en_m1_future.py.

## 2. 검증

- `tests/content/english-standards.test.ts`, `tests/content/en-m1-future-answers.test.ts`(채점 문제 156개).
- 일정표 문제와 단서 짝짓기는 직접 풀어 답이 하나인지 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다.
