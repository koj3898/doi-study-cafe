# 국어 학습 순서 초5~중3 (v0.1, T156)

2022 개정 국어과 교육과정 성취기준(5~6학년군, 중학교 1~3학년군)을 바탕으로 40개 단원과 노드 160개를 정한다.
설계 근거는 Claude Doc "DOI STUDY CAFE 국어 학습 구성 계획 (초5~중3)", 형식은 `docs/content-schema.md` 의 "국어 노드 (T155)".

- 학년마다 8단원, 단원마다 **개념 노드 3개 + 생각 테마 노드 1개**(`kind: "theme"`, 단원 끝).
- 노드 ID는 `k.<학년>.<주제>.<이름>`, 생각 테마는 `k.<학년>.<주제>.theme`.
- 폴더는 `content/korean/<elementary|middle>/<학년>/<wNN-주제>/`.
- 영역 키: 듣기·말하기 `listen-speak`, 읽기 `reading`, 쓰기 `writing`, 문법 `grammar`, 문학 `literature`, 매체 `media`.
- 선수 노드의 숫자는 같은 단원 표의 번호다. 생각 테마는 그 단원의 개념 노드 3을 선수로 둔다(테마가 다루는 작품을 앞 노드에서 배우면 그 노드도 함께 둔다).

## 계획 문서에서 바뀐 점

- **초5·초6은 국정 교과서 차례에 맞춰 다시 짰다.** 아이가 2027년 3월에 초5가 되고, 그해부터 2022 개정 국정 교과서로 배운다. 학교 진도와 비슷하게 가도록 교과서 단원과 성취기준 연결표(경기도교육청 2026학년도 수업·평가 예시자료)를 기준으로 했다.
  - 초5: 계획의 "낱말의 뜻과 관계"·"근거를 드는 글"을 빼고, 교과서에 있는 "짐작하며 대화하기", "매체로 발표하기", "표준어와 방언"을 넣었다.
  - 초6: 계획의 "비유와 상징"은 초5 비유 단원과 중1 시 단원으로 나누고, 교과서의 "성찰하며 읽기", "바르게 고쳐 쓰기", "면담" 단원을 넣었다.
  - 생각 테마 16개는 그대로 두고 어울리는 단원으로 옮겼다.
- **중1~중3은 계획 문서의 단원을 유지**하고 성취기준 코드만 붙였다. 중학교는 검정 교과서라 출판사마다 차례가 달라, 단원을 만들 때 아이가 쓰는 교과서와 한 번 더 대조한다.

## 성취기준 확인 범위 (T266 감사)

- 초5~6 공식 성취기준은 35개다. 현재 표에는 34개가 연결돼 있으며 `[6국02-06]`(읽기 습관을 점검하며 스스로 글 찾아 읽기)이 빠져 있다. T267에서 학습 활동을 연결한다.
- 중1~3 성취기준 51개 코드는 2022 개정 국어과 교육과정 본문 사본(성취기준 해설 포함)으로 확인했다. 단원을 만들 때 해설의 "적용 시 고려 사항"도 함께 본다(예: [9국04-06]은 음운 변동 지식이 필요한 맞춤법 조항을 다루지 않는다).
- 공식 기준과 전체 감사 결과는 `docs/curriculum/final-audit.md`에 기록한다.

## 전체 흐름

