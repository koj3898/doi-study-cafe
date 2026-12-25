# 고등 영어 학습 순서 고1~고3 (v0.1, T277)

2022 개정 영어과 교육과정(국가교육위원회 고시 제2024-3호 [별책 14])의 고등학교 공통·일반 선택 과목을 바탕으로 24개 단원과 노드 96개를 정한다.
초5~중3 순서는 `en-sequence.md`, 형식은 `docs/content-schema.md` 의 "영어 노드 (T200)" 를 그대로 따른다.

- 보호자 요청(2026-12-24 "고등 영어 1~3학년 과정을 doi-study-cafe에 구성해 보자", 범위 "24단원 모두").
- 학년마다 8단원, 단원마다 **개념 노드 3개 + 월드 테마 노드 1개**(`kind: "theme"`, 단원 끝). 단원마다 단원 평가 3회분.
- 개념 노드 3개의 역할은 초5~중3과 같다. ① 단어(`vocab`) ② 문장 형식(`form`) ③ 실제 상황 적용(`listening`·`reading` 또는 `speaking`·`writing`). 학년마다 이해 4단원, 표현 4단원이다.
- 노드 ID는 `en.<학년>.<주제>.<이름>`, 월드 테마는 `en.<학년>.<주제>.theme`. 폴더는 `content/english/high/<h1|h2|h3>/<wNN-주제>/`.
- 선수 노드: 단원 안에서는 ①→②→③→테마 차례. 단원의 ① 단어 노드는 바로 앞 단원의 월드 테마를 선수로 둔다(고1 1단원은 중3 8단원 테마 `en.m3.future.theme`). 잠금은 학교급 안에서만 풀므로(T337) 고등 영어는 중3 을 마치지 않아도 고1 1단원 첫 노드부터 열리고, 그 뒤로 한 단원씩 차례로 열린다. 중3 테마 선수는 학습 순서와 "먼저 볼 개념" 안내에 쓰인다. 문법이 이어지는 ②·③ 노드는 중학교·앞 학년 노드도 선수로 둔다.

## 과목과 학년

교육과정은 고등학교 과목을 학년에 묶지 않는다. 보통 학교 편성(1학년 공통과목, 2학년 일반 선택, 3학년 일반·진로 선택)을 따라 아래처럼 정한다.

| 학년 | 과목 | 단원 폴더 | 성취기준 수 | 학습 어휘 수 (별표 3 지침) |
| --- | --- | --- | --- | --- |
| 고1 | 공통영어1 | `w01`~`w04` | 16 ([10공영1-01-01]~[10공영1-02-08]) | 1,800단어 이내 |
| 고1 | 공통영어2 | `w05`~`w08` | 17 ([10공영2-01-01]~[10공영2-02-09]) | 1,800단어 이내 |
| 고2 | 영어Ⅰ | `w01`~`w04` | 16 ([12영Ⅰ-01-01]~[12영Ⅰ-02-08]) | 2,000단어 이내 |
| 고2 | 영어Ⅱ | `w05`~`w08` | 17 ([12영Ⅱ-01-01]~[12영Ⅱ-02-09]) | 2,500단어 이내 |
| 고3 | 영어 독해와 작문 | `w01`~`w08` | 17 ([12영독01-01]~[12영독02-08]) | 2,200단어 이내 |

- 넣지 않은 과목: 공통과목 `기본영어1·2`(공통영어를 대신하는 과목), 진로 선택 `직무 영어`·`영어 발표와 토론`·`심화 영어`·`영미 문학 읽기`·`심화 영어 독해와 작문`, 융합 선택 `실생활 영어 회화`·`미디어 영어`·`세계 문화와 영어`. 보호자와 정한 뒤 따로 더한다.
- `영어 독해와 작문`은 읽기·쓰기 과목이라 고3 적용 노드는 읽기 4단원, 쓰기 4단원이다.
- 화면: 학년 `h1`~`h3` 과 학교급 "고등" 탭은 T111·T112 에서 이미 만들었다. 고등 영어 노드가 들어오면 영어 과목에서만 "고등" 탭이 열린다. 과목 이름은 단원 평가 제목에 붙인다(예: "공통영어1 · A Fresh Start 단원 평가").

## 언어 재료 원칙

