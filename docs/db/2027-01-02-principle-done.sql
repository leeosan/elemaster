-- 2027-01-02 3분 원리(/principles)의 끝냄 표시를 회원별로 저장하는 표. 회원마다 주제 하나에 한 줄. 로그인한 회원의 자기 줄만 읽고 더한다.
-- 있던 표·줄은 바꾸지 않는다. 회원이 탈퇴하면 그 기록도 지워진다. 주제는 코드(src/lib/principles)에 있어 글자(slug)로만 적는다.
-- 적용: 2027-01-02 lee 승인으로 ① 실행함(마이그레이션 이름 principle_done). 되돌리기 = ③.

-- ① 실행
create table public.principle_done (
  user_id uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  slug    text        not null check (slug ~ '^[a-z0-9-]{1,60}$'),
  done_at timestamptz not null default now(),
  primary key (user_id, slug)
);
alter table public.principle_done enable row level security;
create policy principle_done_select_own on public.principle_done for select to authenticated using (user_id = (select auth.uid()));
create policy principle_done_insert_own on public.principle_done for insert to authenticated with check (user_id = (select auth.uid()));
revoke all on public.principle_done from anon, authenticated, public;   -- 기본 권한(TRUNCATE 등)까지 거둔 뒤
grant select, insert on public.principle_done to authenticated;

-- ② 확인 (기대: authenticated = INSERT,SELECT, anon 없음, rls true)
select grantee, string_agg(privilege_type, ',' order by privilege_type) from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'principle_done' group by 1 order by 1;
select relrowsecurity from pg_class where oid = 'public.principle_done'::regclass;

-- ③ 되돌리기 (회원들의 끝냄 기록이 모두 지워짐. 화면 코드를 먼저 되돌린 뒤에)
-- drop table public.principle_done;
