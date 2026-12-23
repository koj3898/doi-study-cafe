# T275 보상 가게·보호자 화면의 미리 그리기 오류

- 담당: Claude · 리뷰: Codex
- 요청: 보호자(2026-12-23) "원인 찾아줘" — T274 병합 뒤 운영 로그에서 본 `/rewards` 오류

## 원인

- 운영 로그(2026-12-23 13:30~13:32 UTC, 병합 전·후 배포 모두): `Route "/rewards": Next.js encountered the unstable value Date.now() while prerendering.`
  호출 위치는 Supabase 인증 클라이언트의 세션 읽기(`__loadSession`)다.
- 이 저장소는 `cacheComponents` 와 `partialPrefetching` 을 켜 두어, 링크를 미리 불러올 때 서버가 화면을 쿠키와 함께 "미리 그리기" 한다.
  이때 `Date.now()` 같은 바뀌는 값을 먼저 읽으면 오류가 난다.
- 로그인 정보를 읽는 화면 22개 가운데 20개는 처음에 `await connection()` 을 불러 미리 그리기를 거기서 멈추는데,
  `/rewards`(보상 가게)와 `/parent`(보호자) 두 화면만 빠져 있어 Supabase 가 `Date.now()` 를 부를 때까지 미리 그리기가 진행됐다.
- 영향: 아이가 보상 가게 링크 근처에 있을 때마다 미리 불러오기가 실패하고 오류가 기록된다. 화면을 실제로 여는 것은 요청 시점 그리기로 이어지므로 깨지지 않는 것으로 보이나, 아이 계정이 없어 직접 확인하지는 못했다.

## 할 일

1. 두 화면의 비동기 부분 맨 앞에 `await connection()` 을 넣는다(다른 화면과 같은 방식).
2. 검사 `tests/unit/dynamic-pages.test.ts`: `getCurrentProfile` 을 쓰는 모든 `page.tsx` 에 `await connection()` 이 있는지 확인해 다시 빠지지 않게 한다.

## 완료 기준

- [ ] 두 화면 수정, 새 검사 통과
- [ ] 병합 뒤 운영 로그에 `/rewards` 의 같은 오류가 다시 나오지 않음
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, `npm run validate:content` (CI)
