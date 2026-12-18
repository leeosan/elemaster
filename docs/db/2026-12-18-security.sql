-- 2026-12-18 보안 정리 — DB 쪽 (아직 실행하지 않음. 사용자 승인 뒤 Supabase SQL 편집기에서 한 덩어리씩 실행)
-- 순서: ① 확인(SELECT 만) → 결과를 남김 → ② 변경 → ③ 문제가 생기면 되돌리기

-- ① 확인 (읽기만) -------------------------------------------------------------
-- 1-a. admin_users_view 를 누가 읽을 수 있나 (지금 anon 키로 29행이 읽힘)
select grantee, privilege_type
  from information_schema.role_table_grants
 where table_schema = 'public' and table_name = 'admin_users_view'
 order by 1, 2;

-- 1-b. 뷰 정의와 옵션 (auth.users 를 읽는지, security_invoker 인지)
select pg_get_viewdef('public.admin_users_view'::regclass, true) as definition,
       (select reloptions from pg_class where oid = 'public.admin_users_view'::regclass) as options;

-- 1-c. RLS 정책 전체와 RLS 켜짐 여부
select tablename, policyname, cmd, roles, qual, with_check
  from pg_policies where schemaname = 'public' order by 1, 2;
select c.relname, c.relkind, c.relrowsecurity
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relkind in ('r', 'v') order by 1;

-- ② 변경: 브라우저(anon·authenticated)에서 회원 목록 뷰를 못 읽게 ------------------
-- (관리자 화면은 서버 경로 /api/admin/users 가 service role 로 읽는다 — 이 코드가 배포된 뒤 실행해야 관리자 회원 목록이 비지 않음.
--  다만 지금 노출이 더 급하면 먼저 실행해도 된다: 그 사이 관리자 화면 회원 목록만 빈다.)
revoke all on public.admin_users_view from anon, authenticated;

-- 확인: 아래가 0행이어야 함
select grantee, privilege_type from information_schema.role_table_grants
 where table_schema = 'public' and table_name = 'admin_users_view' and grantee in ('anon', 'authenticated');

-- ③ 되돌리기: ①-a 결과에 있던 권한을 그대로 다시 준다 --------------------------------
-- Supabase 기본값이면 (①-a 에 anon·authenticated 가 DELETE·INSERT·REFERENCES·SELECT·TRIGGER·TRUNCATE·UPDATE 로 나왔으면):
-- grant all on public.admin_users_view to anon, authenticated;
-- SELECT 만 있었으면:
-- grant select on public.admin_users_view to anon, authenticated;

-- ④ 시뮬레이터 데모 의견 표 (새로 만듦, 사용자 승인 뒤) ------------------------------
-- 확인: 같은 이름 표가 없는지 (0행이어야 함)
select table_name from information_schema.tables where table_schema = 'public' and table_name = 'sim_feedback';

create table public.sim_feedback (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  build text not null check (build ~ '^build[0-9]{1,5}$'),
  message text not null check (char_length(message) between 1 and 2000),
  screen text,
  sim_opened boolean not null default false,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.sim_feedback enable row level security;
-- 정책 없음 = anon·authenticated 는 읽기·쓰기 모두 불가, 서버 경로(/api/sim-feedback, service role)만 씀. 보기는 Supabase 표 편집기(관리자 탭은 2차)
revoke all on public.sim_feedback from anon, authenticated;

-- 되돌리기
-- drop table public.sim_feedback;
