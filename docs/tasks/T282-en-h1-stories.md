# T282 고1 영어(공통영어2) 5단원 Short Stories (개념 노드·월드 테마·단원 평가)

- 담당: Claude · 리뷰: Codex (`@codex review`)
- 선행: 앞 단원, `docs/curriculum/en-high-sequence.md` 고1 5단원
- 요청: 보호자 (2026-12-24) "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두" (T277 다음)
- 병합: 자동 검사와 Codex 리뷰에서 지적이 없으면 Claude 가 병합(보호자 지시 2026-12-24 "단원 마다 병합 승인 요청하지 말고 병합은 자동 승인 후 계속 진행해줘."). DB 변경 없음.

## 1. 범위

2022 개정 성취기준 10공영2-01-03, 10공영2-01-04, 10공영2-01-05, 10공영2-02-04. 폴더 `content/english/high/h1/w05-stories/`.

| 노드 ID | 이름 | 영역 | 선수 노드 | 영재·올림피아드 |
| --- | --- | --- | --- | --- |
| en.h1.stories.words | 인물·분위기 단어 | vocab | en.h1.charts.theme | 3층 |
| en.h1.stories.hadpp | 가정법 과거완료, as if | form | words, en.m3.wish.ifwere, en.m3.money.hadpp | 3층 |
| en.h1.stories.read | 단편 소설 읽고 심정·함축 의미 추론하기 | reading | hadpp, en.m2.story.read | 3층 + 🌟 4층 |
| en.h1.stories.theme | 월드 테마: 『마지막 잎새』 희망은 어디서 올까? | writing | read | 없음 |

- 개념 노드 6단계 3·3·3·5·2·2문항, 영재 3층 × 3문항, 오개념 10개(feedback.json).
- 인물·분위기 단어: setting·plot·mood·gloomy·cheerful·desperate·relieved·determined 같은 이야기 낱말을 익히고, hopeful·hopeless처럼 -ful·-less 낱말 가족으로 넓히며 look·feel 뒤에 꾸미는 말을 써서 인물의 심정을 말해.
- 가정법 과거완료, as if: If + had + 과거분사, would/could + have + 과거분사로 지난 사실과 반대되는 일을 상상하고, as if + 과거·과거완료로 '마치 ~인 것처럼'을 말하며, Had I known처럼 순서를 바꾼 꼴을 알아보고 실제로 먼저 일어난 일을 말하는 과거완료와 가려 써.
- 단편 소설 읽고 심정·함축 의미 추론하기: 짧은 이야기에서 인물의 말·행동·표정과 배경 묘사를 단서로 심정과 분위기를 추론하고, 글에 쓰지 않은 숨은 뜻과 상징을 찾아 단서·추론·까닭으로 뒷받침해 말해.
- 올림피아드 4층: 단편 소설 읽고 심정·함축 의미 추론하기 노드.
- 월드 테마: 오 헨리의 『마지막 잎새』 줄거리를 쉬운 영어로 읽고, 희망이 잎새를 본 마음에서 왔다는 생각과 베어먼의 희생에서 왔다는 생각을 견준 뒤, 가정법 과거완료를 넣어 내 생각을 영어로 써 본다. (세계 문학)
- 단원 평가 `en.h1.ut.stories`: 3회 × 25문항(기본 8·응용 7·복합 5·영재 3·올림피아드 2), 회마다 듣기 문제.
- 생성기: /mnt/project-files/gen/en_h1_stories.py (공통 도우미 engen.py). 확인 문제(개념·원리 첫 문제)는 지문 없이 풀 수 있게 했고, 보기 자리를 돌린 뒤 자리 힌트("첫 번째")를 실제 정답 자리로 고친다(T207 Codex 지적).

## 2. 검증

- `tests/content/english-standards.test.ts`(영어 공통), `tests/content/en-h1-stories-answers.test.ts`(채점 문제 156개 정답 글 비교).
- 단서 추리(1·2·3회 25번, 4층)는 답이 하나로 정해지는지 직접 확인했다.
- 어휘: [별표 3] 기본 어휘 목록 대조(`/mnt/project-files/gen/t273/audit.py`), 이 단원 노드에 쓰인 서로 다른 낱말 383개 중 96.1%(쓰인 횟수 기준 98.9%)가 목록 안. 목록 밖: gloomy·ivy·slam·clench·dim(단어 풀이 있음), grandma·vase·silence(생활 낱말), relievedly·hopelessly(틀린 보기로만 씀).
- 다른 단원 평가와 겹침: 모든 영어 단원 평가 문제와 새 학습 문제를 맞대어 겹치는 문제가 없음. 단원 평가에서 이야기·편지를 묻는 문제는 문제 안에 지문을 넣었다(T280 Codex 지적).
- 쓰기 문제는 다른 맞는 답(were/was, if/though, louder/more loudly 등)도 받는다. 가정법 보기에는 때를 나타내는 말(yesterday, last week)을 넣어 섞어 쓰는 가정법으로도 맞는 보기가 생기지 않게 했다(T281 Codex 지적).
- 『마지막 잎새』(오 헨리, 1907)는 줄거리를 쉬운 영어로 새로 써서 실었다(원문 인용 없음).

## 3. 완료 기준

- [x] 개념 노드 3개·월드 테마가 노드 기준·영어 공통·정답 검증 테스트를 통과한다.
- [x] 새 오개념이 전역 피드백에 연결된다.
- [x] 단원 평가 75문항이 형식 검사와 정답 표를 통과한다.
- [x] `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test` 가 통과한다 (CI).
