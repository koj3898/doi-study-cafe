# T287 고2 영어(영어Ⅰ) 2단원 Art Speaks (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고2 2단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영Ⅰ-01-02, 12영Ⅰ-01-05, 12영Ⅰ-01-06, 12영Ⅰ-02-04. 폴더 `content/english/high/h2/w02-art/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h2.art.words | 미술·비평 단어 | vocab | en.h2.apply.theme | 3층 |
| en.h2.art.itwas | 강조 구문과 what 명사절 | form | words, en.m3.express.what | 3층 |
| en.h2.art.read | 비평문 읽고 요지·함축 의미 찾아 요약하기 | reading | itwas, en.h1.main.read | 3층 + 🌟 4층 |
| en.h2.art.theme | 월드 테마: 미술관 사진 촬영, 허용해야 할까? | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 미술·비평 단어: exhibition·portrait·landscape·sculpture·brushstroke·contrast·critic·masterpiece·symbolize·interpret 같은 미술 낱말을 익히고, critic → criticism → critical, symbol → symbolize → symbolic처럼 낱말 가족으로 넓혀 전시 안내와 비평을 읽어.
- 강조 구문과 what 명사절: It was ~ that/who 사이에 사람·물건·때·곳을 넣어 강조하고, It was와 that을 빼 보아 가주어 문장과 구별하며, What we need is ~처럼 what 명사절을 주어로 써서 '~하는 것은 …이다'를 말해.
- 비평문 읽고 요지·함축 의미 찾아 요약하기: 첫인상(At first glance) → 뒤집기(However) → 근거(그림 속 사실) → 요지(What makes it ~ is) → 정리(In short) 짜임의 비평문에서 요지와 근거를 가르고, 글자 그대로가 아닌 숨은 뜻을 추론하며, 요지와 근거 하나로 한 문장 요약을 써.
- 올림피아드 4층: 비평문 읽고 요지·함축 의미 찾아 요약하기 노드.
- 월드 테마: 미술관에서 사진을 찍으면 작품을 기억하고 나눌 수 있다는 생각과 작품 앞의 조용한 순간을 빼앗는다는 생각을 쉬운 영어 글로 읽고 견준 뒤, What ~ is ~와 It is ~ that ~을 넣어 내 의견을 영어로 써 본다. (예술)
- 단원 평가 `en.h2.ut.art`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h2_art.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h2-art-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 354개 중 95.2%(쓰인 횟수 기준 98.8%)가 목록 안. 목록 밖 낱말(wooden, tion, ism, ize, ic, al, artistic, patience)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
