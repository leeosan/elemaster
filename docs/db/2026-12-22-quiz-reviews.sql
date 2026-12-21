-- 2026-12-22 빈출 퀴즈(작업 3) 복습 기록 표. 로그인한 회원의 모름·애매·알았음과 다음 복습 때를 저장한다.
-- ★ 운영 DB 에 실행함(2026-12-22, 사용자가 SQL Editor 에서 ① → ② 확인 rls true·정책 4·authenticated = DELETE,INSERT,SELECT,UPDATE·anon 0). 실행 전에는 화면이 브라우저에 저장했다.
-- 적용: 운영 배포를 정한 뒤 Supabase → SQL Editor 에 ① 을 붙여 실행 → ② 로 확인. 되돌리기 = ③.
-- 내용: 자기 줄만 읽고·넣고·고치고·지움(RLS). 비로그인(anon)은 아무것도 못 함. 새 문제(ai_exams_v2)가 지워지면 그 기록도 지워짐.
-- 로컬 시험: Postgres(PGlite)에서 이 ① 을 그대로 돌려 남의 기록 읽기·쓰기·지우기가 막히는지 확인함(2026-12-22).

-- ① 실행
begin;
create table public.quiz_reviews (
  user_id      uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  question_id  integer     not null references public.ai_exams_v2 (id) on delete cascade,
  step         smallint    not null default 0 check (step between 0 and 4),
  grade        text        not null check (grade in ('dont', 'vague', 'know')),
  due_at       timestamptz not null,
  last_at      timestamptz not null default now(),
  seen         integer     not null default 1 check (seen >= 1),
  correct_last boolean,
  primary key (user_id, question_id)
);
create index quiz_reviews_user_due on public.quiz_reviews (user_id, due_at);
alter table public.quiz_reviews enable row level security;
create policy quiz_reviews_select_own on public.quiz_reviews for select to authenticated using (user_id = (select auth.uid()));
create policy quiz_reviews_insert_own on public.quiz_reviews for insert to authenticated with check (user_id = (select auth.uid()));
create policy quiz_reviews_update_own on public.quiz_reviews for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy quiz_reviews_delete_own on public.quiz_reviews for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.quiz_reviews from anon, authenticated, public;   -- Supabase 기본 권한(TRUNCATE 등: RLS 를 건너뜀)까지 거둔 뒤
grant select, insert, update, delete on public.quiz_reviews to authenticated;
commit;

-- ② 확인 (기대: rls = true, 정책 4개, anon 권한 없음, authenticated = DELETE,INSERT,SELECT,UPDATE)
select relrowsecurity as rls from pg_class where oid = 'public.quiz_reviews'::regclass;
select policyname, cmd, roles from pg_policies where schemaname = 'public' and tablename = 'quiz_reviews' order by policyname;
select grantee, string_agg(privilege_type, ',' order by privilege_type) from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'quiz_reviews' group by grantee order by grantee;

-- ③ 되돌리기 (기록이 모두 지워짐)
-- drop table public.quiz_reviews;