| 학년 | 단원 | 영역 | 성취기준 | 폴더 | 생각 테마 (분야) |
| --- | --- | --- | --- | --- | --- |
| 초5 | 1 짐작하며 듣고 말하기 | 듣기·말하기 | 6국01-01, 6국01-03 | `w01-guess` | 줄임말과 신조어, 써도 될까? (사회) |
| 초5 | 2 체험한 일을 쓰는 글 | 쓰기·문법 | 6국03-03, 6국04-05 | `w02-experience` | 용돈은 어떻게 쓰면 좋을까? (경제) |
| 초5 | 3 매체로 발표하기 | 매체·듣기·말하기 | 6국06-01, 6국01-05 | `w03-present` | 로봇이 숙제를 도와줘도 될까? (과학) |
| 초5 | 4 대상을 설명하는 글 | 읽기·쓰기 | 6국02-01, 6국03-01 | `w04-explain` | 그림 한 점을 말로 설명하기 (예술) |
| 초5 | 5 토의와 의견 조정 | 듣기·말하기 | 6국01-06, 6국02-04 | `w05-discuss` | 학교 빈 공간을 어떻게 쓸까? (사회) |
| 초5 | 6 빗대어 표현하고 작품 감상하기 | 문학 | 6국05-02, 6국05-03, 6국05-04 | `w06-story` | 『이솝 우화』 다시 읽기 (세계 문학) |
| 초5 | 7 올바른 문장과 표준어·방언 | 문법 | 6국04-04, 6국04-02, 6국03-04 | `w07-sentence` | 『걸리버 여행기』 소인국 이야기 (세계 문학) |
| 초5 | 8 추론하며 읽고 평가하기 | 읽기·매체 | 6국02-02, 6국02-03, 6국06-02 | `w08-infer` | 광고 속 사실과 의견 (시사) |
| 초6 | 1 성찰하며 작품 읽기 | 문학 | 6국05-01, 6국05-06, 6국05-05 | `w01-reflect` | 『어린 왕자』 길들인다는 것 (세계 문학) |
| 초6 | 2 바르게 고쳐 쓰기 | 문법·쓰기 | 6국04-04, 6국04-06, 6국03-05, 6국03-06 | `w02-revise` | 음악을 듣고 떠오른 장면 쓰기 (예술) |
| 초6 | 3 절차를 지키며 토론하기 | 듣기·말하기 | 6국01-07, 6국01-02 | `w03-debate` | 초등학생 스마트폰, 시간 제한이 필요할까? (시사) |
| 초6 | 4 비판적으로 읽기 | 읽기 | 6국02-03, 6국02-04 | `w04-critical` | 사라진 동물을 되살려도 될까? (과학) |
| 초6 | 5 관용 표현과 고유어 | 문법 | 6국04-03, 6국03-03 | `w05-idiom` | 속담 속 옛사람의 생활 (사회) |
| 초6 | 6 근거를 들어 주장하는 글 | 쓰기 | 6국03-02, 6국03-05 | `w06-argue` | 일회용 컵 보증금, 필요할까? (경제) |
| 초6 | 7 매체 자료 평가하고 만들기 | 매체 | 6국04-01, 6국06-02, 6국06-03, 6국06-04 | `w07-media` | 가짜 뉴스는 왜 빠르게 퍼질까? (시사) |
| 초6 | 8 면담으로 궁금한 점 해결하기 | 듣기·말하기 | 6국01-04, 6국01-05 | `w08-interview` | 우리 동네에 필요한 발명품 (과학) |
| 중1 | 1 시의 운율과 심상 | 문학 | 9국05-01 | `w01-poem` | 노래 가사도 시일까? (예술) |
| 중1 | 2 설명하는 글 읽기 | 읽기·쓰기 | 9국02-02, 9국02-05, 9국03-01 | `w02-explain` | 기후 위기, 학생이 할 수 있는 일 (과학) |
| 중1 | 3 품사 | 문법 | 9국04-03 | `w03-pos` | 우리말 지키기, 외래어 대신 다듬은 말 (사회) |
| 중1 | 4 소설의 구성 | 문학 | 9국05-02, 9국05-03 | `w04-novel` | 『크리스마스 캐럴』 스크루지는 왜 변했나 (세계 문학) |
| 중1 | 5 면담과 공감하는 대화 | 듣기·말하기 | 9국01-04, 9국01-05, 9국01-09, 9국01-10 | `w05-interview` | 직업인 인터뷰 질문 만들기 (사회) |
| 중1 | 6 광고와 뉴스 비판적으로 읽기 | 매체 | 9국06-05, 9국06-06, 9국02-04 | `w06-media` | 알고리즘 추천은 내 선택일까? (시사) |
| 중1 | 7 보고서 쓰기 | 쓰기 | 9국03-02, 9국03-07 | `w07-report` | 우리 반 소비 습관 조사 (경제) |
| 중1 | 8 한국 고전 문학 | 문학 | 9국05-05 | `w08-classic` | 「토끼전」 꾀와 지혜는 언제 옳을까? (한국 고전) |
| 중2 | 1 문장의 짜임과 표현 | 문법 | 9국04-04, 9국04-05 | `w01-sentence` | 짧은 문장과 긴 문장, 어느 쪽이 설득력 있을까? (사회) |
| 중2 | 2 논증 방법 | 읽기 | 9국02-05 | `w02-argument` | 동물 실험, 어디까지 허용할까? (과학) |
| 중2 | 3 소설의 시점 | 문학 | 9국05-04 | `w03-viewpoint` | 『변신』 가족은 왜 달라졌나 (세계 문학) |
| 중2 | 4 토론과 협상 | 듣기·말하기 | 9국01-08, 9국01-07 | `w04-debate` | 최저 임금, 어떻게 정해야 할까? (경제) |
| 중2 | 5 주장하는 글 쓰기 | 쓰기 | 9국03-03, 9국03-08 | `w05-argue` | 청소년 SNS 이용 연령 제한 (시사) |
| 중2 | 6 디지털 매체 재구성 | 매체 | 9국06-02, 9국06-03, 9국06-04 | `w06-digital` | AI가 만든 그림도 작품일까? (예술) |
| 중2 | 7 반어와 역설 | 문학 | 9국05-01, 9국05-08 | `w07-irony` | 『마지막 잎새』 희망은 어디서 오나 (세계 문학) |
| 중2 | 8 고전 소설과 수필 | 문학·쓰기 | 9국05-05, 9국03-05 | `w08-essay` | 허생은 좋은 경제인인가? (경제) |
| 중3 | 1 음운·문자 체계와 어휘 | 문법 | 9국04-01, 9국04-02, 9국04-06, 9국04-07, 9국04-08 | `w01-phoneme` | 표준어와 사투리, 무엇을 지켜야 할까? (사회) |
| 중3 | 2 관점 비교하며 읽기 | 읽기·듣기·말하기 | 9국02-03, 9국02-06, 9국01-01 | `w02-views` | 같은 사건, 두 신문은 왜 다르게 쓸까? (시사) |
| 중3 | 3 작품의 사회·문화적 배경 | 문학 | 9국05-05, 9국05-09 | `w03-context` | 『동물농장』 "모든 동물은 평등하다" (세계 문학) |
| 중3 | 4 연설과 설득 전략 | 듣기·말하기 | 9국01-02, 9국01-06, 9국01-03, 9국01-11 | `w04-speech` | 역사 속 연설에서 배우기 (사회) |
| 중3 | 5 논증하는 글 | 쓰기 | 9국03-04, 9국01-08 | `w05-essay` | 유전자 편집 아기, 허용해야 할까? (과학) |
| 중3 | 6 매체 윤리와 책임 | 매체·쓰기 | 9국06-01, 9국06-04, 9국03-09 | `w06-ethics` | 딥페이크, 어디까지 규제할까? (시사) |
| 중3 | 7 희곡과 시나리오 | 문학 | 9국05-02, 9국05-06 | `w07-drama` | 『햄릿』 "사느냐 죽느냐"의 고민 (세계 문학) |
| 중3 | 8 재해석과 창작 | 문학·쓰기 | 9국05-06, 9국05-07, 9국05-08, 9국03-06 | `w08-create` | 미래 도시의 하루를 소설로 쓰기 (예술·경제) |

