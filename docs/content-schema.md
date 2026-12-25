# 학습 콘텐츠 데이터 형식 (v0.2)

학습 콘텐츠는 코드와 분리해 `content/` 아래 JSON 파일로 둔다. 개념 노드 하나 = 파일 하나.
기계 검증용 스키마는 `content/schema/concept-node.schema.json`, 예시는 `content/math/elementary/e5/w04-fractions/m.e5.frac.simplify.json`.

## 폴더 구조

T111(2026-12-15)부터 **과목 → 학교급 → 학년** 세 층이다. 과목·학교급·학년 목록과 순서는 `src/lib/content/catalog.ts` 한 곳에 있고, 이 순서가 학습 순서다(폴더 이름 알파벳 순서가 아니다).

```
content/
  schema/concept-node.schema.json
  meta/feedback.json
  math/                      # 과목
    elementary/              # 학교급: elementary 초등, middle 중등, high 고등
      e5/                    # 학년: 초등 e4~e6, 중등 m1~m3, 고등 h1~h3
        fractions/           # 단원 폴더 (이름 순서가 단원 안 순서)
          m.e5.frac.simplify.json
        unit-tests/          # 단원 평가 (T64)
        challenges/          # 단원 도전 (T12)
      e6/
    middle/
      m1/ m2/ m3/
    high/                    # 고등 과정 자리 (아직 비어 있음)
```

- 노드의 `subject`·`grade`, 단원 평가·단원 도전의 `grade` 는 들어 있는 폴더와 같아야 한다. 다르면 불러오기와 `npm run validate:content` 가 실패한다.
- 목록에 없는 과목·학교급 폴더, 학교급에 맞지 않는 학년 폴더(예: `elementary/m1`)도 실패로 본다.

### 새 과목 넣기

1. `src/lib/content/catalog.ts` 의 `SUBJECTS` 에서 그 과목을 `active: true` 로 바꾼다(목록에 없으면 `types.ts` 의 `Subject` 와 스키마 `subject` 에 먼저 추가).
2. `content/<과목>/<학교급>/<학년>/<단원 폴더>/` 에 노드를 둔다. 불러오기 코드는 고치지 않아도 된다.
3. 노드 ID 첫 칸은 과목 약자로 정한다(수학 `m`, 과학 `s`). 다른 과목은 명세에서 정한다.
4. 영역(`domain`)과 단계 순서는 과목마다 명세로 먼저 정한다. 과학은 아래 "과학 노드 (T113)", 국어는 "국어 노드 (T155)", 영어는 "영어 노드 (T200)".

## 과학 노드 (T113)