- 단어: 단원 목표 단어는 [별표 3] 기본 어휘 목록에서 먼저 고른다. 목록 밖 단어는 글 이해에 꼭 필요할 때만 쓰고 단어 풀이를 붙인다. 단원마다 `/mnt/project-files/gen/t273/audit.py` 로 목록 안 비율을 재어 PR 본문에 적는다(교육과정 권고: 90% 이상).
- 문장 형식: 단원 ② 노드의 형식은 [별표 4] 권장 언어 형식 중 "고" 로 표시된 형식(83개 예시문)과 중학교 형식의 고등 수준 확장에서 고른다. 중3 "심화" 로 표시한 형식(It is ~ that 강조, 관계부사, 간접화법, 과거분사 후치 수식)은 고등에서 정규 단계로 다시 다룬다.
- 의사소통 기능은 [별표 2] 예시문, 소재는 [별표 1] 범위 안에서 고른다.
- 지문 길이·난이도는 중3 단원보다 조금씩 늘리고, 문학 지문은 저작권이 끝난 작품(1929년 이전 발표)만 원문으로 짧게 인용한다.

## 전체 흐름

| 학년 | 단원 | 기능 | 적용 | 성취기준 | 폴더 | 월드 테마 (분야) |
| --- | --- | --- | --- | --- | --- | --- |
| 고1 | 1 A Fresh Start | 목표·계획 말하기 | 말하기 | 10공영1-01-01, 10공영1-01-03, 10공영1-02-03, 10공영1-02-08 | `w01-start` | 고교학점제, 과목은 무엇을 기준으로 고를까? (사회) |
| 고1 | 2 Main Ideas | 설명문 요지·요약 | 읽기 | 10공영1-01-02, 10공영1-01-06, 10공영1-01-07, 10공영1-02-05 | `w02-main` | 청소년 SNS 사용 시간, 제한해야 할까? (시사) |
| 고1 | 3 Different Tables | 관점 비교 듣기 | 듣기 | 10공영1-01-04, 10공영1-01-05, 10공영1-01-08 | `w03-tables` | 세계의 식사 예절, 어디까지 존중할까? (세계 문화) |
| 고1 | 4 Charts and Facts | 도표·자료 설명 | 쓰기 | 10공영1-02-01, 10공영1-02-02, 10공영1-02-04, 10공영1-02-06, 10공영1-02-07 | `w04-charts` | 공공 미술, 세금으로 만들어도 될까? (예술) |
| 고1 | 5 Short Stories | 단편 소설 감상 | 읽기 | 10공영2-01-03, 10공영2-01-04, 10공영2-01-05, 10공영2-02-04 | `w05-stories` | 『마지막 잎새』 희망은 어디서 올까? (세계 문학) |
| 고1 | 6 Let's Work It Out | 의견 조율·문제 해결 | 말하기 | 10공영2-01-01, 10공영2-02-03, 10공영2-02-06, 10공영2-02-09 | `w06-together` | 학교 축제 예산, 어디에 쓸까? (경제) |
| 고1 | 7 Check the Source | 매체 비판적 듣기 | 듣기 | 10공영2-01-02, 10공영2-01-07, 10공영2-01-08, 10공영2-02-05 | `w07-source` | 딥페이크 영상, 어떻게 가려낼까? (시사) |
| 고1 | 8 Explain It Clearly | 과학 현상 설명 | 쓰기 | 10공영2-01-06, 10공영2-02-01, 10공영2-02-02, 10공영2-02-07, 10공영2-02-08 | `w08-explain` | 우주 쓰레기, 누가 치워야 할까? (과학) |
| 고2 | 1 Apply Yourself | 신청서·지원서 쓰기 | 쓰기 | 12영Ⅰ-01-01, 12영Ⅰ-02-02, 12영Ⅰ-02-05, 12영Ⅰ-02-06 | `w01-apply` | 청소년 봉사 시간, 의무여야 할까? (사회) |
| 고2 | 2 Art Speaks | 예술 비평 읽기 | 읽기 | 12영Ⅰ-01-02, 12영Ⅰ-01-05, 12영Ⅰ-01-06, 12영Ⅰ-02-04 | `w02-art` | 미술관 사진 촬영, 허용해야 할까? (예술) |
| 고2 | 3 Many Voices | 문화 관점 듣기 | 듣기 | 12영Ⅰ-01-03, 12영Ⅰ-01-04, 12영Ⅰ-01-08, 12영Ⅰ-02-03 | `w03-voices` | 관광객이 몰리는 마을, 입장료를 받아야 할까? (세계 문화) |
| 고2 | 4 Present It | 매체 활용 발표 | 말하기 | 12영Ⅰ-01-07, 12영Ⅰ-02-01, 12영Ⅰ-02-07, 12영Ⅰ-02-08 | `w04-present` | 급식 남은 음식, 퇴비로 바꿀 수 있을까? (과학) |
| 고2 | 5 The Road Not Taken | 시·문학 감상 | 읽기 | 12영Ⅱ-01-03, 12영Ⅱ-01-05, 12영Ⅱ-01-08, 12영Ⅱ-02-02 | `w05-poems` | 「가지 않은 길」 선택에 정답이 있을까? (세계 문학) |
| 고2 | 6 Make Your Case | 논리적 설득 | 말하기 | 12영Ⅱ-01-04, 12영Ⅱ-02-03, 12영Ⅱ-02-05, 12영Ⅱ-02-09 | `w06-case` | 주 4일 등교, 도입할 만할까? (사회) |
| 고2 | 7 My Story on Paper | 자기소개서·보고서 | 쓰기 | 12영Ⅱ-01-01, 12영Ⅱ-02-01, 12영Ⅱ-02-06, 12영Ⅱ-02-07 | `w07-paper` | AI가 도와 쓴 자기소개서, 괜찮을까? (시사) |
| 고2 | 8 Big Questions | 강연 듣고 재구성 | 듣기 | 12영Ⅱ-01-02, 12영Ⅱ-01-06, 12영Ⅱ-01-07, 12영Ⅱ-02-04, 12영Ⅱ-02-08 | `w08-lecture` | 탄소세, 누가 부담해야 할까? (경제) |
| 고3 | 1 Read for Details | 세부 정보 읽기 | 읽기 | 12영독01-01, 12영독01-09, 12영독02-01 | `w01-details` | 짧은 글만 읽는 시대, 독서는 줄었을까? (시사) |
| 고3 | 2 Sum It Up | 주제 찾고 요약 | 쓰기 | 12영독01-02, 12영독02-04 | `w02-summary` | 도시 숲, 더 늘려야 할까? (과학) |
| 고3 | 3 Between the Lines | 심정·함축 추론 | 읽기 | 12영독01-03, 12영독01-05 | `w03-lines` | 『오만과 편견』 첫인상은 믿을 만할까? (세계 문학) |
| 고3 | 4 Cause and Effect | 원인·결과 설명 | 쓰기 | 12영독01-04, 12영독01-06, 12영독02-02 | `w04-cause` | 패스트 패션, 비용은 누가 치르나? (경제) |
| 고3 | 5 Data Stories | 도표·인포그래픽 | 읽기 | 12영독01-07, 12영독02-07 | `w05-data` | 물 부족, 나라마다 다른 해법 (세계 문화) |
| 고3 | 6 Agree to Disagree | 포용적 의견 쓰기 | 쓰기 | 12영독01-08, 12영독02-03 | `w06-opinion` | 오래된 동네 재개발, 무엇을 지켜야 할까? (사회) |
| 고3 | 7 Dear Admissions | 이메일·자기소개서 | 쓰기 | 12영독02-05, 12영독02-08 | `w07-letters` | 대학 전 갭이어, 해 볼 만할까? (사회) |
| 고3 | 8 Read and Cite | 학술 글 읽고 인용 | 읽기 | 12영독01-06, 12영독01-09, 12영독02-06 | `w08-cite` | AI 그림의 저작권은 누구에게? (예술) |