- 단원 진도와 따로 다루는 성취기준: 읽기 태도·독서 참여([6국02-05], [6국02-06], [9국02-01], [9국02-07], [9국02-08])는 고전 서재(T197·T267)와 이달의 생각거리(T198)에서 다룬다. `[6국02-06]`은 초6 고전 서재 네 작품의 선택 심화에서 읽기 습관을 점검하고 다음 글과 읽기 계획을 스스로 정하는 활동으로 연결한다.
- 분야 배분: 학년마다 시사·경제·사회·과학·예술이 한 번 이상, 세계 문학(한국 고전 포함)이 1~2번 나온다.

## 초5 (content/korean/elementary/e5)

초5 교과서 대조(2022 개정 국정): 1학기 1 짐작하며 대화해요, 2 체험한 일을 써요, 3 매체로 발표해요, 4 대상을 설명해요, 5 의논하며 토의해요, 6 빗대어 표현해요 / 2학기 1 작품에 대한 생각을 나누어요, 2 올바른 문장으로 글을 써요, 3 추론하며 읽어요, 4 표준어와 방언을 알아봐요, 5 의견을 조정하며 문제를 해결해요, 6 작품을 감상해요, 독서·매체 단원(평가하며 이용해요 등).

### 1단원 짐작하며 듣고 말하기 (`w01-guess`) — 교과서 5-1 1단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.guess.omitted | 대화에서 생략된 내용 짐작하기 | listen-speak | 없음 |
| 2 | k.e5.guess.question | 궁금한 점을 질문하며 듣기 | listen-speak | 1 |
| 3 | k.e5.guess.context | 상황과 상대를 생각하며 말하기 | listen-speak | 2 |
| 테마 | k.e5.guess.theme | 줄임말과 신조어, 써도 될까? (사회) | listen-speak | 3 |

