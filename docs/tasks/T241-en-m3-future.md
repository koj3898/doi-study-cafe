# T241 중3 영어 8단원 Design the Future (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 중3 8단원
- 요청: 보호자 (2026-12-18) "Claude가 진행하던 영어 과정 확인 후 이어서 진행해줘." (원래 세션 T218~T236 다음)
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 9영01-03, 9영02-07, 9영02-09. 폴더 `content/english/middle/m3/w08-future/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.m3.future.words | 도시·디자인 단어 | vocab | 없음 | 3층 |
| en.m3.future.sothat | so that, in order to (통합 복습) | form | words | 3층 |
| en.m3.future.listen | 발표 듣고 요약하기 | listening | sothat | 3층 + 🌟 4층 |
| en.m3.future.theme | 월드 테마: 미래 도시를 디자인한다면 | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 도시·디자인 단어: architect·design·transportation·energy·eco-friendly·solar panel·sustainable 같은 도시와 디자인 낱말을 익히고, design → designer, environment → environmental처럼 낱말 가족으로 넓혀.
- so that, in order to (통합 복습): in order to + 원래 꼴, so that + 주어 + can으로 '~하기 위해, ~하도록'이라는 목적을 말하고, 결과의 so와 가려 써. I wish·간접화법·although 같은 중3 문법도 함께 다시 써 봐.
- 발표 듣고 요약하기: 주제 소개(Today, I'm going to) → 세부 내용(First, Second, Finally) → 정리(In short, To sum up) 짜임의 발표를 들으며 핵심 낱말을 메모하고, 세부 내용을 묶어 요지를 한 문장으로 요약해.
- 올림피아드 4층: 발표 듣고 요약하기 노드.
- 월드 테마: 자연을 닮은 건물을 지은 건축가 가우디와 사그라다 파밀리아 이야기를 쉬운 영어 글로 읽고, 숲 같은 도시와 단순한 도시라는 두 생각을 견준 뒤, 내가 디자인할 미래 도시를 목적과 예를 들어 영어로 써 본다. (예술)
- 단원 평가 `en.m3.ut.future`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_m3_future.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-m3-future-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
