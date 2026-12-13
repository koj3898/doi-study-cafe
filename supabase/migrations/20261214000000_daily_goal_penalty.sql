-- T63 오늘 목표·오답 차감
-- 틀린 문제는 점수를 깎는다(음수). 잔액이 0 아래로 내려가지 않게 깎을 점수가 없으면 0 으로 기록한다.
-- 쓰기는 여전히 서버(service role)만 한다.

alter table public.point_events drop constraint if exists point_events_points_check;
alter table public.point_events add constraint point_events_points_check check (points between -100 and 1000);