### 2단원 체험한 일을 쓰는 글 (`w02-experience`) — 5-1 2단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.exp.tense | 시간 표현 (과거·현재·미래) | grammar | 없음 |
| 2 | k.e5.exp.record | 겪은 일과 생각·느낌 나누어 쓰기 | writing | 1 |
| 3 | k.e5.exp.revise | 체험한 일 쓰고 고쳐 쓰기 | writing | 2 |
| 테마 | k.e5.exp.theme | 용돈은 어떻게 쓰면 좋을까? (경제) | writing | 3 |

### 3단원 매체로 발표하기 (`w03-present`) — 5-1 3단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.present.search | 목적에 맞는 자료 찾기 | media | 없음 |
| 2 | k.e5.present.organize | 핵심 정보로 발표 자료 짜기 | listen-speak | 1 |
| 3 | k.e5.present.deliver | 매체를 활용해 발표하기 | listen-speak | 2 |
| 테마 | k.e5.present.theme | 로봇이 숙제를 도와줘도 될까? (과학) | media | 3 |

### 4단원 대상을 설명하는 글 (`w04-explain`) — 5-1 4단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.explain.paragraph | 중심 문장과 문단의 짜임 | reading | 없음 |
| 2 | k.e5.explain.methods | 설명 방법 (비교·대조·열거·예시) | reading | 1 |
| 3 | k.e5.explain.summary | 글의 구조에 따라 요약하기 | reading | 2 |
| 테마 | k.e5.explain.theme | 그림 한 점을 말로 설명하기 (예술) | writing | 3 |

### 5단원 토의와 의견 조정 (`w05-discuss`) — 5-1 5단원, 5-2 5단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.discuss.steps | 토의 절차와 역할 | listen-speak | 없음 |
| 2 | k.e5.discuss.compare | 의견과 까닭 견주기 | listen-speak | 1, k.e5.guess.question |
| 3 | k.e5.discuss.adjust | 의견을 조정해 문제 해결하기 | listen-speak | 2 |
| 테마 | k.e5.discuss.theme | 학교 빈 공간을 어떻게 쓸까? (사회) | listen-speak | 3 |

### 6단원 빗대어 표현하고 작품 감상하기 (`w06-story`) — 5-1 6단원, 5-2 1·6단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.story.simile | 빗대어 표현하기 (직유·은유) | literature | 없음 |
| 2 | k.e5.story.elements | 인물·사건·배경 | literature | 1 |
| 3 | k.e5.story.share | 인상 깊은 부분과 생각 나누기 | literature | 2 |
| 테마 | k.e5.story.theme | 『이솝 우화』 다시 읽기 (세계 문학) | literature | 3 |

### 7단원 올바른 문장과 표준어·방언 (`w07-sentence`) — 5-2 2·4단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.sentence.parts | 문장 성분 | grammar | 없음 |
| 2 | k.e5.sentence.agree | 호응이 바른 문장 (높임·시간) | grammar | 1, k.e5.exp.tense |
| 3 | k.e5.sentence.dialect | 표준어와 방언 | grammar | 2 |
| 테마 | k.e5.sentence.theme | 『걸리버 여행기』 소인국 이야기 (세계 문학) | literature | 3 |

### 8단원 추론하며 읽고 평가하기 (`w08-infer`) — 5-2 3단원, 평가하며 이용해요

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e5.infer.omitted | 생략된 내용과 낱말 뜻 추론하기 | reading | k.e5.explain.paragraph |
| 2 | k.e5.infer.fact | 사실과 의견 구별, 타당성 따지기 | reading | 1 |
| 3 | k.e5.infer.media | 매체 자료 믿을 만한지 따지기 | media | 2, k.e5.present.search |
| 테마 | k.e5.infer.theme | 광고 속 사실과 의견 (시사) | media | 3 |

## 초6 (content/korean/elementary/e6)