- 폴더: `content/science/<학교급>/<학년>/<단원 폴더>/`, ID 예: `s.e5.strata.layer`.
- 영역: `motion-energy` 운동과 에너지, `matter` 물질, `life` 생명, `earth-space` 지구와 우주, `science-society` 과학과 사회.
- 단계는 같은 키를 쓰고 이름만 다르며, `creative`(창의 사고)가 하나 더 있다. 순서: `concept` 기본 개념(3) → `principle` 원리(3, 설명 1개는 `self-check`) → `reallife` 탐구(3) → `apply` 추리(5) → `creative` 창의 사고(2, 모두 `self-check`) → `deepen` 더 생각해 보기(2, 선택). 과학 노드는 `creative` 가 꼭 있고, 다른 과목 노드에는 없다(스키마가 검사).
- 익힘 판정은 수학처럼 `apply`(추리) 통과로 한다. 추리를 통과하면 진도는 창의 사고로 넘어간다.
- 쉬어가기 카드: `story` 재미난 과학 이야기, `person` 과학자의 어린 시절(출처 https + `reviewed`), `field` 실생활 속 과학. 노드마다 1장 이상, 단원 안에 세 종류가 모두 있게 쓴다.
- 영재 트랙·올림피아드 4층·단원 평가(3회 × 25문항)는 수학과 같은 형식이다. 사고력 태그는 `observe` 관찰, `classify` 분류, `measure` 측정, `predict` 예상, `infer` 추리, `variables` 변인 통제, `model` 모형, `data` 자료 해석.
- 상자그림은 시각 도구 `box-plot`(`{ "caption", "min", "max", "step", "sets": [{ "label", "values": [...] }], "showValues"?, "editable"? }`, T268). 자료를 그대로 적으면 도구가 다섯 수(개수가 홀수면 가운데 값은 두 절반에 넣지 않음)를 구해 그린다. `editable` 이면 아이가 자료를 적어 그려 볼 수 있다(저장하지 않음).
- 실험 결과표는 시각 도구 `data-table`(`{ "caption", "headers": [...], "rows": [[...]] }`, 모르는 칸은 `"?"`), 꺾은선 그래프는 `coord-plane` 의 `xLabel`·`yLabel`·`polylines` 로 그린다.
- 과학 장면 그림 (T116)은 시각 도구 `science-scene`: `{ "alt", "caption"?, "width"?(기본 480), "height"?(기본 300), "background"?, "shapes": [...], "frames"?: ["장면 이름", ...] }`. 도형 종류는 `rect`·`circle`·`ellipse`·`line`(arrow)·`ray`(빛의 길, 마디마다 화살촉)·`polygon`·`path`·`text`·`icon`(이모지 한 개)이고, 색은 이름(`sand`·`mud`·`pebble`·`water`·`light`·`ray` 등, `src/lib/content/scene.ts` 의 `SCENE_COLORS`)이나 `#rrggbb`, 무늬는 `pebbles`·`sand`·`mud`·`stripes`·`dots`·`waves`·`bubbles`. 도형에 `frames: [번호]` 를 주면 그 장면에서만 보이고, 아이는 ◀ ▶ 버튼으로 과정을 한 장씩 넘겨 본다(저절로 넘어가지 않음). `animate` 는 `draw`(선이 그려짐)·`fade`·`drop`(위에서 내려와 쌓임)이고 움직임 줄이기 설정에서는 꺼진다. 글자는 viewBox 폭 480 기준 19 이상(`sceneMinFont`). 규칙 검사는 `validateScene`.
- 과학 장면 그림 검토 기준 (T123, 보호자 2026-12-15 "이런 애매한 그림 없도록"): 그림을 넣기 전에 PNG로 그려 옆 글(소개 글·문제)과 나란히 놓고 확인한다. (1) 그림이 옆 글의 말과 맞아야 한다(글이 "두께가 달라"면 그림 속 두께도 눈에 띄게 다르다). (2) 실제 모습과 닮아야 한다(지층 경계는 조금씩 울퉁불퉁, 그림자 끝은 물체 모서리를 스치는 빛이 정한다). (3) 일부러 만든 듯한 대칭·반복·격자 배치처럼 잘못 배울 수 있는 무늬를 쓰지 않는다. (4) 색이나 모양으로 보이는 성질은 실제로 그런 것만 쓴다(무색 설탕물에 색을 칠하지 않고, 색이 필요하면 황설탕처럼 실제로 색이 있는 물질로 바꾼다). (5) 같은 이름을 두 곳에 붙이거나 화살표의 시작과 끝이 모호하지 않게 한다. (6) 문제 그림은 상황만 보여 주고 정답을 보여 주지 않는다.
- 과학 노드마다 기본 개념·원리·탐구 소개에 장면 그림을 하나 이상 두고, 노드 전체에 장면 그림 5개 이상, 단원마다 넘겨 보는 과정 그림 하나 이상을 둔다(보호자 2026-12-15 "시각적 자료도 충분히"). 문제에 붙이는 그림은 상황만 보여 주고 정답을 그려 넣지 않는다.
- 집에서 해 볼 활동은 안전한 생활 재료만 쓰고 필요하면 "보호자와 함께"를 적는다. 불·산·염기를 쓰는 실험은 화면 속 결과로만 다룬다.

## 국어 노드 (T155)

