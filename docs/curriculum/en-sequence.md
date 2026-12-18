# 영어 학습 순서 초5~중3 (v0.1, T201)

2022 개정 영어과 교육과정 성취기준(5~6학년군, 중학교 1~3학년군)을 바탕으로 40개 단원과 노드 160개를 정한다.
설계 근거는 Claude Doc "DOI STUDY CAFE 영어 학습 구성 계획 (초5~중3)", 형식은 `docs/content-schema.md` 의 "영어 노드 (T200)".

- 학년마다 8단원, 단원마다 **개념 노드 3개 + 월드 테마 노드 1개**(`kind: "theme"`, 단원 끝).
- 개념 노드 3개의 역할은 고정한다. ① 단어와 소리(`vocab`) ② 문장 패턴(`form`) ③ 실제 상황 적용(`listening`·`reading` 또는 `speaking`·`writing`). 학년마다 이해(듣기·읽기) 4단원, 표현(말하기·쓰기) 4단원이다.
- 노드 ID는 `en.<학년>.<주제>.<이름>`, 월드 테마는 `en.<학년>.<주제>.theme`. 폴더는 `content/english/<elementary|middle>/<학년>/<wNN-주제>/`.
- 선수 노드: 단원 안에서는 ①→②→③→테마 차례. 표의 "선수 노드" 칸에는 앞 노드 번호와, 앞 단원에서 꼭 필요한 노드(문법이 이어지는 경우)를 적는다. 월드 테마는 ③을 선수로 둔다.
- 월드 테마 영역은 `writing`(6칸 중 마지막이 내 생각 쓰기), 지문 읽기 칸은 같은 노드 안에서 다룬다.

## 계획 문서에서 바뀐 점

- 40개 단원 제목·의사소통 기능·문장 패턴·적용 노드·월드 테마는 계획 문서 그대로다. 이 문서에서는 성취기준 코드, 노드 이름, 선수 관계, 폴더만 새로 정했다.
- 일부 단원은 노드 이름에 성취기준의 초점을 드러냈다. 예: 초5 6단원 ③ "대문자·문장부호"([6영02-03]), 중1 2단원 ① "연음·축약 듣기"([9영01-01]), 중3 6단원 ① "억양"([9영02-01]).
- 초5~6·중학교 영어는 검정 교과서라 출판사마다 단원 차례가 다르다. 아이가 쓰는 교과서를 알게 되면 단원 순서만 바꾸고, 노드 ID는 그대로 둔다.

## 성취기준 확인 범위 (확인 필요 표시)

- 초5~6 성취기준 20개([6영01-01]~[6영01-10], [6영02-01]~[6영02-10])는 성취기준 요약 자료(lessonflow)로 확인했다.
- 중1~3 성취기준 21개([9영01-01]~[9영01-10], [9영02-01]~[9영02-11])는 2022 개정 중학교 영어 성취수준 자료와 성취기준 예시 자료 두 곳의 코드·내용이 일치함을 확인했다.
- 두 학년군 모두 교육과정 고시 원문(교육부 고시 제2022-33호 [별책 14])과 한 번 더 대조하는 것이 좋다(**확인 필요**).
- **학년군별 학습 어휘 수: 확인 필요.** 자료 한 곳은 초3~4·초5~6 각 300단어 이내, 중학교 1,500단어 이내라고 적었지만 다른 자료와 숫자가 다르다. 고시 원문의 기본 어휘 목록(별표)으로 확인하기 전까지는 단원 단어를 "단원당 10~15개, 초등은 기본 어휘 목록 안에서" 원칙으로만 고른다.
- **권장 언어 형식: 확인 필요.** 문장 패턴 열의 문법 항목은 일반적인 교과서 진도 기준 초안이다. 고시 원문의 권장 언어 형식 표와 대조해, 학년군 밖의 형식이면 단원을 만들 때 "더 해 보기" 단계로 옮긴다.

## 전체 흐름