초6 교과서 대조: 1학기 1 성찰하며 읽어요, 2 바르게 고쳐 써요, 3 절차를 지키며 토론해요, 4 비판적으로 읽어요, 5 관용 표현을 이해하고 생각을 표현해요, 6 자신의 글쓰기 과정을 살펴봐요, 매체자료를 만들어요 / 2학기 1 작가의 의도를 파악해요, 2 궁금한 점을 해결해요(면담), 3단원부터는 확인 필요.

### 1단원 성찰하며 작품 읽기 (`w01-reflect`) — 6-1 1단원, 6-2 1단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.reflect.intent | 작가의 의도 생각하며 읽기 | literature | k.e5.story.share |
| 2 | k.e6.reflect.life | 작품과 나의 삶 이어 보기 | literature | 1 |
| 3 | k.e6.reflect.genre | 경험을 알맞은 갈래로 표현하기 | literature | 2 |
| 테마 | k.e6.reflect.theme | 『어린 왕자』 길들인다는 것 (세계 문학) | literature | 3 |

### 2단원 바르게 고쳐 쓰기 (`w02-revise`) — 6-1 2·6단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.revise.agree | 문장 호응 고치기 | grammar | k.e5.sentence.agree |
| 2 | k.e6.revise.spacing | 낱말과 띄어쓰기 바로 쓰기 | grammar | 1 |
| 3 | k.e6.revise.process | 쓰기 과정 점검하며 고쳐 쓰기 | writing | 2, k.e5.exp.revise |
| 테마 | k.e6.revise.theme | 음악을 듣고 떠오른 장면 쓰기 (예술) | writing | 3 |

### 3단원 절차를 지키며 토론하기 (`w03-debate`) — 6-1 3단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.debate.motion | 논제와 찬반 입장 | listen-speak | k.e5.discuss.compare |
| 2 | k.e6.debate.evidence | 근거가 타당한지 따지며 듣기 | listen-speak | 1, k.e5.infer.fact |
| 3 | k.e6.debate.rebut | 반론과 토론 절차 | listen-speak | 2 |
| 테마 | k.e6.debate.theme | 초등학생 스마트폰, 시간 제한이 필요할까? (시사) | listen-speak | 3 |

### 4단원 비판적으로 읽기 (`w04-critical`) — 6-1 4단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.critical.valid | 내용이 타당한지 평가하기 | reading | k.e5.infer.fact |
| 2 | k.e6.critical.expression | 표현이 알맞은지 평가하기 | reading | 1 |
| 3 | k.e6.critical.views | 여러 관점의 글로 문제 해결하기 | reading | 2 |
| 테마 | k.e6.critical.theme | 사라진 동물을 되살려도 될까? (과학) | reading | 3 |

### 5단원 관용 표현과 고유어 (`w05-idiom`) — 6-1 5단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.idiom.meaning | 관용 표현의 뜻과 쓰임 | grammar | 없음 |
| 2 | k.e6.idiom.proverb | 속담으로 생각 표현하기 | grammar | 1 |
| 3 | k.e6.idiom.native | 고유어의 쓰임과 가치 | grammar | 2 |
| 테마 | k.e6.idiom.theme | 속담 속 옛사람의 생활 (사회) | writing | 3 |

### 6단원 근거를 들어 주장하는 글 (`w06-argue`) — 6-1 6단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.argue.claim | 주장과 알맞은 근거 | writing | k.e6.debate.evidence |
| 2 | k.e6.argue.source | 자료를 활용하고 출처 밝히기 | writing | 1, k.e5.present.search |
| 3 | k.e6.argue.structure | 서론·본론·결론으로 쓰기 | writing | 2 |
| 테마 | k.e6.argue.theme | 일회용 컵 보증금, 필요할까? (경제) | writing | 3 |

### 7단원 매체 자료 평가하고 만들기 (`w07-media`) — 매체자료를 만들어요

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.media.modes | 말과 글, 매체의 표현 효과 | media | 없음 |
| 2 | k.e6.media.news | 뉴스가 믿을 만한지 따지기 | media | 1, k.e5.infer.media |
| 3 | k.e6.media.create | 매체 자료 만들고 이용 습관 돌아보기 | media | 2 |
| 테마 | k.e6.media.theme | 가짜 뉴스는 왜 빠르게 퍼질까? (시사) | media | 3 |

### 8단원 면담으로 궁금한 점 해결하기 (`w08-interview`) — 6-2 2단원

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.e6.interview.steps | 면담 절차 | listen-speak | k.e5.guess.question |
| 2 | k.e6.interview.questions | 목적에 맞는 질문 만들기 | listen-speak | 1 |
| 3 | k.e6.interview.report | 면담 결과 정리해 발표하기 | listen-speak | 2, k.e5.present.deliver |
| 테마 | k.e6.interview.theme | 우리 동네에 필요한 발명품 (과학) | writing | 3 |

