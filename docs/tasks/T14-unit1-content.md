# T14 첫 단원 콘텐츠: 남은 MVP 노드 12개

- 담당: Claude
- 선행 작업: T03(채점), T06(학습 화면), T11(영재 트랙 형식), T13(오개념 문장)
- 브랜치: `feat/T14-content-<묶음>` (묶음마다 PR 하나, main 기준으로 하나씩)
- 요청: 보호자 (2026-12-12) "지금 방식대로 계속 진행하자" → 로드맵 1단계 "첫 단원 개념 노드 10~15개 콘텐츠"
- 기준 노드: `content/math/e5/fractions/m.e5.frac.simplify.json` (형식과 분량을 이 노드에 맞춘다)

## 1. 범위

`docs/curriculum/e5-sequence.md` 의 MVP 노드 13개 중 약분을 뺀 12개.

| 묶음 | 노드 | 폴더 |
| --- | --- | --- |
| 1 약수와 배수 | divisor.meaning, multiple.meaning, divisor.relation, divisor.gcd, multiple.lcm | `content/math/e5/divisors/` |
| 2 약분과 통분 | frac.equivalent, frac.common-denominator, frac.compare | `content/math/e5/fractions/` |
| 3 분수의 덧셈과 뺄셈 | frac.add-proper, frac.add-mixed, frac.sub-proper, frac.sub-mixed | `content/math/e5/fractions/` |

초4 선수 내용(나눗셈, 곱셈, 분수의 뜻)은 노드를 만들지 않는다. 그런 노드는 `prerequisites` 를 비워 둔다.

## 2. 노드 하나의 작성 기준

| 단계 | 문제 수 | 통과 기준 | 내용 |
| --- | --- | --- | --- |
| concept | 3 | 2/3 | 그림(시각 도구)으로 뜻을 잡는다 |
| principle | 3 | 2/3 | 왜 그런지. 설명 문제(self-check) 1개 포함 |
| reallife | 3 | 2/3 | 생활 장면 |
| apply | 5 | 4/5 | 계산 연습 |
| deepen | 2 | 선택 | 거꾸로 생각하기, 만들기 |

- 오개념: 노드마다 1~2개. 그 오개념이 나오는 오답을 `wrongAnswers` 로 연결하고, 아이용 문장을 `content/meta/feedback.json` 의 `misconceptions` 에 함께 넣는다(콘텐츠 테스트가 검사).
- 쉬어가기 카드 2장. 역사·인물 카드는 출처 확인 전이므로 `reviewed: false` 로 둔다.
- 힌트는 정답을 바로 말하지 않고, 마지막 힌트에서 거의 다 보여 준다.
- 문장은 아이에게 반말, 부정적 표현 금지(AGENTS.md 5절).

## 3. 영재 트랙

T11 형식 그대로. 노드마다 3층 × 3문제, 문제마다 태그·힌트 3개 이상·풀이.
숫자·분수·모음 정답은 `tests/content/gifted-answers.test.ts` 에 **컴퓨터로 다시 세는 검증**을 함께 넣는다. 설명 문제는 기준표의 수치를 검증한다.

## 4. 대분수 입력 (묶음 3)

대분수 노드는 답을 대분수로 써야 자연스럽다.

- 분수 정답에 선택 필드 `mixed: true` 를 둔다. 정답 `value` 는 가분수 그대로 저장한다(예: $2\frac{1}{3}$ → `[7, 3]`).
- `mixed: true` 이면 입력 칸에 자연수 칸이 하나 더 생긴다. 입력은 가분수로 바꿔 채점 엔진에 넘기므로 채점 규칙은 그대로다.
- 진분수 부분이 분모 이상이면(예: $1\frac{4}{3}$) "대분수로 바르게 써 볼까?" 안내(입력 안내, 시도로 세지 않음).

## 5. 완료 기준

- [ ] 12개 노드가 스키마 검증(`npm run validate:content`)을 통과한다.
- [ ] 선수 관계가 `e5-sequence.md` 표와 같다. MVP 안의 선수 노드가 모두 콘텐츠에 있다.
- [ ] 노드마다 2절 기준(문제 수, 통과 기준, 오개념, 쉬어가기 2장)을 지킨다 — 콘텐츠 테스트로 검사.
- [ ] 영재 트랙 정답이 모두 계산으로 검증된다.
- [ ] 대분수 입력이 태블릿·노트북에서 동작한다(e2e).
- [ ] `e5-sequence.md` 의 ✓ 표시를 갱신한다.
