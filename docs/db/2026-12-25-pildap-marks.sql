-- 2026-12-25 필답 섞어 풀기(/pildap/mix)의 맞음·틀림 기록 표. 회원마다 문제 하나에 한 줄(마지막 표시). 로그인한 회원의 자기 줄만.
-- 있던 표·줄은 바꾸지 않는다. 회원이 탈퇴하면 그 기록도 지워진다. 문제 표(pildap_questions)와는 묶지 않았다: 문제 글을 다시 넣어도 기록이 남게.
-- 되돌리기 = ③.

-- ① 실행
begin;
create table public.pildap_marks (
  user_id   uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  round     smallint    not null check (round between 63 and 200),
  no        smallint    not null check (no between 1 and 10),
  ok        boolean     not null,                        -- true = 맞음, false = 틀림(다시 풀 문제)
  marked_at timestamptz not null default now(),
  primary key (user_id, round, no)
);
alter table public.pildap_marks enable row level security;
create policy pildap_marks_select_own on public.pildap_marks for select to authenticated using (user_id = (select auth.uid()));
create policy pildap_marks_insert_own on public.pildap_marks for insert to authenticated with check (user_id = (select auth.uid()));
create policy pildap_marks_update_own on public.pildap_marks for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.pildap_marks from anon, authenticated, public;   -- 기본 권한(TRUNCATE 등)까지 거둔 뒤
grant select, insert, update on public.pildap_marks to authenticated;
commit;

-- ② 확인 (기대: rls true, 정책 3개, anon 없음, authenticated = INSERT,SELECT,UPDATE)
select relrowsecurity as rls, (select count(*) from pg_policies where schemaname = 'public' and tablename = 'pildap_marks') as policies
from pg_class where oid = 'public.pildap_marks'::regclass;
select grantee, string_agg(privilege_type, ',' order by privilege_type) from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'pildap_marks' group by 1 order by 1;

-- ③ 되돌리기 (기록이 모두 지워짐)
-- drop table public.pildap_marks;