## 중1 (content/korean/middle/m1)

### 1단원 시의 운율과 심상 (`w01-poem`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.poem.rhythm | 운율 | literature | 없음 |
| 2 | k.m1.poem.image | 심상 | literature | 1 |
| 3 | k.m1.poem.symbol | 비유와 상징 | literature | 2, k.e5.story.simile |
| 테마 | k.m1.poem.theme | 노래 가사도 시일까? (예술) | literature | 3 |

### 2단원 설명하는 글 읽기 (`w02-explain`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.explain.methods | 설명 방법 (정의·예시·비교·분류·분석) | reading | k.e5.explain.methods |
| 2 | k.m1.explain.purpose | 읽기 목적에 맞게 읽기 | reading | 1 |
| 3 | k.m1.explain.summary | 구조를 고려해 요약하기 | reading | 2, k.e5.explain.summary |
| 테마 | k.m1.explain.theme | 기후 위기, 학생이 할 수 있는 일 (과학) | reading | 3 |

### 3단원 품사 (`w03-pos`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.pos.substantive | 체언과 관계언 | grammar | k.e5.sentence.parts |
| 2 | k.m1.pos.predicate | 용언 | grammar | 1 |
| 3 | k.m1.pos.modifier | 수식언과 독립언 | grammar | 2 |
| 테마 | k.m1.pos.theme | 우리말 지키기, 외래어 대신 다듬은 말 (사회) | grammar | 3 |

### 4단원 소설의 구성 (`w04-novel`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.novel.plot | 소설의 구성 단계 (발단~결말) | literature | k.e5.story.elements |
| 2 | k.m1.novel.conflict | 갈등의 종류와 해결 | literature | 1 |
| 3 | k.m1.novel.character | 인물 제시 방법과 인물의 성장 | literature | 2 |
| 테마 | k.m1.novel.theme | 『크리스마스 캐럴』 스크루지는 왜 변했나 (세계 문학) | literature | 3 |

### 5단원 면담과 공감하는 대화 (`w05-interview`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.interview.empathy | 공감하며 듣고 대화하기 | listen-speak | 없음 |
| 2 | k.m1.interview.plan | 면담 질문 점검하고 면담하기 | listen-speak | 1, k.e6.interview.questions |
| 3 | k.m1.interview.respect | 갈등 조정과 존중하는 말하기 | listen-speak | 1 |
| 테마 | k.m1.interview.theme | 직업인 인터뷰 질문 만들기 (사회) | listen-speak | 3 |

### 6단원 광고와 뉴스 비판적으로 읽기 (`w06-media`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.media.ad | 광고·홍보물의 재현 방식 | media | k.e6.media.modes |
| 2 | k.m1.media.fair | 매체 자료의 공정성 평가하기 | media | 1, k.e6.media.news |
| 3 | k.m1.media.multi | 복합양식 자료의 신뢰성과 표현 평가하기 | media | 2 |
| 테마 | k.m1.media.theme | 알고리즘 추천은 내 선택일까? (시사) | media | 3 |

### 7단원 보고서 쓰기 (`w07-report`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.report.plan | 조사 계획 세우기 | writing | 없음 |
| 2 | k.m1.report.data | 여러 자료 정리해 내용 만들기 | writing | 1, k.e6.argue.source |
| 3 | k.m1.report.write | 보고서 짜임에 맞게 쓰기 | writing | 2 |
| 테마 | k.m1.report.theme | 우리 반 소비 습관 조사 (경제) | writing | 3 |

### 8단원 한국 고전 문학 (`w08-classic`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m1.classic.feature | 고전 소설의 특징 | literature | k.m1.novel.plot |
| 2 | k.m1.classic.satire | 풍자와 해학 | literature | 1 |
| 3 | k.m1.classic.era | 작품에 담긴 시대 상황 | literature | 2 |
| 테마 | k.m1.classic.theme | 「토끼전」 꾀와 지혜는 언제 옳을까? (한국 고전) | literature | 3 |

## 중2 (content/korean/middle/m2)