| 학년 | 단원 | 기능 | 적용 | 성취기준 | 폴더 | 월드 테마 (분야) |
| --- | --- | --- | --- | --- | --- | --- |
| 초5 | 1 Hello, I'm ___ | 자기소개·인사 | 말하기 | 6영02-01, 6영02-04, 6영01-10 | `w01-hello` | 세계의 인사법 (세계 문화) |
| 초5 | 2 My Day | 하루 일과·시각 | 듣기 | 6영01-01, 6영01-04, 6영02-07 | `w02-day` | 학교 시작 시간, 늦춰야 할까? (사회) |
| 초5 | 3 Where Is It? | 위치·길 찾기 | 듣기 | 6영01-06, 6영02-05 | `w03-where` | 어린이 보호 구역은 왜 필요할까? (시사) |
| 초5 | 4 Can You Swim? | 능력·허락 | 말하기 | 6영02-02, 6영02-07, 6영02-10 | `w04-can` | 로봇은 무엇을 할 수 있을까? (과학) |
| 초5 | 5 How Much Is It? | 물건 사기 | 읽기 | 6영01-03, 6영01-04, 6영01-07 | `w05-price` | 용돈으로 무엇을 살까? (경제) |
| 초5 | 6 What Did You Do? | 지난 일 | 쓰기 | 6영02-03, 6영02-08, 6영01-09 | `w06-past` | 『이솝 우화』 개미와 베짱이 (세계 문학) |
| 초5 | 7 Seasons and Weather | 날씨·좋아하는 것 | 읽기 | 6영01-02, 6영01-05, 6영02-06 | `w07-weather` | 그림 속 계절 찾기 (예술) |
| 초5 | 8 My Plan | 계획 | 쓰기 | 6영02-06, 6영02-08, 6영02-09 | `w08-plan` | 일회용품 줄이기, 내가 할 수 있는 일 (시사) |
| 초6 | 1 What's Wrong? | 건강·조언 | 듣기 | 6영01-01, 6영01-04, 6영02-07 | `w01-wrong` | 하루 게임 시간, 얼마가 적당할까? (시사) |
| 초6 | 2 Bigger and Faster | 비교 | 읽기 | 6영01-03, 6영01-05, 6영01-07 | `w02-compare` | 세상에서 가장 큰 동물들 (과학) |
| 초6 | 3 What Do You Want to Be? | 장래 희망 | 말하기 | 6영02-01, 6영02-04, 6영02-06 | `w03-dream` | 미래에 사라질 직업, 새로 생길 직업 (경제) |
| 초6 | 4 How Often? | 빈도·습관 | 쓰기 | 6영02-03, 6영02-08 | `w04-often` | 아침밥, 꼭 먹어야 할까? (사회) |
| 초6 | 5 Let's Go Together | 제안·약속 | 듣기 | 6영01-06, 6영01-10, 6영02-10 | `w05-together` | 세계의 명절과 축제 (세계 문화) |
| 초6 | 6 Tell Me About It | 사람·물건 묘사 | 쓰기 | 6영02-02, 6영02-04, 6영02-08 | `w06-describe` | 박물관 그림 한 점 소개하기 (예술) |
| 초6 | 7 Once Upon a Time | 이야기 순서 | 읽기 | 6영01-02, 6영01-06, 6영01-09 | `w07-story` | 『걸리버 여행기』 소인국에 간다면 (세계 문학) |
| 초6 | 8 Why Is That? | 이유·의견 | 말하기 | 6영02-06, 6영02-09, 6영01-08 | `w08-why` | 교실에서 반려동물을 키워도 될까? (사회) |
| 중1 | 1 New School, New Me | 자기소개 | 말하기 | 9영02-03, 9영02-11, 9영01-09 | `w01-school` | 세계의 학교 생활 (세계 문화) |
| 중1 | 2 What Are You Doing? | 지금 하는 일 | 듣기 | 9영01-01, 9영01-02 | `w02-doing` | 스마트폰 없는 하루 (시사) |
| 중1 | 3 Past Adventures | 경험 이야기 | 쓰기 | 9영02-04, 9영02-08 | `w03-past` | 『로빈 후드』 부자에게서 빼앗아도 될까? (세계 문학) |
| 중1 | 4 Rules and Manners | 규칙·의무 | 읽기 | 9영01-02, 9영01-03 | `w04-rules` | 교복, 꼭 입어야 할까? (사회) |
| 중1 | 5 Future Dreams | 계획·예측 | 말하기 | 9영02-04, 9영02-01 | `w05-future` | 화성에서 살 수 있을까? (과학) |
| 중1 | 6 Shopping Smart | 물건 비교 | 읽기 | 9영01-02, 9영01-04, 9영01-08 | `w06-shop` | 싸게 산 물건, 정말 이득일까? (경제) |
| 중1 | 7 Art Around Us | 감상 표현 | 쓰기 | 9영02-02, 9영02-06 | `w07-art` | 거리의 그래피티는 예술일까? (예술) |
| 중1 | 8 Media and Me | 정보 찾기·이메일 | 듣기 | 9영01-08, 9영02-08, 9영02-09 | `w08-media` | 광고 속 과장 표현 찾기 (시사) |
| 중2 | 1 Have You Ever...? | 경험 묻기 | 말하기 | 9영02-04, 9영02-01, 9영02-11 | `w01-ever` | 여행지 쓰레기, 관광객의 책임은? (사회) |
| 중2 | 2 Inventions | 과정 설명 | 읽기 | 9영01-03, 9영01-04 | `w02-invent` | 일상을 바꾼 발명품 (과학) |
| 중2 | 3 Who Is She? | 인물 소개 | 쓰기 | 9영02-03, 9영02-07 | `w03-person` | 세계의 인물 한 명 소개하기 (세계 문화) |
| 중2 | 4 What If...? | 조건·이유 | 듣기 | 9영01-04, 9영01-06, 9영01-01 | `w04-ifwhen` | 청소년 수면 시간과 등교 시간 (시사) |
| 중2 | 5 Health Choices | 조언하는 글 | 쓰기 | 9영02-05, 9영02-06 | `w05-health` | 설탕세, 필요할까? (경제) |
| 중2 | 6 Stories We Love | 이야기 읽기 | 읽기 | 9영01-05, 9영01-07, 9영01-10 | `w06-story` | 『크리스마스 캐럴』 스크루지는 왜 변했나 (세계 문학) |
| 중2 | 7 Music and Movies | 선호·추천 | 말하기 | 9영02-06, 9영02-10 | `w07-music` | AI가 만든 노래도 음악일까? (예술) |
| 중2 | 8 Digital Life | 정보 판단 | 듣기 | 9영01-06, 9영01-09, 9영02-09 | `w08-digital` | 온라인 정보, 무엇을 믿을까? (시사) |
| 중3 | 1 Express Yourself | 감정·의견 강조 | 말하기 | 9영02-02, 9영02-06, 9영02-10 | `w01-express` | 투표 나이, 몇 살이 알맞을까? (시사) |
| 중3 | 2 Science Today | 설명문 읽기 | 읽기 | 9영01-03, 9영01-07 | `w02-science` | 유전자 편집 작물, 먹어도 될까? (과학) |
| 중3 | 3 Wishes and Regrets | 바람·가정 | 쓰기 | 9영02-04, 9영02-08 | `w03-wish` | 세계 시민으로 할 수 있는 일 (사회) |
| 중3 | 4 Around the World | 문화 비교 | 듣기 | 9영01-02, 9영01-09, 9영01-10 | `w04-world` | 문화재는 어디에 있어야 할까? (세계 문화) |
| 중3 | 5 Smart Money | 경제 기사 읽기 | 읽기 | 9영01-04, 9영01-06, 9영01-08 | `w05-money` | 현금 없는 사회, 괜찮을까? (경제) |
| 중3 | 6 Stage and Screen | 대본 읽고 연기 | 말하기 | 9영01-05, 9영02-01, 9영02-11 | `w06-stage` | 『햄릿』 망설임은 약점일까? (세계 문학) |
| 중3 | 7 Persuade Me | 주장하는 글 | 쓰기 | 9영02-05, 9영02-06, 9영02-07 | `w07-persuade` | 동물원은 필요할까? (사회) |
| 중3 | 8 Design the Future | 발표 듣고 정리 | 듣기 | 9영01-03, 9영02-07, 9영02-09 | `w08-future` | 미래 도시를 디자인한다면 (예술) |

