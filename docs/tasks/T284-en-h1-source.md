# T284 고1 영어(공통영어2) 7단원 Check the Source (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 7단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영2-01-02, 10공영2-01-07, 10공영2-01-08, 10공영2-02-05. 폴더 `content/english/high/h1/w07-source/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.source.words | 뉴스·매체 판단 단어 | vocab | en.h1.together.theme | 3층 |
| en.h1.source.having | 분사구문 확장 | form | words, en.m3.money.hadpp | 3층 |
| en.h1.source.listen | 뉴스·광고 듣고 주장과 근거 따져 보기 | listening | having, en.h1.tables.listen | 3층 + 🌟 4층 |
| en.h1.source.theme | 월드 테마: 딥페이크 영상, 어떻게 가려낼까? | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 뉴스·매체 판단 단어: source·expert·claim·rumor·reliable·fake·biased·misleading·verify·exaggerate 같은 매체 낱말을 익히고, rely → reliable → unreliable처럼 낱말 가족으로 넓혀 정보가 믿을 만한지 따지는 말을 해.
- 분사구문 확장: Having + 과거분사로 주절보다 먼저 끝난 일을 말하고, Frankly speaking·Generally speaking·Judging from 같은 굳어진 분사구문과 with + 이름 + -ing/과거분사(~한 채로)를 이름이 스스로 하는지 당하는지에 따라 가려 써.
- 뉴스·광고 듣고 주장과 근거 따져 보기: 뉴스와 광고를 들으며 누가·무엇을·어떤 근거로·왜 말하는지 네 가지 물음으로 따지고, 유명인·이름 없는 과학자·출처 없는 숫자 같은 광고 수법을 알아본 뒤, 공식 자료와 다른 믿을 만한 출처로 확인하는 방법을 말해.
- 올림피아드 4층: 뉴스·광고 듣고 주장과 근거 따져 보기 노드.
- 월드 테마: AI로 만든 가짜 영상인 딥페이크를 쉬운 영어 글로 읽고, 학교에서 가려내는 법을 가르치자는 생각과 사이트가 AI 영상에 표시를 붙이게 하자는 생각을 견준 뒤, Having + 과거분사를 넣어 내 생각을 영어로 써 본다. (시사)
- 단원 평가 `en.h1.ut.source`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_source.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-source-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 399개 중 93.7%(쓰인 횟수 기준 96.1%)가 목록 안. 목록 밖 낱말(fake, verify, deepfakes, shark, ad, sharks, un, unverified)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
