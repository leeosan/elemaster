-- 2026-12-18 보안 정리 — DB 쪽. 아직 실행하지 않음. 사용자 승인 뒤 Supabase SQL 편집기에서 실행한다.
-- 사용자 ① 확인 결과(2026-12-18, 프로젝트 xvsf…):
--   questions UPDATE 정책 "관리자만 수정" 이 using=true check=true → 누구나 수정 가능
--   RLS 꺼짐: ai_explanations, ai_exams_v2, login_history
--   anon·authenticated 에 모든 권한: admin_users_view, questions_with_meta, similar_questions, top_frequent_topics
--   관리자 확인이 정책마다 이메일 하드코딩: ai_exams(중복 4개), industrial_questions, question_reports, question_topics, topic_tags
--   나머지 표(bookmarks, cbt_*, profiles, study_logs, wrong_* 등)는 본인만 정책으로 정상 → 이 파일은 건드리지 않는다
--
-- 순서: ⓪ 미리 확인(읽기만) → ② 변경(한 덩어리, 백업 포함) → ⑤ 실행 뒤 확인 → 문제가 생기면 ③ 되돌리기(백업에서 그대로 복원)
-- 이메일은 이 파일에 쓰지 않는다(저장소가 공개). 관리자는 기존 정책 글에 들어 있는 이메일로 찾는다.

-- ⓪ 미리 확인 (읽기만) ==========================================================
-- ⓪-a 기존 정책에 든 관리자 이메일 — 정확히 1개, 실제 관리자 주소여야 한다 (아니면 ② 를 돌리지 말고 알려 줄 것)
select distinct lower(substring(coalesce(qual, '') || ' ' || coalesce(with_check, '')
                                from '''([^''[:space:]]+@[^''[:space:]]+)''')) as admin_email_in_policies
  from pg_policies
 where schemaname = 'public' and (qual ilike '%@%' or with_check ilike '%@%');

-- ⓪-b 권한을 줄일 뷰·표를 쓰는 함수·뷰 — 0행이면 그대로 ②. 행이 나오면(특히 security_definer = false 인 함수) 알려 줄 것
select 'function' as kind, p.proname as name, p.prosecdef as security_definer, o.obj as uses
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 cross join unnest(array['admin_users_view', 'similar_questions', 'ai_exams', 'ai_exams_v2', 'login_history']) as o(obj)
 where n.nspname = 'public' and p.prokind in ('f', 'p')
   and pg_get_functiondef(p.oid) ilike '%' || o.obj || '%'
union all
select 'view', v.viewname, null, o.obj
  from pg_views v
 cross join unnest(array['admin_users_view', 'similar_questions', 'ai_exams', 'ai_exams_v2', 'login_history']) as o(obj)
 where v.schemaname = 'public' and v.viewname <> o.obj and v.definition ilike '%' || o.obj || '%';

-- ⓪-c 이름이 겹치는 것이 없는지 — 0행이어야 함
select n.nspname, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where (n.nspname = 'public' and c.relname = 'admins') or n.nspname = 'sec_backup_20261218'
union all
select 'function', proname from pg_proc where proname = 'is_admin' and pronamespace = 'public'::regnamespace;


-- ② 변경 (한 덩어리로 실행: 중간에 오류가 나면 전부 취소된다) =======================
begin;

-- 2-1 백업 (③ 되돌리기가 여기서 그대로 복원한다)
create schema sec_backup_20261218;
revoke all on schema sec_backup_20261218 from public, anon, authenticated;

create table sec_backup_20261218.policies as
  select * from pg_policies
   where schemaname = 'public'
     and tablename in ('questions', 'ai_exams', 'ai_explanations', 'ai_exams_v2', 'login_history',
                       'industrial_questions', 'question_reports', 'question_topics', 'topic_tags');

create table sec_backup_20261218.rls as
  select c.relname, c.relrowsecurity
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p')
     and c.relname in ('questions', 'ai_exams', 'ai_explanations', 'ai_exams_v2', 'login_history',
                       'industrial_questions', 'question_reports', 'question_topics', 'topic_tags');

create table sec_backup_20261218.grants as
  select table_name, grantee, privilege_type
    from information_schema.role_table_grants
   where table_schema = 'public' and grantee in ('anon', 'authenticated')
     and table_name in ('admin_users_view', 'questions_with_meta', 'similar_questions', 'top_frequent_topics',
                        'ai_exams_v2', 'login_history');

-- 2-2 관리자 표 + is_admin() (이메일 하드코딩 대신)
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;          -- 정책 없음 = 서버(service role)만 읽고 씀
revoke all on public.admins from anon, authenticated;