- 폴더: `content/korean/<학교급>/<학년>/<단원 폴더>/`, ID 예: `k.e5.summary.main-sentence`.
- 영역: `listen-speak` 듣기·말하기, `reading` 읽기, `writing` 쓰기, `grammar` 문법, `literature` 문학, `media` 매체.
- 노드 종류 `kind`: 없거나 `"concept"` 이면 개념 노드, `"theme"` 이면 생각 테마(논술형) 노드. `theme` 은 국어·영어 노드에만 쓸 수 있다(스키마가 검사).
- 개념 노드 단계(과학과 같은 6개 키, `creative` 필수): `concept` 기본 개념(3) → `principle` 원리(3, 설명 1개는 `self-check`) → `reallife` 실제 글 읽기(3) → `apply` 응용(5) → `creative` 내 생각 쓰기(2, `self-check` 또는 `essay`) → `deepen` 더 생각해 보기(2, 선택). 익힘은 다른 과목처럼 `apply` 통과로.
- 생각 테마 노드 단계: `concept` 읽고 확인(2, 채점) → `principle` 쟁점 찾기(2, 채점) → `reallife` 근거 나누기(2, 채점) → `apply` 내 생각 쓰기(1, `essay`) → `creative` 반대편 생각(1, `essay`) → `deepen` 예시 글 견주기(1, `essay`, 선택). 첫 단계 안내에 지문(`passage`)이 꼭 있다. **`creative` 까지 끝내면 익힘**이 되고 간격 복습은 잡지 않는다. 생각 테마에는 영재 트랙을 두지 않는다.
- 지문 블록(안내 `intro` 에 넣음): `{ "type": "passage", "title"?, "paragraphs": ["...", ...], "source"?, "made"? }`. 문단마다 번호와 듣기 버튼이 붙고, 문제 화면에서도 왼쪽 칸에 남는다. 직접 지어 쓴 글은 `"made": true`("공부를 위해 만든 이야기예요"), 실제 자료를 바탕으로 한 글은 `source` 에 출처를 적는다. 현대 문학 원문·시중 번역본·신문 기사 문장은 옮기지 않는다.
- 쉬어가기 카드: `person` 작가 이야기(출처 https + `reviewed`), `history` 낱말의 역사, `field` 생활 속 국어, `puzzle` 낱말 퍼즐, `story` 오늘의 생각 질문. 개념 노드마다 1장 이상.
- 사고력 태그: `infer` 추론, `evaluate` 평가와 비판, `structure` 글의 짜임, `vocab` 어휘, `grammar` 어법, `perspective` 관점, `argue` 논증, `create` 창의 표현. 올림피아드 4층은 `choice`·`text`·`highlight`·`order`·`match` 만 쓴다.
- 아이가 쓴 긴 글은 문제 기록(`attempts.response`)에 남고, 보호자 화면 "글 모아 보기"(`/parent/writing`)에서 볼 수 있다.

## 영어 노드 (T200)

- 폴더: `content/english/<학교급>/<학년>/<단원 폴더>/`, ID 예: `en.e5.day.words`, 월드 테마 `en.e5.day.theme`.
- 영역: `listening` 듣기, `speaking` 말하기, `reading` 읽기, `writing` 쓰기, `vocab` 단어, `form` 문장 규칙.
- 개념 노드 단계(6개 키, `creative` 필수): `concept` 단어와 소리(3) → `principle` 문장 규칙(3, 설명 1개는 `self-check`) → `reallife` 듣고 읽기(3) → `apply` 응용(5) → `creative` 말하고 쓰기(2, `self-check`·`essay`·`speak`) → `deepen` 더 해 보기(2, 선택). 익힘은 `apply` 통과로.
- 월드 테마 노드 단계: `concept` 읽고 확인(2, 채점) → `principle` 핵심 표현(2, 채점) → `reallife` 의견 표현(2, 채점) → `apply` 내 생각 쓰기(1, `essay`) → `creative` 반대편 생각(1, `essay`) → `deepen` 예시 글 듣기(1, `essay` 또는 `speak`, 선택). 첫 단계에 영어 지문이 꼭 있다. `creative` 까지 끝내면 익힘.
- 듣기 문제: 문제에 `"audio": "영어 문장"` 을 주면 🔊 듣기·🐢 천천히 버튼이 생기고 글자는 숨긴다. 답 형식은 무엇이든 쓸 수 있다.
- 받아쓰기: `{ "kind": "text", "accept": [...], "lang": "en" }`. 대소문자·문장 부호·굽은 따옴표는 따지지 않고, 낱말 사이 띄어쓰기는 한 칸으로 맞춰 비교한다(붙여 쓰면 다른 답).
- 문장 만들기: `{ "kind": "order", "items": [...], "correct": [...], "sentence": true }`. 단어 카드 최대 8장.
- 따라 말하기: 문제 종류 `speak`, `{ "kind": "speak", "text": "What time do you get up?" }`. 듣고 녹음해 비교한 뒤 스스로 고른다(점수 없음). 녹음은 저장·전송하지 않는다. 단원 평가에는 쓸 수 없다.
- 단어 상자: 지문 블록에 `"glossary": [{ "word": "get up", "meaning": "일어나다" }]`.
- 영어 과목 화면의 듣기 버튼은 한글은 한국어, 영어는 영어 목소리로 나눠 읽는다.
- 쉬어가기 카드: `person` 영어권 인물(출처 https + `reviewed`), `history` 단어의 역사, `field` 세계의 생활, `puzzle` 단어 퍼즐, `story` 오늘의 영어 속담. 개념 노드마다 1장 이상.
- 사고력 태그: `listen` 듣기 이해, `read` 읽기 이해, `express` 영어 표현, `culture` 문화 이해 + 국어와 함께 쓰는 `vocab`·`grammar`·`infer`.
- 지문은 교과서·시중 교재 문장을 옮기지 않고 새로 쓴다. 고전은 저작권이 끝난 작품만 쉬운 영어로 다시 쓴다.

