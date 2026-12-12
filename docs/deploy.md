# 배포 (Vercel + Supabase)

보호자가 한 번 해 두면 되는 절차입니다. 비밀값은 Vercel 설정 화면과 `.env.local` 에만 넣고, 채팅·메일·저장소에는 올리지 않습니다.

## 1. Supabase 준비 (완료 여부 확인)

- 프로젝트 생성, `supabase/migrations/` SQL 적용 → `docs/supabase.md`
- Table Editor 에 `profiles`, `attempts`, `node_progress` 가 보이면 됨

## 2. Vercel 프로젝트 만들기

1. https://vercel.com 에 GitHub 계정으로 로그인
2. **Add New… → Project** → `doi-study-cafe` 저장소 **Import**
   - 목록에 없으면 "Adjust GitHub App Permissions" 에서 이 저장소 접근을 허용
3. Framework 는 Next.js 로 자동 선택됩니다. 다른 설정은 그대로 둡니다.
4. **Environment Variables** 에 아래 4개를 넣습니다.

| 이름 | 값을 찾는 곳 (Supabase) | 공개 여부 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 상단 **Connect** 버튼 또는 Project Settings → Data API 의 Project URL (`https://xxxx.supabase.co`) | 브라우저에 노출돼도 됨 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API Keys → **Publishable key** (`sb_publishable_…`) | 브라우저에 노출돼도 됨 (RLS가 보호) |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API Keys → **Secret key** (`sb_secret_…`) | **서버 전용, 절대 공유 금지** |
| `PARENT_EMAILS` | 보호자 가입을 허용할 이메일 (쉼표로 여러 개) | 서버 전용 |

   변수 이름에 `ANON`, `SERVICE_ROLE` 이 들어 있지만, 새 형식 키(publishable·secret)를 그대로 넣으면 됩니다.
5. **Deploy**. 1~2분 뒤 `https://doi-study-cafe-xxxx.vercel.app` 같은 주소가 생깁니다.

## 3. Supabase 에 배포 주소 알려 주기

Supabase → Authentication → URL Configuration → **Site URL** 에 Vercel 주소를 넣고 저장합니다. 보호자 가입 확인 메일의 링크가 이 주소로 돌아옵니다.

## 4. 처음 사용

1. `배포주소/parent` → "처음이라면 가입" (PARENT_EMAILS 에 넣은 이메일) → 확인 메일 링크 클릭 → 로그인
2. "아이 계정 만들기": 별명 + PIN 4자리 (실명 쓰지 않기)
3. 태블릿에서 `배포주소/login` → 별명 입력, PIN 누르기 → 홈
4. 태블릿 브라우저 메뉴의 "홈 화면에 추가"로 앱처럼 쓸 수 있습니다.

## 5. 전체 흐름 자동 테스트 (선택)

실제 DB 를 쓰는 테스트라 테스트용 아이 계정을 하나 따로 만들어 두고 돌립니다.

```bash
E2E_BASE_URL=https://배포주소 E2E_CHILD_NICKNAME=테스트별명 E2E_CHILD_PIN=1234 npm run e2e:full
```

- 미리보기(Preview) 배포는 Vercel 로그인 보호가 기본으로 켜져 있어 자동 테스트가 막힙니다. 운영(Production) 주소로 돌리세요.
- 테스트 계정의 기록이 쌓이므로 아이 실제 계정으로 돌리지 않습니다.

## 6. 점검 화면

`/dev/ui`, `/dev/home/*` 는 Supabase 가 연결된 배포에서는 보호자 계정으로 로그인했을 때만 열립니다.
