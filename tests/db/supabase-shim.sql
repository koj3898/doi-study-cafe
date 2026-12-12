-- 테스트 전용: Supabase가 미리 만들어 두는 것 중 마이그레이션이 쓰는 부분만 흉내 낸다.
-- 실제 Supabase 프로젝트에는 적용하지 않는다.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
grant usage on schema auth to anon, authenticated;
grant usage on schema public to anon, authenticated;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant execute on function auth.uid() to anon, authenticated;
