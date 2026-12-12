-- 서버 전용 관리자 클라이언트(service_role)가 표를 읽고 쓸 수 있게 권한을 준다.
-- 최근 Supabase 프로젝트는 SQL로 만든 표에 service_role 쓰기 권한을 자동으로 주지 않는다.
-- (보호자 가입 때 profiles 저장이 403으로 실패하던 문제)
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