## 노드 ID 규칙

`과목.학년.주제.개념` 소문자·점 구분. 예: `m.e5.frac.simplify` (수학·초5·분수·약분).
ID는 한 번 정하면 바꾸지 않는다(학습 기록이 ID에 묶인다).

## 개념 노드 필드

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| id | O | 노드 ID |
| version | O | 콘텐츠 형식 버전, 현재 `0.1` |
| subject | O | `math`, `science`, `korean`, `english` |
| grade | O | `e4`~`e6`, `m1`~`m3` (향후 `h1`~`h3`) |
| domain | O | 수학: `number-operation` 수와 연산, `change-relation` 변화와 관계, `geometry-measurement` 도형과 측정, `data-probability` 자료와 가능성. 과학: 위 "과학 노드 (T113)". 국어: 위 "국어 노드 (T155)". 영어: 위 "영어 노드 (T200)" |
| kind | - | `concept`(기본) 또는 `theme`(국어 생각 테마 T155, 영어 월드 테마 T200) |
| title | O | 아이에게 보이는 이름 |
| summary | O | 한 문장 요약 |
| prerequisites | O | 선수 노드 ID 배열 (없으면 빈 배열) |
| estimatedMinutes | O | 5단계 전체 예상 시간(분) |
| stages | O | 수학 `concept`, `principle`, `reallife`, `apply`, `deepen` 다섯 단계. 과학·국어·영어는 `creative` 를 더한 여섯 단계 |
| breakCards | - | 쉬어가기 카드 배열 |
| misconceptions | - | 이 개념의 대표 오개념 목록 (튜터·채점 피드백에 사용) |

## 단계(stage)

| 필드 | 설명 |
| --- | --- |
| intro | 화면에 보여 줄 블록 배열. `{ "type": "text", "md": "..." }` 또는 `{ "type": "visual", "tool": "...", "config": {...} }` |
| problems | 문제 배열 |
| pass | 통과 기준 `{ "minCorrect": 2, "of": 3 }`. `deepen` 단계는 `"optional": true` |

## 문제(problem)

| 필드 | 설명 |
| --- | --- |
| id | 노드 안에서 유일한 ID (예: `c1`, `p2`) |
| type | `number`, `fraction`, `choice`, `multi-answer`, `explain`, `create`, `order`, `match` |
| prompt | 지문 (마크다운 + KaTeX `$...$`) |
| visual | (선택) 문제와 함께 띄울 시각 도구 |
| answer | 정답 규격 (아래) |
| hints | (선택) 힌트 사다리 1~5단계 문장 배열. 없으면 2단계에서 AI 튜터가 생성 |
| wrongAnswers | (선택) 예상 오답 → 오개념 ID 매핑 `[{ "value": ..., "misconception": "subtract-same" }]` |

### 정답 규격(answer.kind)