- 분야 배분: 학년마다 시사·경제·사회·과학·예술이 한 번 이상, 세계 문화·세계 문학이 한 번씩 나온다.
- 매체·태도 성취기준([6영01-08], [6영01-10], [9영01-08]~[9영01-10], [9영02-09]~[9영02-11])은 단원 노드와 함께 영어 서재(T244)·이달의 영어 뉴스(T245)·가상 펜팔(T251)에서 되풀이한다.

## 초5 (content/english/elementary/e5)

### 1단원 Hello, I'm ___ (`w01-hello`) — 자기소개·인사, 적용 말하기

- 문장 패턴: I'm from ___. This is my ___.
- 성취기준: [6영02-01], [6영02-04], [6영01-10]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.hello.words | 인사·나라 단어와 강세 | vocab | 없음 |
| 2 | en.e5.hello.be | I'm / This is ___ (be동사로 소개하기) | form | 1 |
| 3 | en.e5.hello.intro | 나와 가족 소개하기 | speaking | 2 |
| 테마 | en.e5.hello.theme | 세계의 인사법 (세계 문화) | writing | 3 |

### 2단원 My Day (`w02-day`) — 하루 일과·시각, 적용 듣기

- 문장 패턴: What time do you ___? I ___ at 7.
- 성취기준: [6영01-01], [6영01-04], [6영02-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.day.time | 시각과 일과 동사 | vocab | 없음 |
| 2 | en.e5.day.present | What time do you ___? (일반동사 현재) | form | 1, en.e5.hello.be |
| 3 | en.e5.day.listen | 하루 일과 듣고 시각 찾기 | listening | 2 |
| 테마 | en.e5.day.theme | 학교 시작 시간, 늦춰야 할까? (사회) | writing | 3 |

### 3단원 Where Is It? (`w03-where`) — 위치·길 찾기, 적용 듣기

- 문장 패턴: Where is ___? Turn left. 위치 전치사
- 성취기준: [6영01-06], [6영02-05]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.where.places | 장소 단어와 위치 전치사 | vocab | 없음 |
| 2 | en.e5.where.prep | Where is ___? It's next to ___. | form | 1 |
| 3 | en.e5.where.route | 길 안내 듣고 순서대로 따라가기 | listening | 2 |
| 테마 | en.e5.where.theme | 어린이 보호 구역은 왜 필요할까? (시사) | writing | 3 |

### 4단원 Can You Swim? (`w04-can`) — 능력·허락, 적용 말하기

- 문장 패턴: I can / can't ___. Can I ___?
- 성취기준: [6영02-02], [6영02-07], [6영02-10]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.can.actions | 동작 단어와 can/can't 소리 | vocab | 없음 |
| 2 | en.e5.can.can | can / can't, Can I ___? | form | 1 |
| 3 | en.e5.can.ask | 그림 보고 할 수 있는 일 묻고 답하기 | speaking | 2 |
| 테마 | en.e5.can.theme | 로봇은 무엇을 할 수 있을까? (과학) | writing | 3 |

### 5단원 How Much Is It? (`w05-price`) — 물건 사기, 적용 읽기

- 문장 패턴: How much is it? 큰 수 읽기
- 성취기준: [6영01-03], [6영01-04], [6영01-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.price.numbers | 큰 수와 물건 단어 | vocab | 없음 |
| 2 | en.e5.price.howmuch | How much is / are ___? | form | 1 |
| 3 | en.e5.price.read | 가게 안내문 읽고 정보 찾기 | reading | 2 |
| 테마 | en.e5.price.theme | 용돈으로 무엇을 살까? (경제) | writing | 3 |

### 6단원 What Did You Do? (`w06-past`) — 지난 일, 적용 쓰기

- 문장 패턴: I visited ___. Did you ___? 과거형 기초
- 성취기준: [6영02-03], [6영02-08], [6영01-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.past.verbs | 과거형 동사의 소리와 철자 (-ed) | vocab | 없음 |
| 2 | en.e5.past.did | What did you do? / Did you ___? (과거형 기초) | form | 1, en.e5.day.present |
| 3 | en.e5.past.diary | 예시 글 보고 지난 일 쓰기 (대문자·문장부호) | writing | 2 |
| 테마 | en.e5.past.theme | 『이솝 우화』 개미와 베짱이 (세계 문학) | writing | 3 |

### 7단원 Seasons and Weather (`w07-weather`) — 날씨·좋아하는 것, 적용 읽기

- 문장 패턴: What's the weather like? I like ___ because ___.
- 성취기준: [6영01-02], [6영01-05], [6영02-06]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.weather.words | 날씨·계절 단어 | vocab | 없음 |
| 2 | en.e5.weather.like | What's the weather like? I like ___ because ___. | form | 1 |
| 3 | en.e5.weather.read | 계절 글 소리 내어 읽고 중심 내용 찾기 | reading | 2 |
| 테마 | en.e5.weather.theme | 그림 속 계절 찾기 (예술) | writing | 3 |

### 8단원 My Plan (`w08-plan`) — 계획, 적용 쓰기

- 문장 패턴: I'm going to ___. I will ___.
- 성취기준: [6영02-06], [6영02-08], [6영02-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e5.plan.words | 주말·방학 활동 단어 | vocab | 없음 |
| 2 | en.e5.plan.going | I'm going to ___. / I will ___. | form | 1 |
| 3 | en.e5.plan.write | 내 계획 쓰기 | writing | 2, en.e5.past.diary |
| 테마 | en.e5.plan.theme | 일회용품 줄이기, 내가 할 수 있는 일 (시사) | writing | 3 |

## 초6 (content/english/elementary/e6)

### 1단원 What's Wrong? (`w01-wrong`) — 건강·조언, 적용 듣기

- 문장 패턴: What's wrong? You should ___.
- 성취기준: [6영01-01], [6영01-04], [6영02-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.wrong.health | 몸·아픈 곳 단어 | vocab | 없음 |
| 2 | en.e6.wrong.should | What's wrong? You should ___. | form | 1, en.e5.can.can |
| 3 | en.e6.wrong.listen | 대화 듣고 증상과 조언 찾기 | listening | 2 |
| 테마 | en.e6.wrong.theme | 하루 게임 시간, 얼마가 적당할까? (시사) | writing | 3 |

### 2단원 Bigger and Faster (`w02-compare`) — 비교, 적용 읽기

- 문장 패턴: A is taller than B. 비교급 -er, more
- 성취기준: [6영01-03], [6영01-05], [6영01-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.compare.adj | 크기·빠르기 형용사와 -er 소리 | vocab | 없음 |
| 2 | en.e6.compare.er | A is ___er than B. (비교급) | form | 1 |
| 3 | en.e6.compare.read | 동물 비교 글 읽고 세부 정보 찾기 | reading | 2 |
| 테마 | en.e6.compare.theme | 세상에서 가장 큰 동물들 (과학) | writing | 3 |

### 3단원 What Do You Want to Be? (`w03-dream`) — 장래 희망, 적용 말하기

- 문장 패턴: I want to be a ___.
- 성취기준: [6영02-01], [6영02-04], [6영02-06]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.dream.jobs | 직업 단어와 강세 | vocab | 없음 |
| 2 | en.e6.dream.want | I want to be a ___. / What do you want to be? | form | 1 |
| 3 | en.e6.dream.talk | 내 꿈과 까닭 말하기 | speaking | 2 |
| 테마 | en.e6.dream.theme | 미래에 사라질 직업, 새로 생길 직업 (경제) | writing | 3 |

### 4단원 How Often? (`w04-often`) — 빈도·습관, 적용 쓰기

- 문장 패턴: How often do you ___? always, usually
- 성취기준: [6영02-03], [6영02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.often.habits | 생활 습관 단어와 빈도 부사 | vocab | 없음 |
| 2 | en.e6.often.often | How often do you ___? (빈도 부사의 자리) | form | 1, en.e5.day.present |
| 3 | en.e6.often.write | 내 생활 습관 쓰기 | writing | 2 |
| 테마 | en.e6.often.theme | 아침밥, 꼭 먹어야 할까? (사회) | writing | 3 |

### 5단원 Let's Go Together (`w05-together`) — 제안·약속, 적용 듣기

- 문장 패턴: Let's ___. How about ___?
- 성취기준: [6영01-06], [6영01-10], [6영02-10]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.together.events | 행사·약속 단어 (요일·날짜) | vocab | 없음 |
| 2 | en.e6.together.lets | Let's ___. / How about ___? / Sounds good. | form | 1 |
| 3 | en.e6.together.listen | 약속 대화 듣고 순서·시간 정리하기 | listening | 2 |
| 테마 | en.e6.together.theme | 세계의 명절과 축제 (세계 문화) | writing | 3 |

### 6단원 Tell Me About It (`w06-describe`) — 사람·물건 묘사, 적용 쓰기

- 문장 패턴: She has ___. It looks ___. 형용사
- 성취기준: [6영02-02], [6영02-04], [6영02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.describe.looks | 생김새·색·모양 형용사 | vocab | 없음 |
| 2 | en.e6.describe.has | She has ___. / It looks ___. | form | 1 |
| 3 | en.e6.describe.write | 그림 보고 사람·물건 묘사하는 글 쓰기 | writing | 2, en.e6.often.write |
| 테마 | en.e6.describe.theme | 박물관 그림 한 점 소개하기 (예술) | writing | 3 |

### 7단원 Once Upon a Time (`w07-story`) — 이야기 순서, 적용 읽기

- 문장 패턴: First, Then, Finally 과거형 이야기
- 성취기준: [6영01-02], [6영01-06], [6영01-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.story.irregular | 이야기 단어와 불규칙 과거형 | vocab | en.e5.past.verbs |
| 2 | en.e6.story.first | First, Then, Finally (순서 연결어) | form | 1 |
| 3 | en.e6.story.read | 짧은 이야기 소리 내어 읽고 순서 맞추기 | reading | 2 |
| 테마 | en.e6.story.theme | 『걸리버 여행기』 소인국에 간다면 (세계 문학) | writing | 3 |

### 8단원 Why Is That? (`w08-why`) — 이유·의견, 적용 말하기

- 문장 패턴: Why do you ___? Because ___. I think ___.
- 성취기준: [6영02-06], [6영02-09], [6영01-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.e6.why.opinion | 의견·감정 단어 | vocab | 없음 |
| 2 | en.e6.why.because | Why do you ___? Because ___. I think ___. | form | 1, en.e5.weather.like |
| 3 | en.e6.why.talk | 의견과 까닭 말하기 | speaking | 2, en.e6.dream.talk |
| 테마 | en.e6.why.theme | 교실에서 반려동물을 키워도 될까? (사회) | writing | 3 |

## 중1 (content/english/middle/m1)

### 1단원 New School, New Me (`w01-school`) — 자기소개, 적용 말하기

- 문장 패턴: be동사·일반동사 현재, 3인칭 단수 -s
- 성취기준: [9영02-03], [9영02-11], [9영01-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.school.words | 학교·성격 단어 | vocab | 없음 |
| 2 | en.m1.school.third | 3인칭 단수 -s와 be동사 (현재) | form | 1, en.e6.often.often |
| 3 | en.m1.school.intro | 친구를 배려하며 나와 친구 소개하기 | speaking | 2 |
| 테마 | en.m1.school.theme | 세계의 학교 생활 (세계 문화) | writing | 3 |

### 2단원 What Are You Doing? (`w02-doing`) — 지금 하는 일, 적용 듣기

- 문장 패턴: 현재진행형
- 성취기준: [9영01-01], [9영01-02]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.doing.sounds | -ing 동사와 연음·축약 듣기 | vocab | 없음 |
| 2 | en.m1.doing.ing | 현재진행형 be + -ing | form | 1, en.m1.school.third |
| 3 | en.m1.doing.listen | 전화 대화 듣고 하는 일 찾기 | listening | 2 |
| 테마 | en.m1.doing.theme | 스마트폰 없는 하루 (시사) | writing | 3 |

### 3단원 Past Adventures (`w03-past`) — 경험 이야기, 적용 쓰기

- 문장 패턴: 과거형(규칙·불규칙), 과거진행형
- 성취기준: [9영02-04], [9영02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.past.verbs | 불규칙 과거형 넓히기 | vocab | en.e6.story.irregular |
| 2 | en.m1.past.pastprog | 과거형과 과거진행형 | form | 1, en.m1.doing.ing |
| 3 | en.m1.past.diary | 겪은 일을 일기로 쓰기 | writing | 2 |
| 테마 | en.m1.past.theme | 『로빈 후드』 부자에게서 빼앗아도 될까? (세계 문학) | writing | 3 |

### 4단원 Rules and Manners (`w04-rules`) — 규칙·의무, 적용 읽기

- 문장 패턴: must, have to, should, 명령문
- 성취기준: [9영01-02], [9영01-03]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.rules.words | 규칙·장소 표지 단어 | vocab | 없음 |
| 2 | en.m1.rules.must | must, have to, should, 명령문 | form | 1, en.e6.wrong.should |
| 3 | en.m1.rules.read | 안내문·규칙 글 읽고 중심 내용 찾기 | reading | 2 |
| 테마 | en.m1.rules.theme | 교복, 꼭 입어야 할까? (사회) | writing | 3 |

### 5단원 Future Dreams (`w05-future`) — 계획·예측, 적용 말하기

- 문장 패턴: will, be going to, to부정사(명사적 용법)
- 성취기준: [9영02-04], [9영02-01]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.future.words | 우주·미래 단어와 축약 소리 (I'll, won't) | vocab | 없음 |
| 2 | en.m1.future.will | will, be going to, to부정사 (명사적 용법) | form | 1, en.e5.plan.going |
| 3 | en.m1.future.talk | 내 계획과 예측 말하기 | speaking | 2 |
| 테마 | en.m1.future.theme | 화성에서 살 수 있을까? (과학) | writing | 3 |

### 6단원 Shopping Smart (`w06-shop`) — 물건 비교, 적용 읽기

- 문장 패턴: 비교급·최상급, many / much
- 성취기준: [9영01-02], [9영01-04], [9영01-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.shop.words | 가격·쇼핑 단어 | vocab | 없음 |
| 2 | en.m1.shop.est | 비교급·최상급, many / much | form | 1, en.e6.compare.er |
| 3 | en.m1.shop.read | 상품 비교 글 읽고 정보 판단하기 | reading | 2 |
| 테마 | en.m1.shop.theme | 싸게 산 물건, 정말 이득일까? (경제) | writing | 3 |

### 7단원 Art Around Us (`w07-art`) — 감상 표현, 적용 쓰기

- 문장 패턴: 감각동사 + 형용사, 동명사
- 성취기준: [9영02-02], [9영02-06]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.art.words | 감상·느낌 형용사 | vocab | 없음 |
| 2 | en.m1.art.looks | 감각동사 + 형용사, 동명사 | form | 1, en.e6.describe.has |
| 3 | en.m1.art.review | 작품 감상문 쓰기 | writing | 2, en.m1.past.diary |
| 테마 | en.m1.art.theme | 거리의 그래피티는 예술일까? (예술) | writing | 3 |

### 8단원 Media and Me (`w08-media`) — 정보 찾기·이메일, 적용 듣기

- 문장 패턴: 의문사 의문문, 이메일 형식
- 성취기준: [9영01-08], [9영02-08], [9영02-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m1.media.words | 인터넷·매체 단어 | vocab | 없음 |
| 2 | en.m1.media.wh | 의문사 의문문과 이메일 형식 | form | 1 |
| 3 | en.m1.media.listen | 방송·안내 방송 듣고 필요한 정보 찾기 | listening | 2 |
| 테마 | en.m1.media.theme | 광고 속 과장 표현 찾기 (시사) | writing | 3 |

## 중2 (content/english/middle/m2)

### 1단원 Have You Ever...? (`w01-ever`) — 경험 묻기, 적용 말하기

- 문장 패턴: 현재완료(경험·계속)
- 성취기준: [9영02-04], [9영02-01], [9영02-11]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.ever.pp | 과거분사 형태와 소리 | vocab | en.m1.past.verbs |
| 2 | en.m2.ever.perfect | 현재완료 (경험·계속) | form | 1, en.m1.past.pastprog |
| 3 | en.m2.ever.talk | 경험 묻고 답하기 | speaking | 2 |
| 테마 | en.m2.ever.theme | 여행지 쓰레기, 관광객의 책임은? (사회) | writing | 3 |

### 2단원 Inventions (`w02-invent`) — 과정 설명, 적용 읽기

- 문장 패턴: 수동태
- 성취기준: [9영01-03], [9영01-04]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.invent.words | 발명·과정 단어 | vocab | 없음 |
| 2 | en.m2.invent.passive | 수동태 (be + 과거분사) | form | 1, en.m2.ever.pp |
| 3 | en.m2.invent.read | 발명 과정 글 읽고 순서·원인 찾기 | reading | 2 |
| 테마 | en.m2.invent.theme | 일상을 바꾼 발명품 (과학) | writing | 3 |

### 3단원 Who Is She? (`w03-person`) — 인물 소개, 적용 쓰기

- 문장 패턴: 관계대명사 who, which, that
- 성취기준: [9영02-03], [9영02-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.person.words | 인물·업적 단어 | vocab | 없음 |
| 2 | en.m2.person.who | 관계대명사 who, which, that | form | 1 |
| 3 | en.m2.person.write | 읽은 내용을 요약해 인물 소개 글 쓰기 | writing | 2, en.m1.art.review |
| 테마 | en.m2.person.theme | 세계의 인물 한 명 소개하기 (세계 문화) | writing | 3 |

### 4단원 What If...? (`w04-ifwhen`) — 조건·이유, 적용 듣기

- 문장 패턴: if 조건절, when, because, although
- 성취기준: [9영01-04], [9영01-06], [9영01-01]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.ifwhen.words | 생활·감정 단어와 연결어 소리 | vocab | 없음 |
| 2 | en.m2.ifwhen.if | if, when, because, although | form | 1, en.e6.why.because |
| 3 | en.m2.ifwhen.listen | 대화 듣고 말하는 사람의 의도 찾기 | listening | 2 |
| 테마 | en.m2.ifwhen.theme | 청소년 수면 시간과 등교 시간 (시사) | writing | 3 |

### 5단원 Health Choices (`w05-health`) — 조언하는 글, 적용 쓰기

- 문장 패턴: to부정사(형용사·부사적), It is ~ to
- 성취기준: [9영02-05], [9영02-06]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.health.words | 건강·음식 단어 | vocab | 없음 |
| 2 | en.m2.health.to | to부정사 (형용사·부사적), It is ~ to ___ | form | 1, en.m1.future.will |
| 3 | en.m2.health.write | 까닭을 들어 조언하는 글 쓰기 | writing | 2 |
| 테마 | en.m2.health.theme | 설탕세, 필요할까? (경제) | writing | 3 |

### 6단원 Stories We Love (`w06-story`) — 이야기 읽기, 적용 읽기

- 문장 패턴: 동명사와 to부정사, 지각동사
- 성취기준: [9영01-05], [9영01-07], [9영01-10]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.story.words | 인물 감정 단어 | vocab | 없음 |
| 2 | en.m2.story.gerund | 동명사와 to부정사, 지각동사 | form | 1, en.m2.health.to |
| 3 | en.m2.story.read | 이야기 읽고 인물의 감정과 숨은 뜻 추론하기 | reading | 2 |
| 테마 | en.m2.story.theme | 『크리스마스 캐럴』 스크루지는 왜 변했나 (세계 문학) | writing | 3 |

### 7단원 Music and Movies (`w07-music`) — 선호·추천, 적용 말하기

- 문장 패턴: as ~ as, 수여동사
- 성취기준: [9영02-06], [9영02-10]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.music.words | 음악·영화 단어 | vocab | 없음 |
| 2 | en.m2.music.asas | as ~ as, 수여동사 (give A B) | form | 1 |
| 3 | en.m2.music.recommend | 좋아하는 작품 추천하기 | speaking | 2, en.m2.ever.talk |
| 테마 | en.m2.music.theme | AI가 만든 노래도 음악일까? (예술) | writing | 3 |

### 8단원 Digital Life (`w08-digital`) — 정보 판단, 적용 듣기

- 문장 패턴: 간접의문문, 명사절 that
- 성취기준: [9영01-06], [9영01-09], [9영02-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m2.digital.words | 디지털·정보 윤리 단어 | vocab | en.m1.media.words |
| 2 | en.m2.digital.that | 간접의문문, 명사절 that | form | 1, en.m1.media.wh |
| 3 | en.m2.digital.listen | 여러 관점의 대화 듣고 목적 파악하기 | listening | 2 |
| 테마 | en.m2.digital.theme | 온라인 정보, 무엇을 믿을까? (시사) | writing | 3 |

## 중3 (content/english/middle/m3)

### 1단원 Express Yourself (`w01-express`) — 감정·의견 강조, 적용 말하기

- 문장 패턴: 관계대명사 what, It is ~ that 강조
- 성취기준: [9영02-02], [9영02-06], [9영02-10]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.express.words | 감정·태도 단어 | vocab | 없음 |
| 2 | en.m3.express.what | 관계대명사 what, It is ~ that 강조 | form | 1, en.m2.person.who |
| 3 | en.m3.express.talk | 감정과 의견을 강조해 말하기 | speaking | 2, en.m2.music.recommend |
| 테마 | en.m3.express.theme | 투표 나이, 몇 살이 알맞을까? (시사) | writing | 3 |

### 2단원 Science Today (`w02-science`) — 설명문 읽기, 적용 읽기

- 문장 패턴: 분사의 명사 수식, 현재완료진행
- 성취기준: [9영01-03], [9영01-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.science.words | 과학 설명문 단어 | vocab | 없음 |
| 2 | en.m3.science.participle | 분사의 명사 수식, 현재완료진행 | form | 1, en.m2.invent.passive |
| 3 | en.m3.science.read | 설명문 읽고 중심 내용과 함축 의미 찾기 | reading | 2 |
| 테마 | en.m3.science.theme | 유전자 편집 작물, 먹어도 될까? (과학) | writing | 3 |

### 3단원 Wishes and Regrets (`w03-wish`) — 바람·가정, 적용 쓰기

- 문장 패턴: 가정법 과거, I wish
- 성취기준: [9영02-04], [9영02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.wish.words | 바람·후회 표현 단어 | vocab | 없음 |
| 2 | en.m3.wish.ifwere | 가정법 과거, I wish | form | 1, en.m2.ifwhen.if |
| 3 | en.m3.wish.letter | 바람을 담은 편지·이메일 쓰기 | writing | 2 |
| 테마 | en.m3.wish.theme | 세계 시민으로 할 수 있는 일 (사회) | writing | 3 |

### 4단원 Around the World (`w04-world`) — 문화 비교, 적용 듣기

- 문장 패턴: 관계부사 where, when, so ~ that
- 성취기준: [9영01-02], [9영01-09], [9영01-10]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.world.words | 나라·문화 단어 | vocab | 없음 |
| 2 | en.m3.world.where | 관계부사 where, when, so ~ that | form | 1, en.m3.express.what |
| 3 | en.m3.world.listen | 문화 소개 듣고 세부 정보 비교하기 | listening | 2 |
| 테마 | en.m3.world.theme | 문화재는 어디에 있어야 할까? (세계 문화) | writing | 3 |

### 5단원 Smart Money (`w05-money`) — 경제 기사 읽기, 적용 읽기

- 문장 패턴: 과거완료, 분사구문 기초
- 성취기준: [9영01-04], [9영01-06], [9영01-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.money.words | 경제 기사 단어 | vocab | en.m1.shop.words |
| 2 | en.m3.money.hadpp | 과거완료, 분사구문 기초 | form | 1, en.m3.science.participle |
| 3 | en.m3.money.read | 경제 기사 읽고 필자의 의도 찾기 | reading | 2 |
| 테마 | en.m3.money.theme | 현금 없는 사회, 괜찮을까? (경제) | writing | 3 |

### 6단원 Stage and Screen (`w06-stage`) — 대본 읽고 연기, 적용 말하기

- 문장 패턴: 간접화법, 사역동사
- 성취기준: [9영01-05], [9영02-01], [9영02-11]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.stage.words | 연극·대본 단어와 억양 | vocab | 없음 |
| 2 | en.m3.stage.said | 간접화법, 사역동사 | form | 1 |
| 3 | en.m3.stage.act | 대본 읽고 인물 감정 살려 연기하기 | speaking | 2 |
| 테마 | en.m3.stage.theme | 『햄릿』 망설임은 약점일까? (세계 문학) | writing | 3 |

### 7단원 Persuade Me (`w07-persuade`) — 주장하는 글, 적용 쓰기

- 문장 패턴: however, therefore, 양보 표현
- 성취기준: [9영02-05], [9영02-06], [9영02-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.persuade.words | 주장·근거 단어 | vocab | 없음 |
| 2 | en.m3.persuade.however | however, therefore, 양보 표현 | form | 1, en.m2.ifwhen.if |
| 3 | en.m3.persuade.essay | 근거를 들어 주장하는 글 쓰기 | writing | 2, en.m2.health.write |
| 테마 | en.m3.persuade.theme | 동물원은 필요할까? (사회) | writing | 3 |

### 8단원 Design the Future (`w08-future`) — 발표 듣고 정리, 적용 듣기

- 문장 패턴: so that, in order to, 통합 복습
- 성취기준: [9영01-03], [9영02-07], [9영02-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.m3.future.words | 도시·디자인 단어 | vocab | 없음 |
| 2 | en.m3.future.sothat | so that, in order to (통합 복습) | form | 1 |
| 3 | en.m3.future.listen | 발표 듣고 요약하기 | listening | 2 |
| 테마 | en.m3.future.theme | 미래 도시를 디자인한다면 (예술) | writing | 3 |

## 작업 번호

- 단원 작업은 학년 순서대로 T202~T241 (초5 T202~T209, 초6 T210~T217, 중1 T218~T225, 중2 T226~T233, 중3 T234~T241). 국어 단원과 번갈아 진행한다.
- 나눠 만들기(보호자 2026-12-17 "Duet과 작업 중복되지 않게"): 초5~초6(T204~T217)은 Duet 세션, 중1~중3(T218~T241)은 영어 학습 구성 계획 세션이 맡는다. 중학교 단원의 초6 선수 노드는 초6 단원이 들어오면 이어진다.
- 단원을 시작하기 전에 소리·철자 진단(T243)을 먼저 만들고, 오늘의 단어 복습과 따라 말하기 5분(T242)을 그다음에 만든다(보호자 결정 2026-12-17).
- 추가 아이템: T244 영어 서재, T245 이달의 영어 뉴스, T246 상황 대화, T247 한 줄 일기, T248 수학·과학을 영어로, T249 매일 3분 영어 이야기, T250 읽은 단어 마일리지, T251 가상 펜팔 친구.