insert into public.admins (user_id)
select u.id from auth.users u
 where lower(u.email) in (
   select distinct lower(substring(coalesce(p.qual, '') || ' ' || coalesce(p.with_check, '')
                                   from '''([^''[:space:]]+@[^''[:space:]]+)'''))
     from sec_backup_20261218.policies p
    where p.qual ilike '%@%' or p.with_check ilike '%@%');

do $$
begin
  if (select count(*) from public.admins) <> 1 then
    raise exception '관리자 %명 (1명이어야 함) — 전부 취소함. ⓪-a 결과를 확인하세요', (select count(*) from public.admins);
  end if;
end $$;

create function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins a where a.user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2-3 대상 표의 정책을 모두 지우고 새로 만든다 (ai_exams 중복 4개 포함)
do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
            where schemaname = 'public'
              and tablename in ('questions', 'ai_exams', 'ai_explanations', 'ai_exams_v2', 'login_history',
                                'industrial_questions', 'question_reports', 'question_topics', 'topic_tags')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.questions            enable row level security;
alter table public.ai_exams             enable row level security;
alter table public.ai_explanations      enable row level security;   -- 꺼져 있던 것
alter table public.ai_exams_v2          enable row level security;   -- 꺼져 있던 것
alter table public.login_history        enable row level security;   -- 꺼져 있던 것
alter table public.industrial_questions enable row level security;
alter table public.question_reports     enable row level security;
alter table public.question_topics      enable row level security;
alter table public.topic_tags           enable row level security;

-- questions: 누구나 읽기(CBT·첫 화면·AI 분석), 고치기는 관리자(관리자 화면). 넣기·지우기는 스크립트(service role)
create policy questions_read         on public.questions for select to anon, authenticated using (true);
create policy questions_admin_insert on public.questions for insert to authenticated with check ((select public.is_admin()));
create policy questions_admin_update on public.questions for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy questions_admin_delete on public.questions for delete to authenticated using ((select public.is_admin()));

-- ai_explanations: 누구나 읽기(CBT 저장 풀이), 쓰기는 관리자(관리자 화면 편집). AI 분석 API 저장은 service role
create policy ai_explanations_read         on public.ai_explanations for select to anon, authenticated using (true);
create policy ai_explanations_admin_insert on public.ai_explanations for insert to authenticated with check ((select public.is_admin()));
create policy ai_explanations_admin_update on public.ai_explanations for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy ai_explanations_admin_delete on public.ai_explanations for delete to authenticated using ((select public.is_admin()));

-- ai_exams: 관리자만 (관리자 화면·과년도 AI 세트·AI 세트 풀기 모두 관리자 전용). 중복 4개 → 1개
create policy ai_exams_admin_all on public.ai_exams for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ai_exams_v2·login_history: 앱이 쓰지 않음 → 정책 없음(service role 만) + 권한 회수
revoke all on public.ai_exams_v2   from anon, authenticated;
revoke all on public.login_history from anon, authenticated;

-- industrial_questions(0행, 앱이 안 씀)·question_topics·topic_tags: 누구나 읽기, 쓰기는 관리자 (넣기는 스크립트 = service role)
create policy industrial_questions_read        on public.industrial_questions for select to anon, authenticated using (true);
create policy industrial_questions_admin_write on public.industrial_questions for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy question_topics_read             on public.question_topics for select to anon, authenticated using (true);
create policy question_topics_admin_write      on public.question_topics for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy topic_tags_read                  on public.topic_tags for select to anon, authenticated using (true);
create policy topic_tags_admin_write           on public.topic_tags for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- question_reports: 로그인 회원이 자기 이메일로 신고 넣기(CBT 신고 = reporter_email 을 보냄), 보기·처리는 관리자
create policy question_reports_insert_own on public.question_reports for insert to authenticated
  with check (reporter_email is null or lower(reporter_email) = lower((select auth.jwt() ->> 'email')));
create policy question_reports_admin_select on public.question_reports for select to authenticated using ((select public.is_admin()));
create policy question_reports_admin_update on public.question_reports for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy question_reports_admin_delete on public.question_reports for delete to authenticated using ((select public.is_admin()));

-- 2-4 뷰 권한: 회원 목록 뷰는 브라우저에서 못 읽게, 나머지는 읽기만
revoke all on public.admin_users_view from anon, authenticated;              -- 관리자 화면은 /api/admin/users (service role)
revoke insert, update, delete, truncate, references, trigger
  on public.questions_with_meta, public.top_frequent_topics from anon, authenticated;   -- 읽기(select)는 남김: CBT 풀기·관리자 화면
