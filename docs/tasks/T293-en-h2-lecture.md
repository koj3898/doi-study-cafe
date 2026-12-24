# T293 고2 영어(영어Ⅱ) 8단원 Big Questions (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고2 8단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영Ⅱ-01-02, 12영Ⅱ-01-06, 12영Ⅱ-01-07, 12영Ⅱ-02-04, 12영Ⅱ-02-08. 폴더 `content/english/high/h2/w08-lecture/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h2.lecture.words | 경제·환경 강연 단어 | vocab | en.h2.paper.theme | 3층 |
| en.h2.lecture.without | 가정법 심화 | form | words, en.h1.stories.hadpp | 3층 |
| en.h2.lecture.listen | 강연 듣고 구조를 따라 재구성해 요약하기 | listening | without, en.h2.voices.listen | 3층 + 🌟 4층 |
| en.h2.lecture.theme | 월드 테마: 탄소세, 누가 부담해야 할까? | writing | listen | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 경제·환경 강연 단어: economy·cost·price·pollution·emission·carbon·tax·policy·impact·lecture·lecturer·outline 같은 경제·환경 강연 낱말을 익히고, pollute→pollution→polluter, emit→emission, economy→economic→economist처럼 낱말 꼴을 가려 써서 강연 소개 글을 읽고 들어.
- 가정법 심화: Without·But for ~(= If it were not for / If it had not been for ~)는 뒤의 would + 동사원형(지금)·would have + 과거분사(지난 일)를 보고 때를 판단하고, 혼합 가정법(If + had + 과거분사, would + 동사원형 ~ now)으로 지난 일이 달랐다면 지금 어떨지 말하며, If ~ should로 일어날 가능성이 낮은 앞날을 말해.
- 강연 듣고 구조를 따라 재구성해 요약하기: 강연을 Today(주제) → 예·문제 → because(까닭) → One solution(해결책) → In conclusion(결론) 같은 신호 말로 따라가 전개 방식과 요지를 찾고, 개요 칸에 낱말을 적어 칸마다 한 문장으로 다시 쓴 뒤 자세한 예는 빼고 요지만 이어 요약하며, 도표가 나오면 무엇이·얼마나·언제 변했는지 잡아.
- 올림피아드 4층: 강연 듣고 구조를 따라 재구성해 요약하기 노드.
- 월드 테마: 탄소를 많이 내뿜는 회사가 내야 한다는 생각과 결국 가격이 올라 형편이 어려운 가족이 더 힘들어진다는 걱정을 쉬운 영어 글로 읽고 견준 뒤, 가정법 심화와 강연의 '숨은 비용'을 근거로 내 의견을 영어로 써 본다. (경제)
- 단원 평가 `en.h2.ut.lecture`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h2_lecture.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h2-lecture-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 336개 중 94.6%(쓰인 횟수 기준 95.4%)가 목록 안. 목록 밖 낱말(solution, carbon, conclusion, product, economist, candles, economic, ist)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
