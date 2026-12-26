# 고등 국어 학습 순서 고1~고3 (v0.1, T420)

2022 개정 국어과 교육과정(교육부 고시 제2022-33호 [별책 5])의 고등학교 공통 과목(공통국어1·2)과 일반 선택 과목(화법과 언어, 독서와 작문, 문학)을 바탕으로 24개 단원과 노드 96개를 정한다.
초5~중3 순서는 `k-sequence.md`, 형식은 `docs/content-schema.md` 의 "국어 노드 (T155)" 를 그대로 따른다.

- 보호자 요청(2026-12-25 "고등 국어 과정 작업도 시작하자.", 범위 "24단원, 자동 병합").
- 학년마다 8단원, 단원마다 **개념 노드 3개 + 생각 테마 노드 1개**(`kind: "theme"`, 단원 끝). 단원마다 단원 평가 3회분(75문항). 단원마다 개념 노드 하나에 올림피아드 4층을 둔다.
- 노드 ID는 `k.<학년>.<주제>.<이름>`, 생각 테마는 `k.<학년>.<주제>.theme`. 폴더는 `content/korean/high/<h1|h2|h3>/<wNN-주제>/`.
- 선수 노드: 단원 안에서는 개념 1 → 2 → 3 → 생각 테마 차례. 단원의 첫 노드는 바로 앞 단원의 생각 테마를 선수로 둔다(고1 1단원은 중3 8단원 테마 `k.m3.create.theme`). 잠금은 학교급 안에서만 풀므로(T337) 고등 국어는 중3을 마치지 않아도 고1 1단원 첫 노드부터 열리고, 그 뒤로 한 단원씩 차례로 열린다.
- 영역 키는 초5~중3과 같다: 듣기·말하기 `listen-speak`, 읽기 `reading`, 쓰기 `writing`, 문법 `grammar`, 문학 `literature`, 매체 `media`.

## 과목과 학년

교육과정은 고등학교 과목을 학년에 묶지 않는다. 보통 학교 편성(1학년 공통과목, 2~3학년 일반 선택)을 따라 아래처럼 정한다. 일반 선택 세 과목은 2028학년도 대학수학능력시험 국어 영역의 출제 범위다.

| 학년 | 과목 | 단원 폴더 | 성취기준 수 |
| --- | --- | --- | --- |
| 고1 | 공통국어1 | `w01`~`w04` | 14 ([10공국1-01-01]~[10공국1-06-02]) |
| 고1 | 공통국어2 | `w05`~`w08` | 15 ([10공국2-01-01]~[10공국2-06-02]) |
| 고2 | 화법과 언어 | `w01`~`w05` | 15 ([12화언01-01]~[12화언01-15]) |
| 고2·고3 | 독서와 작문 | 고2 `w06`~`w08`, 고3 `w01`~`w03` | 15 ([12독작01-01]~[12독작01-15]) |
| 고3 | 문학 | `w04`~`w08` | 12 ([12문학01-01]~[12문학01-12]) |

- 성취기준 문장: 공통국어1·2(29개)와 문학(12개)은 공개된 교육과정 정리본에서 옮겼고, 화법과 언어·독서와 작문(각 15개)은 한국교육과정평가원 「2022 개정 교육과정에 따른 최소 성취수준 보장지도 자료」(화법과 언어, 독서와 작문, 문학)의 성취기준 코드·개수와 대조했다. 고시 원문 PDF 는 작업 환경에서 받을 수 없어, 문장은 원문 대조가 더 필요하다.
- 넣지 않은 과목: 진로 선택 `주제 탐구 독서`·`문학과 영상`·`직무 의사소통`, 융합 선택 `독서 토론과 글쓰기`·`매체 의사소통`·`언어생활 탐구`. 보호자와 정한 뒤 따로 더한다. 고등 고전 서재와 이달의 생각거리 고등판도 이번 범위 밖이다.
- 화면: 학교급 "고등" 탭은 이미 있다. 고등 국어 노드가 들어오면 국어 과목에서도 "고등" 탭이 열린다. 과목 이름은 단원 평가 제목에 붙인다(예: "공통국어1 · 대화와 토론 단원 평가").

## 지문 원칙

