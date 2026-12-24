-- 2026-12-25 AI 모의고사(/ai-mock) 점수와 오답 저장 표 2개. 로그인한 회원의 자기 줄만.
-- 까닭: 원래 오답 표(wrong_answers)는 questions 의 번호를 쓰는데 AI 모의고사 문제는 ai_exams_v2 라 번호가 겹친다. 그래서 따로 둔다.
-- 적용: 2026-12-25 운영에 실행함(① ② 확인). 되돌리기 = ③. 표가 없으면 화면이 저장만 건너뛴다(문제 풀기는 그대로).
-- 있던 표·줄은 바꾸지 않는다. 회원이 탈퇴하거나 문제가 지워지면 그 기록도 지워진다.

-- ① 실행
begin;
create table public.ai_mock_results (
  id          uuid        primary key,                 -- 브라우저가 풀이마다 만든 번호: 다시 보내도 한 번만 저장
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  set_number  smallint    not null check (set_number between 1 and 99),
  correct     smallint    not null check (correct >= 0),
  total       smallint    not null check (total between 1 and 200),
  finished_at timestamptz not null default now(),
  check (correct <= total)
);
create index ai_mock_results_user on public.ai_mock_results (user_id, finished_at desc);

create table public.ai_mock_wrong (
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  question_id integer     not null references public.ai_exams_v2 (id) on delete cascade,
  my_answer   smallint    check (my_answer between 1 and 4),   -- null = 안 풀고 냄
  wrong_at    timestamptz not null default now(),
  primary key (user_id, question_id)
);
create index ai_mock_wrong_question on public.ai_mock_wrong (question_id);

alter table public.ai_mock_results enable row level security;
alter table public.ai_mock_wrong   enable row level security;
create policy ai_mock_results_select_own on public.ai_mock_results for select to authenticated using (user_id = (select auth.uid()));
create policy ai_mock_results_insert_own on public.ai_mock_results for insert to authenticated with check (user_id = (select auth.uid()));
create policy ai_mock_wrong_select_own on public.ai_mock_wrong for select to authenticated using (user_id = (select auth.uid()));
create policy ai_mock_wrong_insert_own on public.ai_mock_wrong for insert to authenticated with check (user_id = (select auth.uid()));
create policy ai_mock_wrong_update_own on public.ai_mock_wrong for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy ai_mock_wrong_delete_own on public.ai_mock_wrong for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.ai_mock_results, public.ai_mock_wrong from anon, authenticated, public;   -- 기본 권한(TRUNCATE 등)까지 거둔 뒤
grant select, insert on public.ai_mock_results to authenticated;
grant select, insert, update, delete on public.ai_mock_wrong to authenticated;
commit;

-- ② 확인 (기대: rls 둘 다 true, 정책 2개·4개, anon 없음)
select relname, relrowsecurity as rls, (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
from pg_class c where oid in ('public.ai_mock_results'::regclass, 'public.ai_mock_wrong'::regclass);
select table_name, grantee, string_agg(privilege_type, ',' order by privilege_type) from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('ai_mock_results', 'ai_mock_wrong') group by 1, 2 order by 1, 2;

-- ③ 되돌리기 (기록이 모두 지워짐)
-- drop table public.ai_mock_results, public.ai_mock_wrong;