### 1단원 문장의 짜임과 표현 (`w01-sentence`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.sentence.simple | 홑문장과 겹문장 | grammar | k.m1.pos.predicate |
| 2 | k.m2.sentence.complex | 이어진문장과 안은문장 | grammar | 1 |
| 3 | k.m2.sentence.voice | 피동 표현과 인용 표현 | grammar | 2 |
| 테마 | k.m2.sentence.theme | 짧은 문장과 긴 문장, 어느 쪽이 설득력 있을까? (사회) | writing | 3 |

### 2단원 논증 방법 (`w02-argument`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.argument.method | 귀납·연역·유추 | reading | k.e6.critical.valid |
| 2 | k.m2.argument.valid | 근거의 타당성 평가하기 | reading | 1 |
| 3 | k.m2.argument.fallacy | 논리적 오류 찾기 | reading | 2 |
| 테마 | k.m2.argument.theme | 동물 실험, 어디까지 허용할까? (과학) | reading | 3 |

### 3단원 소설의 시점 (`w03-viewpoint`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.viewpoint.kind | 1인칭·3인칭 시점 | literature | k.m1.novel.character |
| 2 | k.m2.viewpoint.narrator | 서술자와 보는 이의 효과 | literature | 1 |
| 3 | k.m2.viewpoint.rewrite | 시점 바꿔 다시 쓰기 | literature | 2 |
| 테마 | k.m2.viewpoint.theme | 『변신』 가족은 왜 달라졌나 (세계 문학) | literature | 3 |

### 4단원 토론과 협상 (`w04-debate`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.debate.issue | 쟁점과 논증 세우기 | listen-speak | k.e6.debate.rebut |
| 2 | k.m2.debate.cross | 반대 신문과 반박 | listen-speak | 1, k.m2.argument.valid |
| 3 | k.m2.debate.negotiate | 협상과 대안 마련 | listen-speak | 2 |
| 테마 | k.m2.debate.theme | 최저 임금, 어떻게 정해야 할까? (경제) | listen-speak | 3 |

### 5단원 주장하는 글 쓰기 (`w05-argue`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.argue.thesis | 논지 세우기 | writing | k.e6.argue.structure |
| 2 | k.m2.argue.counter | 반론 예상하고 답하기 | writing | 1, k.m2.debate.cross |
| 3 | k.m2.argue.data | 통계·전문가 자료 쓰고 고쳐 쓰기 | writing | 2 |
| 테마 | k.m2.argue.theme | 청소년 SNS 이용 연령 제한 (시사) | writing | 3 |

### 6단원 디지털 매체 재구성 (`w06-digital`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.digital.interact | 상호 작용하는 매체의 특성 | media | k.m1.media.multi |
| 2 | k.m2.digital.video | 영상 언어로 다시 만들기 | media | 1 |
| 3 | k.m2.digital.rights | 저작권과 매체 소통의 책임 | media | 2 |
| 테마 | k.m2.digital.theme | AI가 만든 그림도 작품일까? (예술) | media | 3 |

### 7단원 반어와 역설 (`w07-irony`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.irony.irony | 반어 | literature | k.m1.poem.symbol |
| 2 | k.m2.irony.paradox | 역설 | literature | 1 |
| 3 | k.m2.irony.interpret | 근거를 들어 해석하고 다른 해석과 견주기 | literature | 2 |
| 테마 | k.m2.irony.theme | 『마지막 잎새』 희망은 어디서 오나 (세계 문학) | literature | 3 |

### 8단원 고전 소설과 수필 (`w08-essay`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m2.essay.classic | 고전 소설의 시대 비판 (「허생전」) | literature | k.m1.classic.era |
| 2 | k.m2.essay.feature | 수필의 특징 | literature | 없음 |
| 3 | k.m2.essay.reflect | 경험과 성찰을 담아 쓰기 | writing | 2 |
| 테마 | k.m2.essay.theme | 허생은 좋은 경제인인가? (경제) | writing | 1, 3 |

## 중3 (content/korean/middle/m3)

### 1단원 음운·문자 체계와 어휘 (`w01-phoneme`)