- 설명문·논설문·대화·기사는 새로 지은 글(`made: true`)로 쓴다. 통계나 사건을 쓸 때는 날짜와 출처를 지문 안에 밝히고, 확인한 사실만 쓴다.
- 문학 지문은 저작권 보호 기간이 끝난 작품(1962년 이전에 세상을 떠난 작가의 작품과 고전)만 원문으로 인용한다. 그 밖의 현대 작품은 줄거리와 특징만 설명한다.
- 성취기준 해설의 "적용 시 고려 사항"을 단원을 만들 때 함께 본다.

## 전체 흐름

| 학년 | 단원 | 과목 | 영역 | 성취기준 | 폴더 | 생각 테마 (분야) |
| --- | --- | --- | --- | --- | --- | --- |
| 고1 | 1 대화와 토론 | 공통국어1 | 듣기·말하기 | 10공국1-01-01, 10공국1-01-02 | `w01-dialogue` | 교내 휴대전화 수거, 계속해야 할까? (사회) |
| 고1 | 2 논증 읽기와 매체 분석 | 공통국어1 | 읽기·쓰기·매체 | 10공국1-02-01, 10공국1-02-02, 10공국1-03-01, 10공국1-06-01 | `w02-argument` | 청년 기본소득, 먼저 시작해야 할까? (경제) |
| 고1 | 3 음운 변동과 언어 실천 | 공통국어1 | 문법·쓰기 | 10공국1-04-01, 10공국1-04-02, 10공국1-04-03, 10공국1-03-02 | `w03-phonology` | 외국어 간판, 우리말로 바꿔야 할까? (사회) |
| 고1 | 4 문학 소통과 매체 제작 | 공통국어1 | 문학·매체 | 10공국1-05-01, 10공국1-05-02, 10공국1-05-03, 10공국1-06-02 | `w04-literature` | 윤동주 「서시」를 영상으로 만든다면? (한국 문학) |
| 고1 | 5 발표와 협상 | 공통국어2 | 듣기·말하기 | 10공국2-01-01, 10공국2-01-02, 10공국2-01-03 | `w05-presentation` | 놀이터 외부인 출입, 이웃끼리 어떻게 합의할까? (사회) |
| 고1 | 6 복합양식 읽기와 매체 비평 | 공통국어2 | 읽기·매체 | 10공국2-02-01, 10공국2-02-02, 10공국2-02-03, 10공국2-06-01 | `w06-multimodal` | 추천 알고리즘, 내 취향을 좁힐까? (시사) |
| 고1 | 7 논증하는 글과 공동 보고서 | 공통국어2 | 쓰기·매체 | 10공국2-03-01, 10공국2-03-02, 10공국2-03-03, 10공국2-06-02 | `w07-report` | 탄소 중립 학교, 무엇부터 바꿀까? (과학) |
| 고1 | 8 국어의 변화와 한국 문학사 | 공통국어2 | 문법·문학 | 10공국2-04-01, 10공국2-04-02, 10공국2-05-01, 10공국2-05-02 | `w08-history` | 『춘향전』을 오늘 다시 쓴다면? (한국 문학) |
| 고2 | 1 언어와 국어의 변화 | 화법과 언어 | 문법 | 12화언01-01, 12화언01-02 | `w01-language` | AI 번역 시대, 외국어를 배워야 할까? (시사) |
| 고2 | 2 품사·문장과 어휘 | 화법과 언어 | 문법 | 12화언01-03, 12화언01-04 | `w02-word` | 공공 기관의 어려운 말, 쉬운 말로 바꿔야 할까? (사회) |
| 고2 | 3 담화의 맥락과 언어의 공공성 | 화법과 언어 | 문법·매체 | 12화언01-05, 12화언01-06, 12화언01-07, 12화언01-14 | `w03-discourse` | 혐오 표현, 어디까지 막아야 할까? (시사) |
| 고2 | 4 대화·발표·연설 | 화법과 언어 | 듣기·말하기 | 12화언01-08, 12화언01-09, 12화언01-10 | `w04-speech` | 학생회 선거 공약, 무엇을 보고 믿을까? (사회) |
| 고2 | 5 토의·토론·협상 | 화법과 언어 | 듣기·말하기 | 12화언01-11, 12화언01-12, 12화언01-13, 12화언01-15 | `w05-debate` | 주 4일제, 우리 사회에 맞을까? (경제) |
| 고2 | 6 자료 탐색과 추론하며 읽기 | 독서와 작문 | 읽기·쓰기 | 12독작01-01, 12독작01-02, 12독작01-03 | `w06-reading` | 종이책과 전자책, 무엇으로 읽을까? (시사) |
| 고2 | 7 평가하며 읽고 고쳐 쓰기 | 독서와 작문 | 읽기·쓰기 | 12독작01-04, 12독작01-05, 12독작01-06 | `w07-revise` | 뉴스 댓글, 실명으로 달아야 할까? (사회) |
| 고2 | 8 인문·예술과 사회·문화 글 | 독서와 작문 | 읽기·쓰기 | 12독작01-07, 12독작01-08 | `w08-humanities` | 해외에 있는 문화유산, 어떻게 하는 것이 좋을까? (예술) |
| 고3 | 1 과학·기술 글과 정보 전달 | 독서와 작문 | 읽기·쓰기 | 12독작01-09, 12독작01-10 | `w01-science` | 원자력 발전, 늘려야 할까? (과학) |
| 고3 | 2 논증하는 글과 성찰하는 글 | 독서와 작문 | 읽기·쓰기 | 12독작01-11, 12독작01-12 | `w02-persuade` | 반려동물 입양 전 교육, 의무로 해야 할까? (사회) |
| 고3 | 3 학습을 위한 글과 매체 | 독서와 작문 | 읽기·쓰기·매체 | 12독작01-13, 12독작01-14, 12독작01-15 | `w03-study` | 학교 도서관, 조용해야만 할까? (사회) |
| 고3 | 4 문학의 기능과 갈래 | 문학 | 문학 | 12문학01-01, 12문학01-02, 12문학01-06 | `w04-function` | 시 한 편이 세상을 바꿀 수 있을까? (한국 문학) |
| 고3 | 5 한국 문학의 흐름과 시대 | 문학 | 문학 | 12문학01-03, 12문학01-04 | `w05-korean` | 『홍길동전』, 오늘의 홍길동은 누구일까? (한국 문학) |
| 고3 | 6 한국 문학과 외국 문학 | 문학 | 문학 | 12문학01-05, 12문학01-10 | `w06-world` | 『심청전』과 『신데렐라』, 행복은 어디서 올까? (세계 문학) |
| 고3 | 7 감상·비평과 매체 속 문학 | 문학 | 문학·매체 | 12문학01-07, 12문학01-09 | `w07-criticism` | 웹툰이 된 고전, 원작을 살렸을까? (예술) |
| 고3 | 8 재구성·창작과 문학의 생활화 | 문학 | 문학 | 12문학01-08, 12문학01-11, 12문학01-12 | `w08-creation` | 『운수 좋은 날』의 김 첨지에게 편지를 쓴다면? (한국 문학) |

