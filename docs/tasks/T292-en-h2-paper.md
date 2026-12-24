# T292 고2 영어(영어Ⅱ) 7단원 My Story on Paper (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고2 7단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 12영Ⅱ-01-01, 12영Ⅱ-02-01, 12영Ⅱ-02-06, 12영Ⅱ-02-07. 폴더 `content/english/high/h2/w07-paper/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h2.paper.words | 진로·서식 단어 | vocab | en.h2.case.theme | 3층 |
| en.h2.paper.cannot | 조동사 관용 표현 | form | words, en.h1.tables.musthave | 3층 |
| en.h2.paper.write | 자기소개서·보고서 쓰고 쓰기 윤리로 고치기 | writing | cannot, en.h2.apply.write | 3층 + 🌟 4층 |
| en.h2.paper.theme | 월드 테마: AI가 도와 쓴 자기소개서, 괜찮을까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 진로·서식 단어: career·major·goal·personal statement·résumé·report·source·quote·summary·achievement·strength·edit 같은 진로·서식 낱말을 익히고, achieve→achievement, strong→strength, apply→application→applicant처럼 낱말 꼴을 가려 써서 지원 안내문을 읽고 진로 목표를 말해.
- 조동사 관용 표현: cannot ~ enough·cannot be too ~(아무리 ~해도 지나치지 않다)를 '할 수 없다'로 거꾸로 읽지 않고, would rather A than B(B하느니 차라리 A)에서는 A·B를 모두 동사원형으로 쓰며, may well(~하는 것도 당연하다, 아마 ~일 것이다)은 앞뒤 상황을 보고 뜻을 골라.
- 자기소개서·보고서 쓰고 쓰기 윤리로 고치기: 자기소개서는 지원하는 곳·관심의 계기·실제 경험을 숫자와 예로 구체적으로, 보고서는 제목·목적·방법·결과·결론 서식으로 쓰고, 인용에는 따옴표와 출처, 바꿔 쓴 글과 남의 숫자에도 출처를 밝히며, 지어내지 않고 도움받은 것을 밝히는 쓰기 윤리로 고쳐 써.
- 올림피아드 4층: 자기소개서·보고서 쓰고 쓰기 윤리로 고치기 노드.
- 월드 테마: AI는 사전 같은 도구일 뿐이라는 생각과 AI가 쓰면 학생 자신이 드러나지 않는다는 걱정을 쉬운 영어 글로 읽고 견준 뒤, would rather A than B·cannot be too ~를 넣고 쓰기 윤리를 근거로 내 의견을 영어로 써 본다. (시사)
- 단원 평가 `en.h2.ut.paper`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h2_paper.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h2-paper-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 384개 중 95.1%(쓰인 횟수 기준 96.2%)가 목록 안. 목록 밖 낱말(conclusion, cafeteria, comparison, grammar, solar, strength, activities, strengths)은 단어 풀이에 넣었거나 목록 낱말의 파생어·틀린 보기다.
- 점검: 새 학습 문제가 모든 영어 단원 평가 문제와 겹치지 않고(globaloverlap), 단원 평가에서 글·대화를 묻는 문제는 문제 안에 지문을 넣었다. 쓰기 문제는 다른 맞는 답도 받고, '모두 골라' 문제와 단서 추리는 답이 하나로 정해지게 했다(T280~T282 Codex 지적).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
