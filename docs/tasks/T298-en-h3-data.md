# T298 고3 영어(영어 독해와 작문) 5단원 Data Stories (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고3 5단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영독01-07, 12영독02-07. 폴더 `content/english/high/h3/w05-data/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h3.data.words | 자원·통계 단어 | vocab | en.h3.cause.theme | 3층 |
| en.h3.data.times | 배수 비교와 비례 비교 | form | words, en.h1.charts.compare | 3층 |
| en.h3.data.read | 도표·인포그래픽 읽고 정보 옮겨 쓰기 | reading | times, en.h3.details.read | 3층 + 🌟 4층 |
| en.h3.data.theme | 월드 테마: 물 부족, 나라마다 다른 해법 | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 6개(feedback.json).
- 자원·통계 단어: resource·supply·shortage·population·average·per person·survey·data·statistics·double·triple·reduce 같은 자원·통계 낱말을 익히고, per + 하나짜리 단위, on average, double·triple·halve처럼 숫자와 함께 쓰는 말을 바르게 써서 마을의 물 이야기를 읽고 말해.
- 배수 비교와 비례 비교: twice/three times/half as + 꾸밈말 + as, three times + 비교급 + than, three times the size/number of로 몇 배인지 견주고(배수는 첫 as 앞), the 비교급 + 주어 + 동사, the 비교급 + 주어 + 동사로 '~할수록 더 …하다'를 말해서 도표 속 숫자의 관계를 정확하게 설명해.
- 도표·인포그래픽 읽고 정보 옮겨 쓰기: 도표와 인포그래픽을 제목 → 단위·기간 → 가장 큰 값·작은 값 → 견주기 → 출처 차례로 읽고, 숫자가 무엇의, 어떤 단위의 숫자인지 확인하며, The infographic shows → 견주기(배수 비교) → Overall 차례로 정보를 글로 옮기고, 포스터·보고서처럼 매체에 맞게 정보를 전해.
- 올림피아드 4층: 도표·인포그래픽 읽고 정보 옮겨 쓰기 노드.
- 월드 테마: 쓴 물을 다시 깨끗하게 만드는 싱가포르, 방울방울 물을 주는 이스라엘, 하루 50리터로 버틴 케이프타운처럼 물 부족을 푸는 나라마다 다른 방법을 읽고, 기술이 답이라는 생각과 습관이 더 중요하다는 생각을 견준 뒤, 배수·비례 비교를 넣어 내 의견을 영어로 써 본다. (세계 문화)
- 단원 평가 `en.h3.ut.data`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h3_data.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h3-data-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 306개 중 94.4%(쓰인 횟수 기준 96.7%)가 목록 안. 목록 밖 낱말(infographic, cafeteria, solution, triple, drip, irrigation, halve, addition)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