## 단원별 노드

표의 선수는 노드 ID 다. 작업 번호는 단원을 만드는 명세 번호다(고1 T421~T428, 고2 T429~T436, 고3 T437~T444).

### 고1 1 대화와 토론 (`w01-dialogue`, T421, 공통국어1)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.dialogue.coop | 대화의 원리와 담화 관습 | listen-speak | k.m3.create.theme |
| 2 | k.h1.dialogue.stock | 필수 쟁점과 논증 구성 | listen-speak | k.h1.dialogue.coop |
| 3 | k.h1.dialogue.judge | 논증을 평가하며 토론하기 | listen-speak | k.h1.dialogue.stock |
| 테마 | k.h1.dialogue.theme | 교내 휴대전화 수거, 계속해야 할까? | writing | k.h1.dialogue.judge |

### 고1 2 논증 읽기와 매체 분석 (`w02-argument`, T422, 공통국어1)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.argument.valid | 논증의 타당성 평가와 재구성 | reading | k.h1.dialogue.theme |
| 2 | k.h1.argument.synthesis | 관심 분야 주제 통합적 읽기 | reading | k.h1.argument.valid |
| 3 | k.h1.argument.agenda | 사회적 의제 매체 분석과 견해 쓰기 | media | k.h1.argument.synthesis |
| 테마 | k.h1.argument.theme | 청년 기본소득, 먼저 시작해야 할까? | writing | k.h1.argument.agenda |

