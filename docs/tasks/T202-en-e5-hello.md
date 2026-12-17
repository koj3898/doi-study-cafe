# T202 초5 영어 1단원 Hello, I'm ___ (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: T200 영어 학습 준비, T201 영어 단원 순서(`docs/curriculum/en-sequence.md`), T243 소리·철자 진단
- 요청: 보호자 (2026-12-17) "이어서 진행", "병합은 내 승인 없이 계속 진행"
- 병합: Codex P0·P1 처리, 로컬 검사와 CI 통과 뒤 Claude 가 병합. DB 변경 없음.

## 1. 범위

2022 개정 성취기준 6영02-01, 6영02-04, 6영01-10. 폴더 `content/english/elementary/e5/w01-hello/`. 첫 영어 단원이 들어오므로 과목 탭의 영어가 눌린다(초등만).

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.e5.hello.words | 인사·나라 단어와 강세 | vocab | 없음 | 3층 |
| en.e5.hello.be | I'm / This is ___ (be동사로 소개하기) | form | words | 3층 |
| en.e5.hello.intro | 나와 가족 소개하기 | speaking | be | 3층 + 🌟 4층 |
| en.e5.hello.theme | 월드 테마: 세계의 인사법 (세계 문화) | writing | intro | 없음 |

- 개념 노드: 6단계 3·3·3·5·2·2문항. 원리 설명 1개는 스스로 점검, 말하고 쓰기는 따라 말하기(`speak`)·긴 글(`essay`). 듣기 문제(`audio`) 노드마다 2~4개, 받아쓰기·짧은 답은 `lang: "en"`, 문장 만들기는 `order` `sentence: true`. 지문은 모두 새로 지은 글(`made`)이고 단어 상자(`glossary`)를 붙였다.
- 영재 3층 × 3문항(태그·힌트 3개·풀이), 오개념 10개(노드 1: 3, 노드 2: 4, 노드 3: 3)는 `content/meta/feedback.json` 에 아이용 문장을 넣었다.
- 올림피아드 4층(intro 노드 3문항, 1문제 이상 통과): 두 문장 모두 바른 자기소개 고르기, 앞 말의 정보를 받아 대화 차례 정하기, 단서로 나라 사람 낱말 추론.
- 월드 테마: 지문 "Hello Around the World"(절·악수·하이파이브·와이·홍이) → 읽고 확인 2 · 핵심 표현 2 · 의견 표현 2(채점) → 내 생각 쓰기 · 반대편 생각(긴 글, 영어 틀, 한글 섞어 써도 됨) → 예시 글 따라 말하기(선택).
- 흥미 카드: 단어 퍼즐(강세 손뼉 놀이, be동사 짝 카드, 자기소개 빙고), 세계의 생활(Good night은 헤어질 때, 선생님을 부르는 말), 오늘의 영어 속담(Like father, like son). 출처가 필요한 인물·단어의 역사 카드는 쓰지 않았다.
- 단원 평가 `content/english/elementary/e5/unit-tests/en.e5.ut.hello.json`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제 3개. 따라 말하기·긴 글 없음. 복합 이상은 풀이 포함.

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통, 새로 만듦): 국어 공통 기준과 같은 정답 형식·채점·예상 오답의 오개념 연결 검사에 더해, 영어 답은 `lang: "en"`, 문장 만들기 카드 8장 이하, 듣기·따라 말하기 문장은 영어, 단원마다 듣기 5개·따라 말하기 2개 이상, 평가 회마다 듣기 문제.
- `tests/content/en-e5-hello-answers.test.ts`: 채점 문제 156개의 정답을 글로 적어 두고 비교한다.
- 정답 글 자체는 성취기준과 일반적인 영어 사전 발음 표기(강세: Ko-RE-a, Ja-PAN, A-MER-i-ca, CHI-na, CA-na-da, Ja-pa-NESE)로 검토했다. 시차 문제는 서머타임이 아닐 때 표준시 기준(런던 −9, 뉴욕 −14, 밴쿠버 −17, 시드니 +1시간)이다.
- 영어 탭이 열려서 `tests/unit/scope.test.ts`, `tests/unit/content-structure.test.ts`, `tests/e2e/home.spec.ts` 의 "영어 준비 중" 기대를 바꿨다.
- 학년군 어휘 수·권장 언어 형식은 여전히 **확인 필요**(T201). 이 단원은 초등 기본 낱말(인사·가족·나라·숫자)과 be동사만 썼다.

## 3. 완료 기준

- [x] 개념 노드 3개가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 월드 테마 노드가 테마 기준(T200)을 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, E2E 가 통과한다.
