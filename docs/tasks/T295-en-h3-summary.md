# T295 고3 영어(영어 독해와 작문) 2단원 Sum It Up (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 2단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독01-02, 12영독02-04. 폴더 `content/english/high/h3/w02-summary/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.summary.words | 도시·환경 연구 단어 | vocab | en.h3.details.theme | 3층 |
| en.h3.summary.notbut | 상관접속사와 병렬 구조 | form | words, en.m3.persuade.however | 3층 |
| en.h3.summary.write | 글의 주제를 찾아 한 문단으로 요약하기 | writing | notbut, en.h2.paper.write | 3층 + 🌟 4층 |
| en.h3.summary.theme | 월드 테마: 도시 숲, 더 늘려야 할까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 도시·환경 연구 단어: urban·rural·resident·temperature·shade·absorb·benefit·reduce·improve·main idea·summary·key point 같은 도시·환경 연구 낱말을 익히고, benefit→beneficial, reduce→reduction, improve→improvement, summarize→summary처럼 낱말 꼴을 가려 써서 조사 글을 읽고 요지를 말해.
- 상관접속사와 병렬 구조: both A and B(둘 다, 늘 복수), either A or B(둘 중 하나), not A but B(A가 아니라 B), not only A but also B(= B as well as A)로 생각을 잇고, either·not·not only가 이끄는 주어의 동사는 B에 맞추며, A와 B는 낱말·구·절끼리 같은 꼴로 맞추는 병렬 구조로 써.
- 글의 주제를 찾아 한 문단으로 요약하기: 글의 주제(무엇에 대한 글)와 요지(글쓴이가 하고 싶은 말)를 가르고, 요지가 주로 처음과 결론(In the end, In short)에 있으며 For example 뒤는 예라는 것을 알고, 요지 문장 → 예·숫자를 뺀 핵심 내용 두세 개 → 맺는 문장 차례로 원래 글보다 짧게, 내 말로, 의견 없이 한 문단으로 요약해.
- 올림피아드 4층: 글의 주제를 찾아 한 문단으로 요약하기 노드.
- 월드 테마: 도시 숲이 더위를 식히고 쉴 곳을 준다는 생각과 낙엽·벌레·돌봄 비용·뿌리 문제를 걱정하는 생각을 쉬운 영어 글로 읽고 한 문장으로 요약한 뒤, 상관접속사를 넣어 내 의견을 영어로 써 본다. (과학)
- 단원 평가 `en.h3.ut.summary`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_summary.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-summary-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 329개 중 94.2%(쓰인 횟수 기준 98.7%)가 목록 안. 목록 밖 낱말(neighborhood, summarize, beneficial, reduction, neighborhoods, conclusion, tion, ial)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
