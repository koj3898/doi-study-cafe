# 이어 받기 메모 (handoff)

Claude 의 사용량 한도 등으로 작업이 멈췄을 때 **Codex 가 이 문서만 보고 이어서 작업**할 수 있게 적은 메모다.
Claude 가 단원(작업 명세)을 하나 끝낼 때마다 갱신한다. 마지막 갱신: 2026-12-13, T24 PR 작성 중.

## 1. 지금 어디까지 했나

- 1단계(MVP)·2단계 기능(T01~T13)은 모두 끝났고 운영 사이트에 배포되어 있다.
- 3단계 "초5 전 단원 콘텐츠": 초5 12개 단원 중 11개 단원 콘텐츠가 `main` 에 있다. 12단원 평균과 가능성은 T24 PR(`feat/T24-average-possibility`)로 올라가 있다.
  - PR 이 아직 열려 있으면: CI 와 리뷰 지적만 처리하고, 병합은 보호자에게 맡긴다.
- 단원 순서와 노드 표: `docs/curriculum/e5-sequence.md`. 단원별 명세: `docs/tasks/T16` ~ `T24`.

## 2. 다음에 할 일

1. T24 가 병합되면 초5 전 단원 완료. **다음 범위(초6 단원 시작 여부·순서)는 보호자에게 먼저 묻는다.** 임의로 시작하지 않는다.
2. AI 튜터(2단계 남은 일)는 보호자 결정으로 보류 중이다. 손대지 않는다.

## 3. 단원 하나를 만드는 방법 (콘텐츠 작업)

1. `main` 에서 `feat/T<번호>-짧은-이름` 브랜치를 만든다.
2. `docs/tasks/T<번호>-*.md` 명세를 먼저 쓴다(앞 단원 명세 T22·T23·T24 형식 그대로).
3. `content/math/<학년>/<폴더>/<노드 ID>.json` 노드를 쓴다. 폴더 이름이 추천 순서를 정하므로 초5 는 `w08-`, `w09-` … 처럼 번호를 붙였다.
   - 형식: `docs/content-schema.md`, 스키마 `content/schema/concept-node.schema.json`. 앞 단원 JSON 을 본보기로 삼는다.
   - 노드 기준(`tests/content/node-standards.test.ts` 가 검사): 5단계 문제 수 3·3·3·5·2, 원리 단계에 설명(self-check) 문제, 심화는 optional, 쉬어가기 카드 2장 이상(퍼즐 포함, 역사·인물은 https 출처 + `reviewed: true`), 오개념은 선언한 것을 모두 오답(wrongAnswers)에 연결, 영재 트랙 3층 × 3문제(각 문제 tags·힌트 3개 이상·풀이).
   - 새 오개념은 `content/meta/feedback.json` 의 `misconceptions` 에 아이용 문장 `{mistake, tip}` 을 추가한다.
   - 문제 화면에는 단계 소개 글이 안 보인다. 문제 문장만으로 풀 수 있게 쓴다("위 배열" 같은 말 금지).
   - 쉬어가기 퍼즐에 경쟁 문구("누가 더 많이") 금지. 여러 배치가 가능한 도형 문제는 배치를 문장에 밝힌다.
4. **정답 검증 테스트**를 `tests/content/<단원>-answers.test.ts` 에 쓴다. 정답을 손으로 믿지 말고 계산·완전 탐색으로 다시 구해 JSON 값과 비교한다(앞 단원 테스트 참고).
5. `docs/curriculum/e5-sequence.md` 에 노드 표를 추가한다.

## 4. 확인 명령 (모두 통과해야 PR)

```bash
npm run validate:content
npm run lint
npm run typecheck
npm test
npm run build && npx playwright test --trace off   # 화면 코드를 바꿨을 때
```

## 5. PR 규칙

- PR 제목 `[T<번호>] 작업 이름`, 본문에 명세의 완료 기준 체크리스트. PR 은 `main` 기준으로 하나씩(쌓지 않기).
- `main` 에 직접 push 하지 않는다. 병합은 보호자가 승인한다.
- 운영 DB(Supabase) SQL 은 보호자가 직접 실행한다. 마이그레이션이 필요한 작업이면 PR 본문에 실행할 파일과 순서를 적는다.
- 비밀값(키)은 커밋하지 않는다. 아이의 실명·학교·사진을 저장하지 않는다. 정답 판정은 채점 엔진(코드)만 한다.

## 6. 진행 기록

| 날짜 | 작업 | 상태 |
| --- | --- | --- |
| 2026-12-13 | T23 11단원 직육면체 (PR 37) | 병합 |
| 2026-12-13 | T24 12단원 평균과 가능성 | PR 작성 중 |