### 고1 3 음운 변동과 언어 실천 (`w03-phonology`, T423, 공통국어1)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.phonology.change | 음운 변동과 발음·표기 | grammar | k.h1.argument.theme |
| 2 | k.h1.phonology.effect | 문법 요소와 어휘의 표현 효과 | grammar | k.h1.phonology.change |
| 3 | k.h1.phonology.community | 언어 공동체와 개성 있는 글 | writing | k.h1.phonology.effect |
| 테마 | k.h1.phonology.theme | 외국어 간판, 우리말로 바꿔야 할까? | writing | k.h1.phonology.community |

### 고1 4 문학 소통과 매체 제작 (`w04-literature`, T424, 공통국어1)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.literature.communication | 문학 소통의 특성 | literature | k.h1.phonology.theme |
| 2 | k.h1.literature.genre | 갈래에 따른 형상화 방법 | literature | k.h1.literature.communication |
| 3 | k.h1.literature.create | 작품 구성 요소와 매체 자료 제작 | media | k.h1.literature.genre |
| 테마 | k.h1.literature.theme | 윤동주 「서시」를 영상으로 만든다면? | writing | k.h1.literature.create |

### 고1 5 발표와 협상 (`w05-presentation`, T425, 공통국어2)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.presentation.audience | 청중 분석과 질의응답 | listen-speak | k.h1.literature.theme |
| 2 | k.h1.presentation.negotiate | 쟁점과 이해관계를 고려한 협상 | listen-speak | k.h1.presentation.audience |
| 3 | k.h1.presentation.responsibility | 말의 영향력과 책임 | listen-speak | k.h1.presentation.negotiate |
| 테마 | k.h1.presentation.theme | 놀이터 외부인 출입, 이웃끼리 어떻게 합의할까? | writing | k.h1.presentation.responsibility |

### 고1 6 복합양식 읽기와 매체 비평 (`w06-multimodal`, T426, 공통국어2)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.multimodal.multimodal | 복합양식 글의 관점과 의도 평가 | reading | k.h1.presentation.theme |
| 2 | k.h1.multimodal.compare | 관점과 형식이 다른 글 주제 통합적 읽기 | reading | k.h1.multimodal.multimodal |
| 3 | k.h1.multimodal.critique | 사회적 독서와 매체 비평 | media | k.h1.multimodal.compare |
| 테마 | k.h1.multimodal.theme | 추천 알고리즘, 내 취향을 좁힐까? | writing | k.h1.multimodal.critique |

### 고1 7 논증하는 글과 공동 보고서 (`w07-report`, T427, 공통국어2)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.report.ethics | 작문 관습과 쓰기 윤리 | writing | k.h1.multimodal.theme |
| 2 | k.h1.report.toulmin | 논증 요소와 논증하는 글 | writing | k.h1.report.ethics |
| 3 | k.h1.report.report | 공동 보고서와 매체 변화 | media | k.h1.report.toulmin |
| 테마 | k.h1.report.theme | 탄소 중립 학교, 무엇부터 바꿀까? | writing | k.h1.report.report |

### 고1 8 국어의 변화와 한국 문학사 (`w08-history`, T428, 공통국어2)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h1.history.change | 국어의 변화와 국어문화 | grammar | k.h1.report.theme |
| 2 | k.h1.history.spelling | 한글 맞춤법의 원리 | grammar | k.h1.history.change |
| 3 | k.h1.history.literary | 한국 문학사의 흐름과 주체적 해석 | literature | k.h1.history.spelling |
| 테마 | k.h1.history.theme | 『춘향전』을 오늘 다시 쓴다면? | writing | k.h1.history.literary |

### 고2 1 언어와 국어의 변화 (`w01-language`, T429, 화법과 언어)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.language.nature | 언어와 인간의 삶 | grammar | k.h1.history.theme |
| 2 | k.h2.language.history | 국어와 국어생활의 시대별 변화 | grammar | k.h2.language.nature |
| 3 | k.h2.language.pronounce | 표준 발음법 | grammar | k.h2.language.history |
| 테마 | k.h2.language.theme | AI 번역 시대, 외국어를 배워야 할까? | writing | k.h2.language.pronounce |

### 고2 2 품사·문장과 어휘 (`w02-word`, T430, 화법과 언어)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.word.pos | 품사로 언어 자료 분석하기 | grammar | k.h2.language.theme |
| 2 | k.h2.word.sentence | 문장 구조 분석하기 | grammar | k.h2.word.pos |
| 3 | k.h2.word.word | 단어의 짜임과 의미 관계 | grammar | k.h2.word.sentence |
| 테마 | k.h2.word.theme | 공공 기관의 어려운 말, 쉬운 말로 바꿔야 할까? | writing | k.h2.word.word |

