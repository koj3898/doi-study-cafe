# T301 고3 영어(영어 독해와 작문) 8단원 Read and Cite (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 8단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독01-06, 12영독01-09, 12영독02-06. 폴더 `content/english/high/h3/w08-cite/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.cite.words | 학술·저작권 단어 | vocab | en.h3.letters.theme | 3층 |
| en.h3.cite.according | 인용·전달 표현 | form | words, en.h1.together.suggest | 3층 |
| en.h3.cite.read | 학술 글 읽고 출처를 밝혀 인용하기 | reading | according, en.h3.data.read | 3층 + 🌟 4층 |
| en.h3.cite.theme | 월드 테마: AI 그림의 저작권은 누구에게? | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 학술·저작권 단어: author·article·research·findings·quote·cite·paraphrase·plagiarism·copyright·original·permission·credit 같은 학술·저작권 낱말을 익히고, cite→citation, permit→permission, original→originality처럼 낱말 꼴을 가려 써서 보고서를 쓰며 출처를 밝힌 이야기를 읽고 말해.
- 인용·전달 표현: According to + 이름 낱말(사람·자료)로 출처를 밝히고(뒤에 문장을 쓰지 않음), argue·claim·state·find + that으로 저자가 어떻게 말했는지 전하며(주어 하나면 -s), 과거 전달동사(said, told) 뒤에서 그때의 일을 옮길 때 am→was, will→would, 과거→had + 과거분사로 시제를 맞춰.
- 학술 글 읽고 출처를 밝혀 인용하기: 학술 글을 질문 → 연구(근거) → 다른 결과의 연구 → 해석 → 결론 짜임으로 보고, 질문 먼저·출처 표시(이름, 해) 찾기·연구마다 정리·결론 확인 전략으로 읽으며, 그대로 인용(따옴표+출처)·바꿔 쓰기·요약으로 출처를 밝혀 옮기고 표절이 없는지 점검해 고쳐 써.
- 올림피아드 4층: 학술 글 읽고 출처를 밝혀 인용하기 노드.
- 월드 테마: 낱말 몇 개로 그림을 만드는 AI 그림의 저작권을 두고, 미국 저작권청처럼 사람의 창의성이 충분하지 않으면 보호받지 못한다는 생각과 낱말을 고르고 다듬는 일도 창작이라는 생각을 쉬운 영어 글로 읽고 견준 뒤, According to ~로 출처를 밝혀 인용하며 내 의견을 영어로 써 본다. (예술)
- 단원 평가 `en.h3.ut.cite`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_cite.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-cite-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 355개 중 94.4%(쓰인 횟수 기준 96.3%)가 목록 안. 목록 밖 낱말(lyrics, silence, conclusion, creativity, plagiarism, paraphrase, paraphrased, teens)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
