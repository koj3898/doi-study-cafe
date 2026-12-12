# Supabase 설정

진도 저장(T05)에 쓰는 DB를 준비하는 절차입니다. 비밀값은 `.env.local` 에만 두고 커밋하지 않습니다.

## 1. 프로젝트 만들기 (보호자가 한 번)

1. https://supabase.com 에서 새 프로젝트를 만듭니다. 지역은 Northeast Asia (Seoul) 를 권장합니다.
2. Project Settings → API 에서 세 값을 복사해 `.env.local` 에 넣습니다 (`.env.example` 참고).
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (브라우저에 노출되어도 되는 키, RLS가 막아 줌)
   - `SUPABASE_SERVICE_ROLE_KEY` (서버 전용, 절대 브라우저 코드에서 쓰지 않음)

## 2. 마이그레이션 적용

`supabase/migrations/` 의 SQL 파일을 이름 순서대로 적용합니다. 둘 중 한 가지 방법:

- **대시보드**: SQL Editor 에 파일 내용을 붙여 넣고 Run.
- **Supabase CLI**: `npx supabase link --project-ref <프로젝트 ref>` 후 `npx supabase db push`.

## 3. 무엇이 만들어지나

| 테이블 | 내용 |
| --- | --- |
| `profiles` | 별명, 역할(child/parent), 아이 계정을 만든 보호자(`guardian_id`). 실명·학교·사진 열은 없습니다. |
| `attempts` | 문제 풀이 기록. 아이는 쓰기·읽기, 자신감(confidence)만 나중에 덧붙일 수 있음. 수정·삭제 불가. |
| `node_progress` | 노드별 숙달도·상태·복습 일정. 아이는 읽기·쓰기, 보호자는 읽기만. |

행 수준 보안(RLS, 행마다 누가 읽고 쓸 수 있는지 DB가 직접 검사하는 기능):
아이는 자기 행만, 보호자는 `guardian_id` 로 연결된 아이 행을 읽기만 할 수 있습니다. 로그인하지 않은 요청은 모두 거부됩니다.
아이 계정 생성과 보호자 연결은 서버(service role)에서만 합니다 (T07 로그인에서 구현).

## 4. 로컬 검증

`npm test` 가 `tests/unit/rls.test.ts` 에서 마이그레이션을 메모리 Postgres(PGlite)에 적용하고 RLS 정책을 확인합니다.
Supabase 고유 부분(`auth.uid()`, `anon`/`authenticated` 역할)은 `tests/db/supabase-shim.sql` 로 흉내 냅니다. 이 파일은 실제 프로젝트에 적용하지 않습니다.