revoke all on public.similar_questions from anon, authenticated;             -- 앱이 안 씀, anon 이 부르면 500(무거운 질의). ⓪-b 에 이것을 쓰는 함수가 나오면 이 줄을 빼고 알려 줄 것

commit;


-- ⑤ 실행 뒤 확인 (읽기만, 하나씩) =================================================
-- ⑤-a 새 정책 목록 (questions 4 · ai_explanations 4 · ai_exams 1 · industrial_questions 2 · question_topics 2 · topic_tags 2 · question_reports 4 = 19행)
select tablename, policyname, cmd, roles from pg_policies
 where schemaname = 'public'
   and tablename in ('questions', 'ai_exams', 'ai_explanations', 'ai_exams_v2', 'login_history',
                     'industrial_questions', 'question_reports', 'question_topics', 'topic_tags')
 order by 1, 2;
-- ⑤-b RLS 꺼진 표가 남았는지 — 0행이어야 함
select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
-- ⑤-c 뷰 권한 — admin_users_view·similar_questions 는 안 나오고, 나머지 둘은 SELECT 만
select table_name, grantee, privilege_type from information_schema.role_table_grants
 where table_schema = 'public' and grantee in ('anon', 'authenticated')
   and table_name in ('admin_users_view', 'questions_with_meta', 'similar_questions', 'top_frequent_topics')
 order by 1, 2, 3;
-- ⑤-d 관리자 1명
select count(*) as admins from public.admins;
-- ⑤-e 로그인 없이(anon) 문제 고치기가 막히는지. 결과는 "오류" 로 나오는 것이 정상(일부러 오류를 내어 전부 되돌림):
--      메시지 "확인용(되돌림): anon 이 고친 문제 수 = 0" 이어야 함. "permission denied" 가 나와도 막힌 것(정상)
do $$
declare n int;
begin
  set local role anon;
  update public.questions set explanation = explanation where id = (select min(id) from public.questions);
  get diagnostics n = row_count;
  raise exception '확인용(되돌림): anon 이 고친 문제 수 = %', n;
end $$;


-- ③ 되돌리기 (② 직후 상태로, 백업에서 그대로 복원) =================================
begin;
do $$
declare r record;
begin
  -- 새 정책 지우기
  for r in select policyname, tablename from pg_policies
            where schemaname = 'public' and tablename in (select distinct tablename from sec_backup_20261218.policies
                                                          union select relname from sec_backup_20261218.rls)
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
  -- 예전 정책 그대로 다시 만들기
  for r in select * from sec_backup_20261218.policies loop
    execute format('create policy %I on public.%I as %s for %s to %s%s%s',
      r.policyname, r.tablename, r.permissive, r.cmd,
      (select string_agg(case when x = 'public' then 'public' else quote_ident(x) end, ', ') from unnest(r.roles) as x),
      case when r.qual is not null then ' using (' || r.qual || ')' else '' end,
      case when r.with_check is not null then ' with check (' || r.with_check || ')' else '' end);
  end loop;
  -- RLS 켜짐·꺼짐 되돌리기
  for r in select * from sec_backup_20261218.rls loop
    execute format('alter table public.%I %s row level security', r.relname,
                   case when r.relrowsecurity then 'enable' else 'disable' end);
  end loop;
  -- 뷰·표 권한 되돌리기
  for r in select * from sec_backup_20261218.grants loop
    execute format('grant %s on public.%I to %I', r.privilege_type, r.table_name, r.grantee);
  end loop;
end $$;
drop function public.is_admin();
drop table public.admins;
commit;
-- 되돌린 뒤 백업은 남겨 둔다. 다 끝나고 지울 때: drop schema sec_backup_20261218 cascade;


-- ④ 시뮬레이터 데모 의견 표 (새로 만듦, ② 와 따로 승인) ==============================
-- ★ 실행함: 2026-12-21 09:02 (사용자 승인, 채팅 Claude 가 Supabase 커넥터로, begin … commit 으로 감쌈).
--   확인: 표 있음·RLS 켬·정책 0 / anon 읽기·쓰기 42501 / 서버 키 빈 표 → /api/sim-feedback 실제 코드로 시험 1건(id 1, "[테스트] … 지워도 됨") 200, 잘못된 입력 400.
--   시험 1건 지우기(원하면): delete from public.sim_feedback where id = 1;
-- 확인: 같은 이름 표가 없는지 (0행이어야 함)
select table_name from information_schema.tables where table_schema = 'public' and table_name = 'sim_feedback';

create table public.sim_feedback (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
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

-- ④ 되돌리기
-- drop table public.sim_feedback;