### 고2 3 담화의 맥락과 언어의 공공성 (`w03-discourse`, T431, 화법과 언어)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.discourse.attitude | 화자의 태도를 드러내는 어휘와 문법 요소 | grammar | k.h2.word.theme |
| 2 | k.h2.discourse.cohesion | 응집성 있는 담화 구성 | grammar | k.h2.discourse.attitude |
| 3 | k.h2.discourse.public | 언어의 공공성과 국어생활 성찰 | media | k.h2.discourse.cohesion |
| 테마 | k.h2.discourse.theme | 혐오 표현, 어디까지 막아야 할까? | writing | k.h2.discourse.public |

### 고2 4 대화·발표·연설 (`w04-speech`, T432, 화법과 언어)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.speech.self | 자아 개념과 협력적 대화 | listen-speak | k.h2.discourse.theme |
| 2 | k.h2.speech.present | 언어·준언어·비언어 표현 전략 발표 | listen-speak | k.h2.speech.self |
| 3 | k.h2.speech.ethos | 공신력과 설득 전략 연설 | listen-speak | k.h2.speech.present |
| 테마 | k.h2.speech.theme | 학생회 선거 공약, 무엇을 보고 믿을까? | writing | k.h2.speech.ethos |

### 고2 5 토의·토론·협상 (`w05-debate`, T433, 화법과 언어)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.debate.discuss | 토의로 공동체 문제 해결하기 | listen-speak | k.h2.speech.theme |
| 2 | k.h2.debate.cross | 반대 신문식 토론 | listen-speak | k.h2.debate.discuss |
| 3 | k.h2.debate.negotiate | 협상과 담화 관습 | listen-speak | k.h2.debate.cross |
| 테마 | k.h2.debate.theme | 주 4일제, 우리 사회에 맞을까? | writing | k.h2.debate.negotiate |

### 고2 6 자료 탐색과 추론하며 읽기 (`w06-reading`, T434, 독서와 작문)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.reading.literacy | 문어 의사소통의 특성 | reading | k.h2.debate.theme |
| 2 | k.h2.reading.select | 가치 있는 자료 탐색과 선별 | reading | k.h2.reading.literacy |
| 3 | k.h2.reading.infer | 드러나지 않은 정보 추론하기 | reading | k.h2.reading.select |
| 테마 | k.h2.reading.theme | 종이책과 전자책, 무엇으로 읽을까? | writing | k.h2.reading.infer |

### 고2 7 평가하며 읽고 고쳐 쓰기 (`w07-revise`, T435, 독서와 작문)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.revise.evaluate | 관점·의도·이념을 평가하며 읽기 | reading | k.h2.reading.theme |
| 2 | k.h2.revise.strategy | 내용 조직 방법과 표현 전략 | writing | k.h2.revise.evaluate |
| 3 | k.h2.revise.revise | 분석적으로 고쳐 쓰기 | writing | k.h2.revise.strategy |
| 테마 | k.h2.revise.theme | 뉴스 댓글, 실명으로 달아야 할까? | writing | k.h2.revise.revise |

### 고2 8 인문·예술과 사회·문화 글 (`w08-humanities`, T436, 독서와 작문)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h2.humanities.humanities | 인문 글 읽고 삶에 대한 생각 쓰기 | reading | k.h2.revise.theme |
| 2 | k.h2.humanities.art | 예술 글 읽고 감상 쓰기 | writing | k.h2.humanities.humanities |
| 3 | k.h2.humanities.society | 사회·역사 글 읽고 관점 쓰기 | writing | k.h2.humanities.art |
| 테마 | k.h2.humanities.theme | 해외에 있는 문화유산, 어떻게 하는 것이 좋을까? | writing | k.h2.humanities.society |

### 고3 1 과학·기술 글과 정보 전달 (`w01-science`, T437, 독서와 작문)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.science.science | 과학·기술 글 읽기 | reading | k.h2.humanities.theme |
| 2 | k.h3.science.explain | 개념과 현상을 설명하는 글 | writing | k.h3.science.science |
| 3 | k.h3.science.inform | 정보를 조직해 전달하는 글 | writing | k.h3.science.explain |
| 테마 | k.h3.science.theme | 원자력 발전, 늘려야 할까? | writing | k.h3.science.inform |

