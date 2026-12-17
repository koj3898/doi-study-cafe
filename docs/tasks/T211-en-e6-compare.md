# T211 초6 영어 2단원 Bigger and Faster (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 2단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영01-03, 6영01-05, 6영01-07. 폴더 `content/english/elementary/e6/w02-compare/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.compare.adj | 크기·빠르기 형용사와 -er 소리 | vocab | 없음 | 3층 |
| en.e6.compare.er | A is ___er than B. (비교급) | form | adj | 3층 |
| en.e6.compare.read | 동물 비교 글 읽고 세부 정보 찾기 | reading | er | 3층 + 🌟 4층 |
| en.e6.compare.theme | 월드 테마: 세상에서 가장 큰 동물들 | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 8개(feedback.json).
- 크기·빠르기 형용사와 -er 소리: tall·big·fast·long·heavy와 그 반대말을 짝으로 익히고, 끝에 -er을 붙여 '더 ~한'을 만들어. bigger·heavier처럼 철자가 바뀌는 낱말과 약하게 소리 나는 -er을 구별해.
- A is ___er than B. (비교급): A is ___er than B.로 둘을 견주고, Which is ___er, A or B?로 물어. than은 '~보다'이고, more와 -er을 함께 쓰지 않으며, than 앞에 오는 쪽이 '더 ~한' 쪽이야.
- 동물 비교 글 읽고 세부 정보 찾기: 두 동물을 견주는 글에서 찾을 낱말(bigger, live, faster)을 먼저 정하고 그 문장만 읽어. than 앞뒤로 어느 쪽이 더 ~한지, both와 but으로 같은 점과 다른 점을 가려내.
- 올림피아드 4층: 동물 비교 글 읽고 세부 정보 찾기 노드.
- 월드 테마: 대왕고래·아프리카코끼리·기린·타조처럼 가장 큰 동물들을 견주는 영어 글을 읽고, 두 친구의 의견을 견준 뒤 가장 놀라운 동물과 까닭을 영어로 써 본다. (과학)
- 단원 평가 `en.e6.ut.compare`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_compare.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-compare-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
