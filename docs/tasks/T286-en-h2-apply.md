# T286 고2 영어(영어Ⅰ) 1단원 Apply Yourself (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고2 1단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영Ⅰ-01-01, 12영Ⅰ-02-02, 12영Ⅰ-02-05, 12영Ⅰ-02-06. 폴더 `content/english/high/h2/w01-apply/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h2.apply.words | 봉사·지원 단어 | vocab | en.h1.explain.theme | 3층 |
| en.h2.apply.inwhich | 관계사 확장 | form | words, en.m3.world.where | 3층 |
| en.h2.apply.write | 서식에 맞춰 신청서·지원서 쓰고 고치기 | writing | inwhich, en.h1.explain.write | 3층 + 🌟 4층 |
| en.h2.apply.theme | 월드 테마: 청소년 봉사 시간, 의무여야 할까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 9개(feedback.json).
- 봉사·지원 단어: volunteer·position·applicant·application·qualification·deadline·available·reference 같은 지원 낱말을 익히고, apply → applicant/application, responsible → responsibility처럼 낱말 가족으로 넓혀 모집 공고와 신청서를 읽고 써.
- 관계사 확장: in which·to whom처럼 전치사 + 관계대명사와 관계부사 why로 장소·사람·까닭을 이어 말하고, 쉼표 + which로 앞 내용에 설명을 덧붙이며, whoever·whatever(~하는 누구든·무엇이든)를 써. 전치사와 쉼표 뒤에는 that을 쓰지 않아.
- 서식에 맞춰 신청서·지원서 쓰고 고치기: 이름·자리·시간이 되는 때·경험·지원하는 까닭 칸으로 된 신청서 서식에 맞춰, 지난 경험은 과거 시제로 구체적으로, 까닭은 which is why·the reason why로 이어 쓰고, 막연하고 가벼운 말을 격식 있는 말로 고쳐 써.
- 올림피아드 4층: 서식에 맞춰 신청서·지원서 쓰고 고치기 노드.
- 월드 테마: 졸업하려면 봉사 시간을 채워야 한다는 생각과 봉사는 진심에서 나와야 한다는 생각을 쉬운 영어 글로 읽고 견준 뒤, ', which ~'와 the reason why ~를 넣어 내 의견을 영어로 써 본다. (사회)
- 단원 평가 `en.h2.ut.apply`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h2_apply.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h2-apply-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 329개 중 95.4%(쓰인 횟수 기준 97.4%)가 목록 안. 목록 밖 낱말(availability, whom, qualification, responsibility, ity, gonna, tion, wherever)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
