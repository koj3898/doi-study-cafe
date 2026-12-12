# 학습 콘텐츠 데이터 형식 (v0.1)

학습 콘텐츠는 코드와 분리해 `content/` 아래 JSON 파일로 둔다. 개념 노드 하나 = 파일 하나.
기계 검증용 스키마는 `content/schema/concept-node.schema.json`, 예시는 `content/math/e5/fractions/m.e5.frac.simplify.json`.

## 폴더 구조

```
content/
  schema/concept-node.schema.json
  math/
    e5/            # 초5 (e=초등, m=중등: m1, m2, m3)
      fractions/
        m.e5.frac.simplify.json
    graph.json     # (T05에서 생성) 전체 노드 선수 관계 색인
```

## 노드 ID 규칙

`과목.학년.주제.개념` 소문자·점 구분. 예: `m.e5.frac.simplify` (수학·초5·분수·약분).
ID는 한 번 정하면 바꾸지 않는다(학습 기록이 ID에 묶인다).

## 개념 노드 필드

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| id | O | 노드 ID |
| version | O | 콘텐츠 형식 버전, 현재 `0.1` |
| subject | O | `math` (향후 `science`, `english`, `korean`) |
| grade | O | `e4`~`e6`, `m1`~`m3` (향후 `h1`~`h3`) |
| domain | O | `number-operation` 수와 연산, `change-relation` 변화와 관계, `geometry-measurement` 도형과 측정, `data-probability` 자료와 가능성 |
| title | O | 아이에게 보이는 이름 |
| summary | O | 한 문장 요약 |
| prerequisites | O | 선수 노드 ID 배열 (없으면 빈 배열) |
| estimatedMinutes | O | 5단계 전체 예상 시간(분) |
| stages | O | `concept`, `principle`, `reallife`, `apply`, `deepen` 다섯 단계 |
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
| type | `number`, `fraction`, `choice`, `multi-answer`, `explain`, `create` |
| prompt | 지문 (마크다운 + KaTeX `$...$`) |
| visual | (선택) 문제와 함께 띄울 시각 도구 |
| answer | 정답 규격 (아래) |
| hints | (선택) 힌트 사다리 1~5단계 문장 배열. 없으면 2단계에서 AI 튜터가 생성 |
| wrongAnswers | (선택) 예상 오답 → 오개념 ID 매핑 `[{ "value": ..., "misconception": "subtract-same" }]` |

### 정답 규격(answer.kind)

| kind | 예 | 채점 방법 |
| --- | --- | --- |
| `number` | `{ "kind": "number", "value": 12 }` | 값 일치 |
| `fraction` | `{ "kind": "fraction", "value": [2,3], "acceptEquivalent": true, "requireSimplest": false, "rejectValues": [[8,12]] }` | `acceptEquivalent`면 크기가 같으면 정답, `requireSimplest`면 기약분수만 정답, `rejectValues`는 오답 처리 |
| `choice` | `{ "kind": "choice", "options": ["..."], "correct": [0] }` | 선택 인덱스 집합 일치 |
| `fraction-set` | `{ "kind": "fraction-set", "values": [[4,6],[6,9]], "exact": true }` | 아이 답의 집합 = 정답 집합 (여러 답 찾기) |
| `rule` | `{ "kind": "rule", "rule": "equivalent-fraction", "params": { "to": [3,4], "notEqual": true } }` | 규칙 함수로 판정 (문제 만들기·열린 문제) |
| `self-check` | `{ "kind": "self-check", "rubric": ["...", "..."] }` | 자동 채점 안 함. 아이가 기준표로 스스로 확인, 2단계부터 튜터 피드백 |

`rule` 의 규칙 함수 목록은 채점 엔진(T05)에서 관리한다. v0.1 규칙: `equivalent-fraction`.

## 쉬어가기 카드(breakCards)

`{ "after": "principle" | "apply", "type": "history" | "person" | "field" | "puzzle", "title": "...", "md": "...", "sources": ["url"], "reviewed": false }`

`history`, `person` 카드는 `reviewed: true` (출처 확인 완료) 가 되기 전까지 화면에 노출하지 않는다.
