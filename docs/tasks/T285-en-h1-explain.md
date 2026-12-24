# T285 고1 영어(공통영어2) 8단원 Explain It Clearly (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 8단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영2-01-06, 10공영2-02-01, 10공영2-02-02, 10공영2-02-07, 10공영2-02-08. 폴더 `content/english/high/h1/w08-explain/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.explain.words | 우주·과학 과정 단어 | vocab | en.h1.source.theme | 3층 |
| en.h1.explain.passive | 수동태 확장 | form | words, en.m3.science.participle | 3층 |
| en.h1.explain.write | 그림·자료로 과학 현상 설명하는 글 쓰기 | writing | passive, en.h1.charts.write | 3층 + 🌟 4층 |
| en.h1.explain.theme | 월드 테마: 우주 쓰레기, 누가 치워야 할까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 우주·과학 과정 단어: satellite·orbit·gravity·atmosphere·launch·collide·debris·process 같은 우주와 과학 과정 낱말을 익히고, collide → collision, explode → explosion처럼 이름 낱말로 넓히며 result in으로 원인과 결과를 이어 말해.
- 수동태 확장: have/has been + 과거분사로 지금까지 당해 온 일을 말하고, 사역·지각 동사의 능동(made him clean, saw it cross)을 수동(was made to clean, was seen to cross)으로 바꿀 때 to가 붙는 것을 익히며, must be + 과거분사 같은 조동사 수동도 써.
- 그림·자료로 과학 현상 설명하는 글 쓰기: 정의(~ is ...) → 과정(First, When, Then) → 자료 끌어오기(As shown in the diagram) → 정리(This is why ~) 짜임으로 과학 현상을 사실 중심으로 설명하고, 과정의 차례를 그림과 견주며 수동태를 점검해 고쳐 써.
- 올림피아드 4층: 그림·자료로 과학 현상 설명하는 글 쓰기 노드.
- 월드 테마: 우주 쓰레기가 무엇이고 왜 위험한지 쉬운 영어 글로 읽고, 쏘아 올린 나라와 회사가 치워야 한다는 생각과 모든 나라가 비용을 나눠야 한다는 생각을 견준 뒤, 현재완료 수동태를 넣어 내 생각을 영어로 써 본다. (과학)
- 단원 평가 `en.h1.ut.explain`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_explain.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-explain-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 335개 중 94.3%(쓰인 횟수 기준 94.9%)가 목록 안. 목록 밖 낱말(debris, collision, diagram, collide, collisions, collides, explosion, comet)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
