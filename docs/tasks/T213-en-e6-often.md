# T213 초6 영어 4단원 How Often? (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-sequence.md` 초6 4단원
- 요청: 보호자 (2026-12-17) 영어 작업 이어받기, "초6 작업까지 완료"
- 병합: Codex 리뷰에서 지적이 없고 CI 가 통과하면 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-03, 6영02-08. 폴더 `content/english/elementary/e6/w04-often/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e6.often.habits | 생활 습관 단어와 빈도 부사 | vocab | 없음 | 3층 |
| en.e6.often.often | How often do you ___? (빈도 부사의 자리) | form | habits, en.e5.day.present | 3층 |
| en.e6.often.write | 내 생활 습관 쓰기 | writing | often | 3층 + 🌟 4층 |
| en.e6.often.theme | 월드 테마: 아침밥, 꼭 먹어야 할까? | writing | write | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 7개(feedback.json).
- 생활 습관 단어와 빈도 부사: always·usually·often·sometimes·never를 100%에서 0%까지 차례로 익히고, brush my teeth·eat breakfast·exercise 같은 생활 습관 낱말과 함께 써. 일주일 날수로 어떤 빈도 부사가 맞는지 정해 봐.
- How often do you ___? (빈도 부사의 자리): How often do you ___?로 얼마나 자주 하는지 묻고 빈도 부사나 횟수(once a week)로 대답해. 빈도 부사는 동작 낱말 앞, am·is·are 뒤에 오고, he·she 뒤의 동작 낱말에는 s를 붙여.
- 내 생활 습관 쓰기: 습관 기록(일주일에 며칠)에 맞는 빈도 부사를 골라 좋은 습관 → But 고칠 습관 → I will 다짐 차례로 습관 글을 써. 빈도 부사는 동작 낱말 앞, am·is·are 뒤에 써.
- 올림피아드 4층: 내 생활 습관 쓰기 노드.
- 월드 테마: 아침밥을 거르는 학생들과 아침밥이 주는 힘에 대한 영어 글을 읽고, 두 친구의 의견을 견준 뒤 아침밥에 대한 내 생각과 습관을 영어로 써 본다. (사회)
- 단원 평가 `en.e6.ut.often`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_e6_often.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-e6-often-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
