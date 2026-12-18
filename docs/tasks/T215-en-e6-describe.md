# T215 초6 영어 6단원 Tell Me About It (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 6단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-02, 6영02-04, 6영02-08. 폴더 `content/english/elementary/e6/w06-describe/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.describe.looks | 생김새·색·모양 형용사 | vocab | 없음 | 3층 |
| en.e6.describe.has | She has ___. / It looks ___. | form | looks | 3층 |
| en.e6.describe.write | 그림 보고 사람·물건 묘사하는 글 쓰기 | writing | has, en.e6.often.write | 3층 + 🌟 4층 |
| en.e6.describe.theme | 월드 테마: 박물관 그림 한 점 소개하기 | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 생김새·색·모양 형용사: long·short·curly·straight 머리, big·small 눈, round·square 모양과 색깔 낱말을 익혀. 형용사는 꾸미는 낱말 앞에 오고, 여러 개면 크기 → 모양 → 색 차례로 써.
- She has ___. / It looks ___.: What does she look like?로 생김새를 묻고, 머리·눈·안경 같은 생김새는 She has ___., 키는 She is ___.로 말해. 겉으로 보이는 느낌은 It looks + 형용사로 말해.
- 그림 보고 사람·물건 묘사하는 글 쓰기: 그림 메모를 보고 소개 → 크기 → 부분(has) → 느낌(looks) 차례로 묘사하는 글을 써. 그림에 맞는 낱말만 쓰고, 큰 것에서 작은 것으로 차례대로 써서 읽는 사람이 그림을 떠올리게 해.
- 올림피아드 4층: 그림 보고 사람·물건 묘사하는 글 쓰기 노드.
- 월드 테마: 레오나르도 다빈치의 「모나리자」를 묘사하는 영어 글을 읽고, 「모나리자」와 고흐의 「해바라기」를 고른 두 친구의 까닭을 견준 뒤 한 점을 골라 has·looks로 묘사하며 소개하는 글을 써 본다. (예술)
- 단원 평가 `en.e6.ut.describe`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_describe.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-describe-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
