# T294 고3 영어(영어 독해와 작문) 1단원 Read for Details (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 1단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독01-01, 12영독01-09, 12영독02-01. 폴더 `content/english/high/h3/w01-details/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.details.words | 독서·조사 단어 | vocab | en.h2.lecture.theme | 3층 |
| en.h3.details.agree | 긴 주어와 수 일치 | form | words, en.h1.main.thefact | 3층 |
| en.h3.details.read | 긴 글 읽고 세부 정보 찾기와 읽기 전략 | reading | agree, en.h2.art.read | 3층 + 🌟 4층 |
| en.h3.details.theme | 월드 테마: 짧은 글만 읽는 시대, 독서는 줄었을까? | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 5개(feedback.json).
- 독서·조사 단어: article·research·survey·scan·skim·detail·headline·paragraph·author·attention span·habit·digital 같은 독서·조사 낱말을 익히고, skim(전체 훑기)과 scan(정보 찾기)을 가려 쓰며, research→researcher, detail→detailed처럼 낱말 꼴을 바르게 써.
- 긴 주어와 수 일치: 주어 뒤에 전치사구·관계절이 길게 붙어도 동사는 진짜 주어에 맞추고, the news(단수), the number of + 복수 명사(단수 동사), a number of + 복수 명사(복수 동사), one of + 복수 명사(단수 동사)를 가려 쓰며, 집합명사는 한 덩어리면 단수, 구성원을 보면 복수로도 쓴다는 것을 알아.
- 긴 글 읽고 세부 정보 찾기와 읽기 전략: 긴 기사를 물음 먼저 읽기 → 훑어 읽기(skim) → 핵심어 찾아 읽기(scan) → 찾은 문장 자세히 읽기 차례로 읽고, 숫자가 무엇의 숫자인지 확인하며, 숫자·대상을 바꾸거나 글에 없는 말을 보탠 함정 보기를 지워 세부 정보를 찾고, 찾은 사실을 영어로 설명해.
- 올림피아드 4층: 긴 글 읽고 세부 정보 찾기와 읽기 전략 노드.
- 월드 테마: 짧은 글 읽기 습관 때문에 긴 책을 읽기 어려워진다는 걱정과 형태만 달라졌을 뿐 십 대는 여전히 많이 읽는다는 생각을 쉬운 영어 글로 읽고 견준 뒤, the number of·a number of를 넣고 기사의 세부 정보를 근거로 내 의견을 영어로 써 본다. (시사)
- 단원 평가 `en.h3.ut.details`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_details.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-details-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 284개 중 91.2%(쓰인 횟수 기준 97.2%)가 목록 안. 목록 밖 낱말(skim, chapter, dying, teens, tablets, tablet, digital, digitally)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