| kind | 예 | 채점 방법 |
| --- | --- | --- |
| `number` | `{ "kind": "number", "value": 12 }` | 값 일치. `"signed": true` 면 입력칸 옆에 부호(+/−) 버튼이 생겨 음수를 답할 수 있다(T41) |
| `fraction` | `{ "kind": "fraction", "value": [2,3], "acceptEquivalent": true, "requireSimplest": false, "rejectValues": [[8,12]] }` | `acceptEquivalent`면 크기가 같으면 정답, `requireSimplest`면 기약분수만 정답, `rejectValues`는 오답 처리. `"mixed": true` 면 자연수 칸이 있는 대분수 입력(정답 `value`는 가분수로, 예: 2⅓ → `[7,3]`). 분수 부분이 분모 이상이면 다시 쓰기 안내(T14). `"signed": true` 면 부호(+/−) 버튼이 있어 음수 분수도 답할 수 있다(T41) |
| `choice` | `{ "kind": "choice", "options": ["..."], "correct": [0] }` | 선택 인덱스 집합 일치 |
| `fraction-set` | `{ "kind": "fraction-set", "values": [[4,6],[6,9]], "exact": true }` | 아이 답의 집합 = 정답 집합 (여러 답 찾기) |
| `rule` | `{ "kind": "rule", "rule": "equivalent-fraction", "params": { "to": [3,4], "notEqual": true } }` | 규칙 함수로 판정 (문제 만들기·열린 문제) |
| `self-check` | `{ "kind": "self-check", "rubric": ["...", "..."] }` | 자동 채점 안 함. 아이가 기준표로 스스로 확인, 2단계부터 튜터 피드백 |
| `order` | `{ "kind": "order", "items": ["굳는다", "쌓인다", "누른다"], "correct": [1, 2, 0] }` | 순서 맞추기(T113). 아이가 카드를 차례대로 놓은 순서 = `correct`(items 번호). `items` 는 정답 순서와 다르게 섞어 쓴다. 화면은 카드를 다시 섞어 보인다(T337, 같은 문제는 늘 같은 차례, 정답 순서 그대로는 보이지 않음). 3~6개 |
| `match` | `{ "kind": "match", "left": ["진흙", "모래"], "right": ["사암", "이암"], "correct": [1, 0] }` | 짝 맞추기(T113). `left[i]` 의 짝이 `right[correct[i]]`. 모두 맞아야 정답, 안 고른 칸이 있으면 입력 안내. 화면은 `right` 보기를 섞어 보인다(T337) |

| `text` | `{ "kind": "text", "accept": ["용돈 기입장", "용돈기입장"] }` | 짧은 답(T155). 앞뒤 공백·띄어쓰기·끝 문장 부호를 빼고 `accept` 중 하나와 같으면 정답. 빈칸은 입력 안내 |
| `highlight` | `{ "kind": "highlight", "sentences": ["...", "..."], "correct": [2] }` | 근거 고르기(T155). 문장 카드를 눌러 칠한 묶음 = `correct`. 2~8문장 |
| `essay` | `{ "kind": "essay", "minChars": 30, "maxChars": 600, "rubric": ["...", "..."], "frame": "나는 ___라고 생각한다." }` | 긴 글(T155). 자동 채점 안 함, 스스로 점검. `minChars` 보다 짧으면 "조금만 더 써 볼까?" 입력 안내. `maxChars` 기본 2000. 단원 평가에는 쓸 수 없다 |

`rule` 의 규칙 함수 목록은 채점 엔진(T05)에서 관리한다. v0.1 규칙: `equivalent-fraction`.

## 쉬어가기 카드(breakCards)

`{ "after": "principle" | "apply", "type": "history" | "person" | "field" | "puzzle" | "story", "title": "...", "md": "...", "sources": ["url"], "reviewed": false }` (`story` 는 과학 이야기, T113)

`reviewed: true` 가 되기 전까지 카드는 화면에 노출하지 않는다. `history`, `person` 카드는 `sources` 에 https 출처를 1개 이상 달아야 `reviewed: true` 로 올릴 수 있다(T15, 콘텐츠 테스트가 검사).

## v0.2 추가: 영재 심화 트랙 (T11)

- `version`: `"0.1"` 또는 `"0.2"`. 트랙(`gifted`)을 쓰는 노드는 `"0.2"`.
- 문제 공통 선택 필드: `tags`(사고력 태그 `number-theory`·`combinatorics`·`pattern`·`geometry`·`logic`·`proof`), `solution`(풀이 마크다운).
- 정답 규격 `number-set`: `{ "kind": "number-set", "values": [2, 3, 5], "exact": true }` — 여러 정수를 모두 찾기.
- 노드 선택 필드 `gifted`:

| 필드 | 설명 |
| --- | --- |
| tiers | 층 배열 `{ tier: 1|2|3, intro, problems, pass: { minCorrect, of } }`. 층 번호는 1부터 차례로 |
| requires | (선택) 3층을 열려면 함께 익혀야 하는 다른 노드 |
| preview | (선택) 다음 학년 미리 보기 `{ nodeId?, md }` |

트랙 문제는 `tags`, `hints`(3개 이상), `solution` 이 필수다. 정답은 `tests/content/` 에 완전 탐색 검증을 함께 둔다.