음운 변동은 필수 범위가 아니다. [9국04-06] 해설대로 음운 변동 지식이 필요한 맞춤법 조항은 다루지 않고, 심화(더 생각해 보기·영재)에서만 맛보기로 둔다.

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.phoneme.system | 음운 체계와 한글(훈민정음)의 창제 원리 | grammar | 없음 |
| 2 | k.m3.phoneme.spelling | 단어의 짜임·새말과 한글 맞춤법 원리 | grammar | 1, k.e6.revise.spacing |
| 3 | k.m3.phoneme.vocab | 어휘 체계와 어휘의 양상 | grammar | 2, k.e6.idiom.native |
| 테마 | k.m3.phoneme.theme | 표준어와 사투리, 무엇을 지켜야 할까? (사회) | grammar | 3 |

### 2단원 관점 비교하며 읽기 (`w02-views`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.views.infer | 드러나지 않은 관점과 의도 추론하기 | reading | k.m2.argument.valid |
| 2 | k.m3.views.compare | 같은 화제 다른 관점 견주기 | reading | 1 |
| 3 | k.m3.views.synthesize | 여러 글을 주제 통합적으로 읽기 | reading | 2 |
| 테마 | k.m3.views.theme | 같은 사건, 두 신문은 왜 다르게 쓸까? (시사) | reading | 3 |

### 3단원 작품의 사회·문화적 배경 (`w03-context`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.context.era | 작품과 사회·문화적 상황 | literature | k.m2.essay.classic |
| 2 | k.m3.context.allegory | 우의와 풍자 | literature | 1, k.m1.classic.satire |
| 3 | k.m3.context.community | 문학으로 타자 이해하고 공동체 문제 생각하기 | literature | 2 |
| 테마 | k.m3.context.theme | 『동물농장』 "모든 동물은 평등하다" (세계 문학) | literature | 3 |

### 4단원 연설과 설득 전략 (`w04-speech`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.speech.strategy | 이성·감성·인성 설득 전략 | listen-speak | k.m2.debate.issue |
| 2 | k.m3.speech.audience | 청중과 담화 공동체 고려하기 | listen-speak | 1 |
| 3 | k.m3.speech.deliver | 자료를 재구성해 발표하고 점검하기 | listen-speak | 2, k.e6.interview.report |
| 테마 | k.m3.speech.theme | 역사 속 연설에서 배우기 (사회) | listen-speak | 3 |

### 5단원 논증하는 글 (`w05-essay`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.essay.issue | 의견이 갈리는 사안의 맥락 파악 | writing | k.m2.argue.counter |
| 2 | k.m3.essay.structure | 반론 수용과 재반박, 논증 구조 | writing | 1 |
| 3 | k.m3.essay.critique | 비평문 쓰기 | writing | 2, k.m2.irony.interpret |
| 테마 | k.m3.essay.theme | 유전자 편집 아기, 허용해야 할까? (과학) | writing | 3 |

### 6단원 매체 윤리와 책임 (`w06-ethics`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.ethics.platform | 대중매체와 개인 인터넷 방송 | media | k.m2.digital.interact |
| 2 | k.m3.ethics.rights | 표현의 자유와 책임, 개인 정보 | media | 1, k.m2.digital.rights |
| 3 | k.m3.ethics.producer | 정보 생산자의 윤리 | writing | 2 |
| 테마 | k.m3.ethics.theme | 딥페이크, 어디까지 규제할까? (시사) | media | 3 |

### 7단원 희곡과 시나리오 (`w07-drama`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.drama.form | 희곡의 짜임 | literature | k.m1.novel.conflict |
| 2 | k.m3.drama.lines | 대사·지문·해설 | literature | 1 |
| 3 | k.m3.drama.scene | 장면 구성과 시나리오 | literature | 2 |
| 테마 | k.m3.drama.theme | 『햄릿』 "사느냐 죽느냐"의 고민 (세계 문학) | literature | 3 |

### 8단원 재해석과 창작 (`w08-create`)

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | k.m3.create.parody | 패러디와 작품 사이의 관계 | literature | k.m3.context.allegory |
| 2 | k.m3.create.rewrite | 관점 바꿔 다시 쓰기 | literature | 1, k.m2.viewpoint.rewrite |
| 3 | k.m3.create.compose | 개성 있게 창작하고 나누기 | writing | 2 |
| 테마 | k.m3.create.theme | 미래 도시의 하루를 소설로 쓰기 (예술·경제) | writing | 3 |

## 작업 번호

T157~T164 초5 1~8단원, T165~T172 초6, T173~T180 중1, T181~T188 중2, T189~T196 중3. 단원마다 개념 노드 3개 + 생각 테마 1개 + 영재·올림피아드 + 단원 평가 3회분을 한 PR로 올린다.