- 분야 배분: 학년마다 시사·경제·사회·과학·예술이 한 번 이상, 세계 문화·세계 문학이 한 번씩 나온다.
- 과목마다 성취기준 코드가 모두 한 단원 이상에 연결된다(공통영어1 16, 공통영어2 17, 영어Ⅰ 16, 영어Ⅱ 17, 영어 독해와 작문 17, 모두 83개). 연결 상태는 `content/meta/curriculum-standards.json` 에서 본다. 아직 만들지 않은 단원의 성취기준은 `gap` 으로 두고, 단원 PR 이 들어올 때마다 `full` 로 바꾼다.

## 고1 (content/english/high/h1)

### 1단원 A Fresh Start (`w01-start`) — 공통영어1, 목표·계획 말하기, 적용 말하기

- 문장 형식: 미래완료(will have + 과거분사), 진행형 확장(be being, We are hoping), 재귀대명사 강조(I myself)
- 성취기준: [10공영1-01-01], [10공영1-01-03], [10공영1-02-03], [10공영1-02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.start.words | 새 학교·목표 단어 | vocab | en.m3.future.theme |
| 2 | en.h1.start.willhave | 미래완료와 진행형 확장 | form | 1, en.m2.ever.perfect |
| 3 | en.h1.start.talk | 목표와 계획을 예의 있게 말하기 | speaking | 2, en.m3.express.talk |
| 테마 | en.h1.start.theme | 고교학점제, 과목은 무엇을 기준으로 고를까? (사회) | writing | 3 |

### 2단원 Main Ideas (`w02-main`) — 공통영어1, 설명문 요지·요약, 적용 읽기

- 문장 형식: 동격의 that(the fact that ~), 명사절 주어
- 성취기준: [10공영1-01-02], [10공영1-01-06], [10공영1-01-07], [10공영1-02-05]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.main.words | 설명문·연구 단어 | vocab | en.h1.start.theme |
| 2 | en.h1.main.thefact | 동격의 that, 명사절 주어 | form | 1, en.m2.digital.that |
| 3 | en.h1.main.read | 설명문 읽고 요지·구조 찾아 요약하기 | reading | 2, en.m3.science.read |
| 테마 | en.h1.main.theme | 청소년 SNS 사용 시간, 제한해야 할까? (시사) | writing | 3 |

### 3단원 Different Tables (`w03-tables`) — 공통영어1, 관점 비교 듣기, 적용 듣기

- 문장 형식: 조동사 + have + 과거분사(must have, should have, may have, can't have)
- 성취기준: [10공영1-01-04], [10공영1-01-05], [10공영1-01-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.tables.words | 음식·예절 문화 단어 | vocab | en.h1.main.theme |
| 2 | en.h1.tables.musthave | 조동사 + have + 과거분사 | form | 1, en.m2.ever.perfect |
| 3 | en.h1.tables.listen | 대화 듣고 관점·함축 의미 비교하기 | listening | 2, en.m3.world.listen |
| 테마 | en.h1.tables.theme | 세계의 식사 예절, 어디까지 존중할까? (세계 문화) | writing | 3 |

### 4단원 Charts and Facts (`w04-charts`) — 공통영어1, 도표·자료 설명, 적용 쓰기

- 문장 형식: 비교 표현 확장(as many ~ as, the same ~ as, one of the 최상급 + 복수 명사)
- 성취기준: [10공영1-02-01], [10공영1-02-02], [10공영1-02-04], [10공영1-02-06], [10공영1-02-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.charts.words | 도표·증감 단어 | vocab | en.h1.tables.theme |
| 2 | en.h1.charts.compare | 비교 표현 확장 | form | 1, en.m2.music.asas |
| 3 | en.h1.charts.write | 도표를 설명하고 의견 붙여 쓰기 | writing | 2, en.m3.persuade.essay |
| 테마 | en.h1.charts.theme | 공공 미술, 세금으로 만들어도 될까? (예술) | writing | 3 |

### 5단원 Short Stories (`w05-stories`) — 공통영어2, 단편 소설 감상, 적용 읽기

- 문장 형식: 가정법 과거완료(If + had + 과거분사, Had I ~), as if 가정법
- 성취기준: [10공영2-01-03], [10공영2-01-04], [10공영2-01-05], [10공영2-02-04]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.stories.words | 인물·분위기 단어 | vocab | en.h1.charts.theme |
| 2 | en.h1.stories.hadpp | 가정법 과거완료, as if | form | 1, en.m3.wish.ifwere, en.m3.money.hadpp |
| 3 | en.h1.stories.read | 단편 소설 읽고 심정·함축 의미 추론하기 | reading | 2, en.m2.story.read |
| 테마 | en.h1.stories.theme | 『마지막 잎새』 희망은 어디서 올까? (세계 문학) | writing | 3 |

### 6단원 Let's Work It Out (`w06-together`) — 공통영어2, 의견 조율·문제 해결, 적용 말하기

- 문장 형식: 제안·요구의 that절(suggest that + (should) 동사원형), 간접화법 확장(asked me to, told me that)
- 성취기준: [10공영2-01-01], [10공영2-02-03], [10공영2-02-06], [10공영2-02-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.together.words | 회의·제안 단어 | vocab | en.h1.stories.theme |
| 2 | en.h1.together.suggest | 제안의 that절, 간접화법 확장 | form | 1, en.m3.stage.said |
| 3 | en.h1.together.talk | 의견을 조율하며 해결책 정하기 | speaking | 2, en.h1.start.talk |
| 테마 | en.h1.together.theme | 학교 축제 예산, 어디에 쓸까? (경제) | writing | 3 |

### 7단원 Check the Source (`w07-source`) — 공통영어2, 매체 비판적 듣기, 적용 듣기

- 문장 형식: 분사구문 확장(Having + 과거분사, 독립분사구문 Frankly speaking, with + 명사 + 분사)
- 성취기준: [10공영2-01-02], [10공영2-01-07], [10공영2-01-08], [10공영2-02-05]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.source.words | 뉴스·매체 판단 단어 | vocab | en.h1.together.theme |
| 2 | en.h1.source.having | 분사구문 확장 | form | 1, en.m3.money.hadpp |
| 3 | en.h1.source.listen | 뉴스·광고 듣고 주장과 근거 따져 보기 | listening | 2, en.h1.tables.listen |
| 테마 | en.h1.source.theme | 딥페이크 영상, 어떻게 가려낼까? (시사) | writing | 3 |

### 8단원 Explain It Clearly (`w08-explain`) — 공통영어2, 과학 현상 설명, 적용 쓰기

- 문장 형식: 수동태 확장(완료 수동 has been + 과거분사, 사역·지각동사의 수동 was made to, was seen to)
- 성취기준: [10공영2-01-06], [10공영2-02-01], [10공영2-02-02], [10공영2-02-07], [10공영2-02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h1.explain.words | 우주·과학 과정 단어 | vocab | en.h1.source.theme |
| 2 | en.h1.explain.passive | 수동태 확장 | form | 1, en.m3.science.participle |
| 3 | en.h1.explain.write | 그림·자료로 과학 현상 설명하는 글 쓰기 | writing | 2, en.h1.charts.write |
| 테마 | en.h1.explain.theme | 우주 쓰레기, 누가 치워야 할까? (과학) | writing | 3 |

## 고2 (content/english/high/h2)

### 1단원 Apply Yourself (`w01-apply`) — 영어Ⅰ, 신청서·지원서 쓰기, 적용 쓰기

- 문장 형식: 관계사 확장(전치사 + 관계대명사 in which, 관계부사 why, 계속적 용법 , which, 복합관계사 whoever)
- 성취기준: [12영Ⅰ-01-01], [12영Ⅰ-02-02], [12영Ⅰ-02-05], [12영Ⅰ-02-06]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.apply.words | 봉사·지원 단어 | vocab | en.h1.explain.theme |
| 2 | en.h2.apply.inwhich | 관계사 확장 | form | 1, en.m3.world.where |
| 3 | en.h2.apply.write | 서식에 맞춰 신청서·지원서 쓰고 고치기 | writing | 2, en.h1.explain.write |
| 테마 | en.h2.apply.theme | 청소년 봉사 시간, 의무여야 할까? (사회) | writing | 3 |

### 2단원 Art Speaks (`w02-art`) — 영어Ⅰ, 예술 비평 읽기, 적용 읽기

- 문장 형식: It was ~ that/who 강조 구문, what 명사절 주어(What we need is ~)
- 성취기준: [12영Ⅰ-01-02], [12영Ⅰ-01-05], [12영Ⅰ-01-06], [12영Ⅰ-02-04]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.art.words | 미술·비평 단어 | vocab | en.h2.apply.theme |
| 2 | en.h2.art.itwas | 강조 구문과 what 명사절 | form | 1, en.m3.express.what |
| 3 | en.h2.art.read | 비평문 읽고 요지·함축 의미 찾아 요약하기 | reading | 2, en.h1.main.read |
| 테마 | en.h2.art.theme | 미술관 사진 촬영, 허용해야 할까? (예술) | writing | 3 |

### 3단원 Many Voices (`w03-voices`) — 영어Ⅰ, 문화 관점 듣기, 적용 듣기

- 문장 형식: 도치(부정어 + 조동사 + 주어 Not a word did he say, neither/so + 조동사 + 주어, 부사구 도치 Down came the rain)
- 성취기준: [12영Ⅰ-01-03], [12영Ⅰ-01-04], [12영Ⅰ-01-08], [12영Ⅰ-02-03]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.voices.words | 관광·지역 문화 단어 | vocab | en.h2.art.theme |
| 2 | en.h2.voices.inversion | 도치 | form | 1, en.h2.art.itwas |
| 3 | en.h2.voices.listen | 인터뷰 듣고 심정·관점 파악하고 배려하며 의견 말하기 | listening | 2, en.h1.source.listen |
| 테마 | en.h2.voices.theme | 관광객이 몰리는 마을, 입장료를 받아야 할까? (세계 문화) | writing | 3 |

### 4단원 Present It (`w04-present`) — 영어Ⅰ, 매체 활용 발표, 적용 말하기

- 문장 형식: to부정사 심화(완료부정사 seem to have + 과거분사, 의미상 주어 for/of, too ~ to, 목적어 + to부정사 persuade A to)
- 성취기준: [12영Ⅰ-01-07], [12영Ⅰ-02-01], [12영Ⅰ-02-07], [12영Ⅰ-02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.present.words | 환경·발표 단어 | vocab | en.h2.voices.theme |
| 2 | en.h2.present.tohave | to부정사 심화 | form | 1, en.m2.health.to |
| 3 | en.h2.present.talk | 자료를 띄워 함께 발표하기 | speaking | 2, en.h1.together.talk |
| 테마 | en.h2.present.theme | 급식 남은 음식, 퇴비로 바꿀 수 있을까? (과학) | writing | 3 |

### 5단원 The Road Not Taken (`w05-poems`) — 영어Ⅱ, 시·문학 감상, 적용 읽기

- 문장 형식: 동명사 심화(의미상 주어 John's coming, It is no use -ing, There is no use -ing, It goes without saying that)
- 성취기준: [12영Ⅱ-01-03], [12영Ⅱ-01-05], [12영Ⅱ-01-08], [12영Ⅱ-02-02]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.poems.words | 시·감상 단어 | vocab | en.h2.present.theme |
| 2 | en.h2.poems.gerund | 동명사 심화 | form | 1, en.m2.story.gerund |
| 3 | en.h2.poems.read | 시와 산문 읽고 화자의 심정·숨은 뜻 감상하기 | reading | 2, en.h1.stories.read |
| 테마 | en.h2.poems.theme | 「가지 않은 길」 선택에 정답이 있을까? (세계 문학) | writing | 3 |

### 6단원 Make Your Case (`w06-case`) — 영어Ⅱ, 논리적 설득, 적용 말하기

- 문장 형식: 조건 접속 표현 확장(unless, in case, as long as, provided that)
- 성취기준: [12영Ⅱ-01-04], [12영Ⅱ-02-03], [12영Ⅱ-02-05], [12영Ⅱ-02-09]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.case.words | 토론·논증 단어 | vocab | en.h2.poems.theme |
| 2 | en.h2.case.unless | 조건 접속 표현 확장 | form | 1, en.m2.ifwhen.if |
| 3 | en.h2.case.talk | 근거를 세워 상대를 존중하며 설득하기 | speaking | 2, en.h2.present.talk |
| 테마 | en.h2.case.theme | 주 4일 등교, 도입할 만할까? (사회) | writing | 3 |

### 7단원 My Story on Paper (`w07-paper`) — 영어Ⅱ, 자기소개서·보고서, 적용 쓰기

- 문장 형식: 조동사 관용 표현(cannot ~ enough, cannot be too ~, would rather A than B, may well)
- 성취기준: [12영Ⅱ-01-01], [12영Ⅱ-02-01], [12영Ⅱ-02-06], [12영Ⅱ-02-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.paper.words | 진로·서식 단어 | vocab | en.h2.case.theme |
| 2 | en.h2.paper.cannot | 조동사 관용 표현 | form | 1, en.h1.tables.musthave |
| 3 | en.h2.paper.write | 자기소개서·보고서 쓰고 쓰기 윤리로 고치기 | writing | 2, en.h2.apply.write |
| 테마 | en.h2.paper.theme | AI가 도와 쓴 자기소개서, 괜찮을까? (시사) | writing | 3 |

### 8단원 Big Questions (`w08-lecture`) — 영어Ⅱ, 강연 듣고 재구성, 적용 듣기

- 문장 형식: 가정법 심화(Without/But for ~, If it were not for ~, 혼합 가정법, If ~ should)
- 성취기준: [12영Ⅱ-01-02], [12영Ⅱ-01-06], [12영Ⅱ-01-07], [12영Ⅱ-02-04], [12영Ⅱ-02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h2.lecture.words | 경제·환경 강연 단어 | vocab | en.h2.paper.theme |
| 2 | en.h2.lecture.without | 가정법 심화 | form | 1, en.h1.stories.hadpp |
| 3 | en.h2.lecture.listen | 강연 듣고 구조를 따라 재구성해 요약하기 | listening | 2, en.h2.voices.listen |
| 테마 | en.h2.lecture.theme | 탄소세, 누가 부담해야 할까? (경제) | writing | 3 |

## 고3 (content/english/high/h3)

### 1단원 Read for Details (`w01-details`) — 영어 독해와 작문, 세부 정보 읽기, 적용 읽기

- 문장 형식: 긴 주어와 수 일치(집합명사 the audience is/are, the news is, the number of / a number of, one of + 복수 명사)
- 성취기준: [12영독01-01], [12영독01-09], [12영독02-01]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.details.words | 독서·조사 단어 | vocab | en.h2.lecture.theme |
| 2 | en.h3.details.agree | 긴 주어와 수 일치 | form | 1, en.h1.main.thefact |
| 3 | en.h3.details.read | 긴 글 읽고 세부 정보 찾기와 읽기 전략 | reading | 2, en.h2.art.read |
| 테마 | en.h3.details.theme | 짧은 글만 읽는 시대, 독서는 줄었을까? (시사) | writing | 3 |

### 2단원 Sum It Up (`w02-summary`) — 영어 독해와 작문, 주제 찾고 요약, 적용 쓰기

- 문장 형식: 상관접속사와 병렬 구조(not A but B, not only A but also B, either A or B, both A and B)
- 성취기준: [12영독01-02], [12영독02-04]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.summary.words | 도시·환경 연구 단어 | vocab | en.h3.details.theme |
| 2 | en.h3.summary.notbut | 상관접속사와 병렬 구조 | form | 1, en.m3.persuade.however |
| 3 | en.h3.summary.write | 글의 주제를 찾아 한 문단으로 요약하기 | writing | 2, en.h2.paper.write |
| 테마 | en.h3.summary.theme | 도시 숲, 더 늘려야 할까? (과학) | writing | 3 |

### 3단원 Between the Lines (`w03-lines`) — 영어 독해와 작문, 심정·함축 추론, 적용 읽기

- 문장 형식: 추측·전달의 표현(seem/appear to, be likely to, It is said that ~, be said to have + 과거분사)
- 성취기준: [12영독01-03], [12영독01-05]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.lines.words | 인물 성격·태도 단어 | vocab | en.h3.summary.theme |
| 2 | en.h3.lines.seem | 추측·전달의 표현 | form | 1, en.h2.present.tohave |
| 3 | en.h3.lines.read | 소설·수필 읽고 필자의 심정과 함축 의미 추론하기 | reading | 2, en.h2.poems.read |
| 테마 | en.h3.lines.theme | 『오만과 편견』 첫인상은 믿을 만할까? (세계 문학) | writing | 3 |

### 4단원 Cause and Effect (`w04-cause`) — 영어 독해와 작문, 원인·결과 설명, 적용 쓰기

- 문장 형식: 원인·결과 구문(such ~ that, now that, result in / result from, lead to)
- 성취기준: [12영독01-04], [12영독01-06], [12영독02-02]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.cause.words | 생산·소비 단어 | vocab | en.h3.lines.theme |
| 2 | en.h3.cause.result | 원인·결과 구문 | form | 1, en.m3.world.where |
| 3 | en.h3.cause.write | 원인과 결과의 흐름이 보이게 글 쓰기 | writing | 2, en.h3.summary.write |
| 테마 | en.h3.cause.theme | 패스트 패션, 비용은 누가 치르나? (경제) | writing | 3 |

### 5단원 Data Stories (`w05-data`) — 영어 독해와 작문, 도표·인포그래픽, 적용 읽기

- 문장 형식: 배수 비교와 비례 비교(twice as ~ as, three times the size of, the 비교급 ~, the 비교급 ~)
- 성취기준: [12영독01-07], [12영독02-07]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.data.words | 자원·통계 단어 | vocab | en.h3.cause.theme |
| 2 | en.h3.data.times | 배수 비교와 비례 비교 | form | 1, en.h1.charts.compare |
| 3 | en.h3.data.read | 도표·인포그래픽 읽고 정보 옮겨 쓰기 | reading | 2, en.h3.details.read |
| 테마 | en.h3.data.theme | 물 부족, 나라마다 다른 해법 (세계 문화) | writing | 3 |

### 6단원 Agree to Disagree (`w06-opinion`) — 영어 독해와 작문, 포용적 의견 쓰기, 적용 쓰기

- 문장 형식: 완곡하고 정중한 의견 표현(I would suggest that ~, It might be worth -ing, While I understand ~, I'm not sure that ~)
- 성취기준: [12영독01-08], [12영독02-03]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.opinion.words | 지역·공동체 단어 | vocab | en.h3.data.theme |
| 2 | en.h3.opinion.would | 완곡하고 정중한 의견 표현 | form | 1, en.h2.case.unless |
| 3 | en.h3.opinion.write | 다른 의견을 인정하며 내 의견 쓰기 | writing | 2, en.h3.cause.write |
| 테마 | en.h3.opinion.theme | 오래된 동네 재개발, 무엇을 지켜야 할까? (사회) | writing | 3 |

### 7단원 Dear Admissions (`w07-letters`) — 영어 독해와 작문, 이메일·자기소개서, 적용 쓰기

- 문장 형식: 서식 글의 정중한 요청·안내 표현(I am writing to ~, I would appreciate it if ~, Attached is ~, Please find ~)
- 성취기준: [12영독02-05], [12영독02-08]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.letters.words | 진학·서식 단어 | vocab | en.h3.opinion.theme |
| 2 | en.h3.letters.writingto | 서식 글의 요청·안내 표현 | form | 1, en.h2.voices.inversion |
| 3 | en.h3.letters.write | 목적에 맞는 이메일·자기소개서 쓰기 | writing | 2, en.h3.opinion.write |
| 테마 | en.h3.letters.theme | 대학 전 갭이어, 해 볼 만할까? (사회) | writing | 3 |

### 8단원 Read and Cite (`w08-cite`) — 영어 독해와 작문, 학술 글 읽고 인용, 적용 읽기

- 문장 형식: 인용·전달 표현(according to ~, 전달동사 argue/claim/suggest + that, 시제 일치)
- 성취기준: [12영독01-06], [12영독01-09], [12영독02-06]

| # | 노드 ID | 이름 | 영역 | 선수 노드 |
| --- | --- | --- | --- | --- |
| 1 | en.h3.cite.words | 학술·저작권 단어 | vocab | en.h3.letters.theme |
| 2 | en.h3.cite.according | 인용·전달 표현 | form | 1, en.h1.together.suggest |
| 3 | en.h3.cite.read | 학술 글 읽고 출처를 밝혀 인용하기 | reading | 2, en.h3.data.read |
| 테마 | en.h3.cite.theme | AI 그림의 저작권은 누구에게? (예술) | writing | 3 |

## 작업 번호

- T277 이 문서와 검사 준비(성취기준 연결표·감사 수량에 고등 칸).
- 단원 작업은 학년 순서대로 T278~T301 (고1 T278~T285, 고2 T286~T293, 고3 T294~T301). 단원마다 PR 하나(노드 4개 + 단원 평가 + 정답 검사 + 성취기준 연결).
- 병합: 단원 PR 마다 자동 검사와 Codex 리뷰를 거쳐 지적이 없을 때 보호자 확인 후 병합한다(2026-12-24).
