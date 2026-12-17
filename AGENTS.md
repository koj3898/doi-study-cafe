# AGENTS.md — DOI STUDY CAFE 공통 규칙

이 파일은 이 저장소에서 일하는 모든 AI 코딩 도구(Claude, Codex, Antigravity)가 따르는 공통 규칙이다.
Codex와 Antigravity는 이 파일을 자동으로 읽는다. Claude는 CLAUDE.md를 통해 이 파일을 읽는다.

## 1. 제품 한 줄 요약

초등 5학년 아이가 혼자 쓰는 자기주도 수학 학습 웹. 범위는 초5~중3(2022 개정 교육과정), 이후 고등·타 과목으로 확장.
설계 근거는 `docs/plan.md`, 데이터 형식은 `docs/content-schema.md`.

## 2. 역할 분담

2026-12-12 보호자 결정으로 1단계부터 구현은 Claude가 직접 맡는다. 명세의 "담당" 표기는 원래 계획이며, 실제 구현자는 아래 표를 따른다.

| 도구 | 맡는 일 |
| --- | --- |
| Claude | 교육 설계, `content/` 학습 콘텐츠, 작업 명세(`docs/tasks/`), **모든 작업의 구현과 PR 작성** |
| Codex | PR 코드 리뷰 (`@codex review`) |
| Antigravity | 화면 점검: 내장 브라우저로 태블릿·노트북 해상도 화면 확인, 문제 보고 |

작업은 반드시 `docs/tasks/` 의 명세 하나(T-번호)를 단위로 한다. 명세에 없는 기능을 임의로 추가하지 않는다.
명세가 모호하면 구현하지 말고 PR 또는 이슈에 질문을 남긴다.

Claude 가 멈춘 작업을 이어 받을 때는 `docs/handoff.md`(지금 진행 상황·다음 할 일·작업 방법)를 먼저 읽는다. 보호자가 Codex 에서 구현을 직접 시작한 경우 Codex 도 이 문서와 이 파일의 규칙을 따른다.

## 3. 작업 절차

1. `main`에서 `feat/T01-짧은-이름` 형식의 브랜치를 만든다.
2. 명세의 "완료 기준"을 모두 만족하도록 구현한다.
3. `npm run lint`, `npm run typecheck`, `npm test` 가 모두 통과해야 한다.
4. PR 제목은 `[T01] 작업 이름`, 본문에 완료 기준 체크리스트와 화면 변경 시 스크린샷을 넣는다.
5. PR을 열면 Codex 리뷰를 받는다(자동 리뷰가 꺼져 있으면 PR 댓글에 `@codex review`). Codex가 지적한 P0·P1 문제는 고치거나, 고치지 않는 이유를 PR 댓글로 남긴 뒤 병합을 요청한다.
6. `main`에 직접 push 하지 않는다. 병합은 Claude 리뷰 후 보호자가 승인한다.

## 4. 기술 스택 (변경 시 명세로 먼저 합의)

- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS
- Supabase (DB + 인증), 클라이언트에는 anon 키만, 서비스 키는 서버 전용
- Vercel 배포
- 수식 표시: KaTeX
- 테스트: Vitest(로직), Playwright(화면)
- AI 튜터: Claude API, 서버 라우트에서만 호출 (2단계)

## 5. 아이 사용자를 위한 화면 원칙

- 주 기기: 태블릿 가로 화면 + 펜. 노트북에서도 동작해야 한다.
- 터치 대상은 최소 48×48px, 본문 글자 최소 18px.
- 한 화면에 크게 누를 버튼은 하나. 글을 읽지 않아도 다음 행동을 알 수 있게 아이콘과 색을 함께 쓴다.
- 모든 지문에 "듣기"(음성 읽기) 버튼.
- 틀렸을 때 빨간 X, 부정적 문구, 시간 압박 표시를 쓰지 않는다. "다시 해 볼까?" 같은 문구를 쓴다.
- 다른 아이와의 순위·비교 기능을 만들지 않는다. 예외: T12 주간 도전(보호자가 동의한 친구끼리, 이번 주 노력 지표만, 매주 초기화).

## 6. 데이터·안전 원칙

- 아이의 실명, 학교, 사진을 저장하지 않는다. 별명만 저장한다.
- 정답 판정은 항상 코드(채점 엔진)가 한다. AI 튜터가 정답 여부를 판정하지 않는다.
- 비밀값(API 키 등)은 `.env.local` 에만 두고 절대 커밋하지 않는다.
- 학습 콘텐츠(`content/`)는 코드와 분리한다. 화면 코드에 문제 문장을 하드코딩하지 않는다.

## Code Review Rules

Codex 등 리뷰어가 PR을 검토할 때 우선 확인할 규칙. 형식·린트는 CI가 맡으므로 여기서 다루지 않는다.

### 아이 화면
- 틀린 답 처리에 빨간 X, 부정적 문구, 남은 시간 표시, 다른 아이와의 순위·비교가 들어가면 P1로 지적한다.
- 터치 대상이 48×48px보다 작거나 본문 글자가 18px보다 작으면 지적한다.

### 데이터·안전
- 아이의 실명·학교·사진을 저장하거나, 서비스 키·API 키가 클라이언트 코드나 커밋에 들어가면 P0로 지적한다.
- 정답 판정을 채점 엔진이 아닌 AI 튜터 응답에 맡기면 P1로 지적한다.
- Supabase 테이블에 RLS가 빠지거나, 다른 아이의 데이터를 읽을 수 있는 정책이면 P0로 지적한다.

### 콘텐츠 분리
- 화면 코드(`src/app/`, `src/components/`)에 문제 문장·정답을 하드코딩하면 P1로 지적한다. 콘텐츠는 `content/` JSON에서 읽어야 한다.

## 7. 용어

| 용어 | 뜻 |
| --- | --- |
| 개념 노드 (node) | 학습의 최소 단위. 예: "약분의 뜻" |
| 선수 관계 (prerequisite) | A를 알아야 B를 배울 수 있는 관계 |
| 5단계 | concept(개념) → principle(원리) → reallife(실생활) → apply(응용) → deepen(심화) |
| 쉬어가기 카드 (break card) | 역사·인물·현장·퍼즐 참조학습 카드 |
| 숙달도 (mastery) | 노드별 0~100 점수. 80 이상 + 응용(apply) 1회 통과 시 "익힘" (T252) |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
