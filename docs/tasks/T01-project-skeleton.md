# T01 프로젝트 뼈대

- 담당: Codex
- 선행 작업: 없음
- 브랜치: `feat/T01-skeleton`

## 목표

이후 모든 작업이 올라갈 Next.js 프로젝트를 만들고, Supabase·Vercel과 연결할 준비를 끝낸다.

## 할 일

1. Next.js(App Router, 최신 안정 버전) + TypeScript strict + Tailwind CSS + ESLint 프로젝트를 저장소 루트에 만든다. 기존 `docs/`, `content/`, `AGENTS.md`, `CLAUDE.md`, `README.md`는 유지한다.
2. `package.json` 스크립트: `dev`, `build`, `lint`, `typecheck`(`tsc --noEmit`), `test`(Vitest), `test:e2e`(Playwright), `validate:content`.
3. `validate:content`: `content/**/*.json` 중 `content/schema/` 를 뺀 모든 파일을 `content/schema/concept-node.schema.json` 으로 검증(Ajv, draft 2020-12). 실패 시 파일명과 오류 위치를 출력하고 종료 코드 1.
4. 폴더 구조:
   ```
   src/app/            # 화면 (Antigravity 영역)
   src/components/     # 공통 UI (Antigravity 영역)
   src/lib/engine/     # 채점·숙달도 로직 (Codex 영역)
   src/lib/content/    # 콘텐츠 로더 (Codex 영역)
   src/lib/db/         # Supabase 클라이언트 (Codex 영역)
   tests/              # Vitest, Playwright
   ```
5. Supabase 클라이언트 설정만 만든다(`src/lib/db/client.ts`, `server.ts`). 환경변수 이름: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. `.env.example` 에 이름만 적고 값은 비운다. `.env*.local` 은 `.gitignore`.
6. GitHub Actions(`.github/workflows/ci.yml`): PR마다 `lint`, `typecheck`, `test`, `validate:content`, `build` 실행.
7. 첫 화면(`/`)은 "DOI STUDY CAFE" 제목만 있는 임시 페이지.

## 완료 기준

- [ ] `npm ci && npm run lint && npm run typecheck && npm test && npm run validate:content && npm run build` 가 로컬과 CI에서 모두 통과
- [ ] 예시 노드 `m.e5.frac.simplify.json` 이 검증을 통과하고, 일부러 필수 필드를 지운 파일은 실패함을 보여 주는 테스트가 있음
- [ ] 비밀값이 커밋되지 않음
- [ ] README에 로컬 실행 방법 3줄 이내 추가