### 고3 2 논증하는 글과 성찰하는 글 (`w02-persuade`, T438, 독서와 작문)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.persuade.evidence | 타당한 근거 수집과 설득 전략 | writing | k.h3.science.theme |
| 2 | k.h3.persuade.argue | 논증하는 글 쓰기 | writing | k.h3.persuade.evidence |
| 3 | k.h3.persuade.reflect | 정서 표현과 자기 성찰의 글 | writing | k.h3.persuade.argue |
| 테마 | k.h3.persuade.theme | 반려동물 입양 전 교육, 의무로 해야 할까? | writing | k.h3.persuade.reflect |

### 고3 3 학습을 위한 글과 매체 (`w03-study`, T439, 독서와 작문)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.study.study | 주제 통합적으로 읽고 학습을 위한 글 쓰기 | writing | k.h3.persuade.theme |
| 2 | k.h3.study.media | 매체 유형과 특성을 고려한 읽기·쓰기 | media | k.h3.study.study |
| 3 | k.h3.study.discourse | 독서·작문 관습과 담론 참여 | writing | k.h3.study.media |
| 테마 | k.h3.study.theme | 학교 도서관, 조용해야만 할까? | writing | k.h3.study.discourse |

### 고3 4 문학의 기능과 갈래 (`w04-function`, T440, 문학)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.function.function | 문학의 인식적·윤리적·미적 기능 | literature | k.h3.study.theme |
| 2 | k.h3.function.context | 갈래의 특성과 문학의 맥락 | literature | k.h3.function.function |
| 3 | k.h3.function.form | 내용과 형식의 긴밀한 연관 | literature | k.h3.function.context |
| 테마 | k.h3.function.theme | 시 한 편이 세상을 바꿀 수 있을까? | writing | k.h3.function.form |

### 고3 5 한국 문학의 흐름과 시대 (`w05-korean`, T441, 문학)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.korean.poetry | 고전 시가의 흐름 | literature | k.h3.function.theme |
| 2 | k.h3.korean.prose | 고전 산문과 소설의 흐름 | literature | k.h3.korean.poetry |
| 3 | k.h3.korean.modern | 근현대 문학과 시대 상황 | literature | k.h3.korean.prose |
| 테마 | k.h3.korean.theme | 『홍길동전』, 오늘의 홍길동은 누구일까? | writing | k.h3.korean.modern |

### 고3 6 한국 문학과 외국 문학 (`w06-world`, T442, 문학)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.world.compare | 한국 작품과 외국 작품 비교하기 | literature | k.h3.korean.theme |
| 2 | k.h3.world.universal | 한국 문학의 보편성과 특수성 | literature | k.h3.world.compare |
| 3 | k.h3.world.self | 문학으로 자아 성찰과 타자 이해 | literature | k.h3.world.universal |
| 테마 | k.h3.world.theme | 『심청전』과 『신데렐라』, 행복은 어디서 올까? | writing | k.h3.world.self |

### 고3 7 감상·비평과 매체 속 문학 (`w07-criticism`, T443, 문학)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.criticism.appreciate | 공감적·비판적·창의적 감상 | literature | k.h3.world.theme |
| 2 | k.h3.criticism.criticism | 작품 비평하기 | literature | k.h3.criticism.appreciate |
| 3 | k.h3.criticism.adaptation | 매체로 구현된 작품 | media | k.h3.criticism.criticism |
| 테마 | k.h3.criticism.theme | 웹툰이 된 고전, 원작을 살렸을까? | writing | k.h3.criticism.adaptation |

### 고3 8 재구성·창작과 문학의 생활화 (`w08-creation`, T444, 문학)

| 번호 | 노드 | 제목 | 영역 | 선수 |
| --- | --- | --- | --- | --- |
| 1 | k.h3.creation.rewrite | 새로운 시각으로 작품 재구성하기 | literature | k.h3.criticism.theme |
| 2 | k.h3.creation.create | 주체적인 관점에서 창작하기 | literature | k.h3.creation.rewrite |
| 3 | k.h3.creation.community | 공동체의 문제와 문학 생활화 | literature | k.h3.creation.create |
| 테마 | k.h3.creation.theme | 『운수 좋은 날』의 김 첨지에게 편지를 쓴다면? | writing | k.h3.creation.community |
