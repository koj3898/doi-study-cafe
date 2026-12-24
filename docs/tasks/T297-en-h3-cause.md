# T297 고3 영어(영어 독해와 작문) 4단원 Cause and Effect (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 4단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독01-04, 12영독01-06, 12영독02-02. 폴더 `content/english/high/h3/w04-cause/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.cause.words | 생산·소비 단어 | vocab | en.h3.lines.theme | 3층 |
| en.h3.cause.result | 원인·결과 구문 | form | words, en.m3.world.where | 3층 |
| en.h3.cause.write | 원인과 결과의 흐름이 보이게 글 쓰기 | writing | result, en.h3.summary.write | 3층 + 🌟 4층 |
| en.h3.cause.theme | 월드 테마: 패스트 패션, 비용은 누가 치르나? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 6개(feedback.json).
- 생산·소비 단어: produce·product·factory·consume·consumer·demand·trend·cheap·quality·waste·landfill·recycle 같은 생산·소비 낱말을 익히고, produce→product→production→producer, consume→consumer→consumption처럼 낱말 꼴을 가려 써서 공장 견학 글을 읽고 소비 습관을 말해.
- 원인·결과 구문: so + 꾸밈말 + that과 such (a/an) + 꾸밈말 + 이름 낱말 + that(너무 ~해서 …하다)을 가려 쓰고, now that(이제 ~이니까)으로 까닭을 말하며, 원인 + result in/lead to + 결과, 결과 + result from + 원인으로 화살표의 방향을 바르게 써.
- 원인과 결과의 흐름이 보이게 글 쓰기: 원인·결과 글을 처음(원인이 된 사건) → 가운데(First, As a result, In addition으로 결과 잇기) → 끝(In conclusion) 짜임으로 읽고 쓰며, 결과마다 까닭(because)이나 숫자를 붙이고, 하나의 결과가 다음 원인이 되는 인과 사슬을 알아보며, 내가 겪은 일을 원인과 결과로 설명해.
- 올림피아드 4층: 원인과 결과의 흐름이 보이게 글 쓰기 노드.
- 월드 테마: 값싸고 빨리 바뀌는 패스트 패션이 섬유 쓰레기와 공장 오염을 낳는다는 글을 읽고, 회사가 책임져야 한다는 생각과 소비자도 습관을 바꿔야 한다는 생각을 견준 뒤, 원인·결과 구문을 넣어 내 의견을 영어로 써 본다. (경제)
- 단원 평가 `en.h3.ut.cause`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_cause.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-cause-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 349개 중 93.1%(쓰인 횟수 기준 94.9%)가 목록 안. 목록 밖 낱말(conclusion, semester, addition, mostly, textile, clothing, dyeing, product)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
