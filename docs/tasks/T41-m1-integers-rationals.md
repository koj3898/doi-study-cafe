# T41 중1 2단원 정수와 유리수 (+ 음수 답 입력)

- 담당: Claude · 리뷰: Codex
- 선행 작업: T40(중1 소인수분해)
- 요청: 보호자 (2026-12-13) "중1 진행하자"
- 브랜치: `feat/T41-m1-integers-rationals`

## 1. 범위

### 1-1. 음수 답 입력 (화면·채점)

태블릿의 숫자 키패드(`inputMode="decimal"`)에는 − 키가 없어 음수를 쓸 수 없다. 그래서:

- 정답 규격 `number`·`fraction` 에 `signed?: boolean` 을 더한다(스키마·타입·content-schema.md).
- `signed` 이면 입력칸 왼쪽에 **부호 버튼(+/−, 64px)** 을 둔다. 수 입력은 `SignedNumberAnswer`, 분수 입력은 `FractionInput signed`.
- 직접 쓴 `-`·`−` 도 읽는다(`parseNumberInput`).
- 채점: `signed` 분수 문제에서만 분자가 음수인 답을 받는다(`isSignedFraction`). 부호 없는 분수 문제는 지금처럼 음수를 invalid 로 처리한다.
- 수직선(number-line): 분모가 1 인 점은 정수로, 음수는 − 로 쓴다. `markLabels` 로 점에 값 대신 A, B 같은 이름을 쓸 수 있다.
- 듣기 버튼: (−3) → "마이너스 3", (+5) → "플러스 5", |−6| → "절댓값 마이너스 6".
- UI 견본(/dev/ui)에 부호 입력 견본과 e2e 를 더한다.

### 1-2. 콘텐츠

폴더 `content/math/m1/w02-integers-rationals/`, 영역 number-operation.

| 노드 ID | 이름 | 선수 노드 | 오개념 |
| --- | --- | --- | --- |
| m.m1.int.meaning | 양수와 음수, 정수와 유리수 | m.e5.frac.compare | zero-sign, integer-not-rational |
| m.m1.int.order | 수직선과 절댓값, 수의 대소 관계 | 1 | abs-keeps-sign, negative-compare-abs |
| m.m1.int.add-sub | 덧셈과 뺄셈 | 2 | add-signs-wrong, sub-negative-wrong |
| m.m1.int.mul-div | 곱셈과 나눗셈 | 3, m.e6.fdiv.by-fraction | product-sign-wrong, reciprocal-sign |
| m.m1.int.mixed | 혼합 계산 | 4, m.e5.mixed.all | neg-power-paren, addsub-before-muldiv(초5 재사용) |

- 새 오개념 9개의 아이 문장을 feedback.json 에 더한다.
- 음수가 답일 수 있는 문제는 `signed: true`, 문장 끝에 "(음수는 부호 버튼 −, 양수는 + 로 답해.)" 안내.
- 쉬어가기: 구장산술의 셈 막대(역사, 출처), 해저 지도·주식 시세판·빚·계산기(현장), 퍼즐 5장(경쟁 문구 없음).

## 2. 검증

- `tests/content/m1-integers-answers.test.ts`: 분수 [분자, 분모] 로 정확히 계산, 영재 문제는 완전 탐색. 음수 답·음수 오답이 있는 문제는 모두 `signed` 인지도 검사.
- 단위: 부호 있는 채점(grade), 입력 읽기(−, 부호 곱), 수직선 글자, 듣기 문장.
- e2e: UI 견본에서 부호 버튼으로 −3, −3/4 입력.

## 3. 완료 기준

- [x] 태블릿에서도 음수 수·분수를 답할 수 있다
- [x] 노드 5개가 스키마·작성 기준 테스트 통과
- [x] 모든 정답이 계산으로 검증된다
- [x] `m1-sequence.md` 2단원 노드 표
