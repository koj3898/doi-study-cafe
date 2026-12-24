# T283 고1 영어(공통영어2) 6단원 Let's Work It Out (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 6단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영2-01-01, 10공영2-02-03, 10공영2-02-06, 10공영2-02-09. 폴더 `content/english/high/h1/w06-together/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.together.words | 회의·제안 단어 | vocab | en.h1.stories.theme | 3층 |
| en.h1.together.suggest | 제안의 that절, 간접화법 확장 | form | words, en.m3.stage.said | 3층 |
| en.h1.together.talk | 의견을 조율하며 해결책 정하기 | speaking | suggest, en.h1.start.talk | 3층 + 🌟 4층 |
| en.h1.together.theme | 월드 테마: 학교 축제 예산, 어디에 쓸까? | writing | talk | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 회의·제안 단어: budget·expense·afford·propose·option·priority·compromise·vote 같은 회의 낱말을 익히고, propose → proposal, agree → agreement처럼 움직임 낱말과 이름 낱말을 가려 써서 모임에서 돈과 계획을 정하는 말을 해.
- 제안의 that절, 간접화법 확장: suggest·recommend·demand·require that + 주어 + (should) 동사원형으로 제안과 요구를 말하고, asked me to ~, told us not to ~, told me that ~, asked if ~로 남이 한 부탁·지시·사실·물음을 옮겨 말해.
- 의견을 조율하며 해결책 정하기: 의견 내기(I suggest that ~) → 상대 의견 인정하기(I see your point, but ~) → 다른 방법 내놓기(How about ~ing? What if ~?) → 합의 확인하기(So, ~ / Let's go with ~) 차례로 대화하며 서로 양보하는 해결책을 정해.
- 올림피아드 4층: 의견을 조율하며 해결책 정하기 노드.
- 월드 테마: 학급 축제 예산을 모두 즐길 거리에 쓰자는 생각과 일부를 지역 보호소에 기부하자는 생각을 쉬운 영어 글로 읽고 견준 뒤, suggest that ~과 I see your point, but ~을 넣어 내 의견을 영어로 써 본다. (경제)
- 단원 평가 `en.h1.ut.together`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_together.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-together-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 331개 중 97.0%(쓰인 횟수 기준 98.4%)가 목록 안. 목록 밖 낱말(booth, booths, activities, meaningful, activity, al, sion, vs)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
