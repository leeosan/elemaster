-- 2026-12-18 필기 문제 공개 범위 (사용자 결정): 2018년까지 공개, 2019년부터는 관리자만.
-- 지금(조사 때): questions 2341 = 2006~2018 1505 + 2019~2025 836, 모두 anon 키로 읽힘. ai_explanations 1913 중 2019 이후 문제 풀이 480.
-- 순서: ⓪ 확인(읽기만, 사용자가 SQL 편집기에서) → 최종 ① 을 보이고 승인 → ① 실행 → ③ 확인. 되돌리기 ②.
-- ★ 실행함: 2026-12-21 09:02 ① (사용자 승인, 채팅 Claude 가 Supabase 커넥터로). 결과는 ③ 아래.
-- 코드(가지 public-years)는 ① 전에 배포해도 됨: 화면·AI 분석이 같은 기준(PUBLIC_MAX_YEAR = 2018)으로 먼저 거름. 실제로 막는 곳은 ①.
-- 관리자 화면은 서버 키(service role)로 읽어 영향 없음.

-- ⓪ 확인 (읽기만, 한 결과 표) ========================================================
select 'view' as kind, c.relname::text as name, coalesce(array_to_string(c.reloptions, ','), '') as opt, pg_get_viewdef(c.oid, true) as def
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in ('questions_with_meta', 'top_frequent_topics')
union all
select 'func', p.proname::text, case when p.prosecdef then 'security definer' else 'invoker' end, pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname like 'get_popular_questions%'
union all
select 'policy', tablename::text || '.' || policyname::text, array_to_string(roles, ','), qual
from pg_policies
where schemaname = 'public' and tablename in ('questions', 'ai_explanations') and cmd = 'SELECT';

-- ⓪ 결과 (2026-12-21, 사용자):
--   questions_with_meta = questions 만 읽음(본문 + 같은 글 묶음 dup), 옵션 없음 → security_invoker 로 정책을 따르게(다시 만들지 않음)
--   top_frequent_topics = 주제 통계만(문제 글 없음), 관리자 서버 경로(admin/op topics.list)만 씀 → 그대로 둠(사용자 결정)
--   get_popular_questions_public = invoker, 이미 2006~2018 / get_popular_questions = invoker, 관리자 확인 뒤 → 바꿀 것 없음
--   questions_read·ai_explanations_read = anon,authenticated using (true)
--   영향: "N회 동일 출제"(dup)는 관리자가 아니면 2018년까지만 셈 → 공개 문제 표시 284개 중 112개 바뀜(71개 사라짐·41개 숫자 줄어듦), 관리자는 그대로

-- ① 변경 (실행함 2026-12-21 09:02, 이 글 그대로. 다시 돌리면 안전 확인에서 멈춤) ==========
-- begin;
-- do $$
-- begin
--   if current_setting('server_version_num')::int < 150000 then
--     raise exception 'Postgres 15 미만이라 security_invoker 를 쓸 수 없음 — 취소';
--   end if;
--   if not has_function_privilege('anon', 'public.is_admin()', 'execute') then
--     raise exception 'anon 이 is_admin() 을 실행할 수 없음 — 취소';
--   end if;
--   if (select count(*) from pg_policies
--        where schemaname = 'public' and cmd = 'SELECT' and qual = 'true'
--          and ((tablename = 'questions' and policyname = 'questions_read')
--            or (tablename = 'ai_explanations' and policyname = 'ai_explanations_read'))) <> 2 then
--     raise exception '읽기 정책이 ⓪ 때와 다름 — 취소';
--   end if;
-- end $$;
--
-- drop policy questions_read on public.questions;
-- create policy questions_read on public.questions
--   for select to anon, authenticated
--   using (year <= 2018 or (select public.is_admin()));
--
-- drop policy ai_explanations_read on public.ai_explanations;
-- create policy ai_explanations_read on public.ai_explanations
--   for select to anon, authenticated
--   using ((select public.is_admin())
--          or exists (select 1 from public.questions q
--                      where q.id = ai_explanations.question_id and q.year <= 2018));
--
-- alter view public.questions_with_meta set (security_invoker = true);
--
-- commit;

-- ② 되돌리기 (⓪ 때와 같은 상태로) ====================================================
-- begin;
-- drop policy questions_read on public.questions;
-- create policy questions_read on public.questions for select to anon, authenticated using (true);
-- drop policy ai_explanations_read on public.ai_explanations;
-- create policy ai_explanations_read on public.ai_explanations for select to anon, authenticated using (true);
-- alter view public.questions_with_meta reset (security_invoker);   -- ⓪ 에서 opt 가 비어 있었을 때
-- commit;

-- ③ 확인 (anon 으로, 바꾸지 않음) ======================================================
-- 예상: q_all 1505 · q_late 0 · qwm_late 0 · ae_all 1433(= 1913 - 480) → 실제 ae_all 1404 (아래)
-- begin;
-- set local role anon;
-- select (select count(*) from public.questions) as q_all,
--        (select count(*) from public.questions where year > 2018) as q_late,
--        (select count(*) from public.questions_with_meta where year > 2018) as qwm_late,
--        (select count(*) from public.ai_explanations) as ae_all;
-- rollback;

-- ③ 결과 (2026-12-21 09:02 뒤) ========================================================
-- 사용자(SQL ③, anon): q_all 1505 · q_late 0 · qwm_late 0 · ae_all 1404
-- Claude(공개 키, 실제 PostgREST 경로): questions 1505·2019 이후 0 / questions_with_meta 1505·2019 이후 0 /
--   ai_explanations 1404·2019 이후 0 / 2018년 64회 60문제(동일 출제 표시 9)·2020년 67회 0 / 인기 문제 공개 함수 7과목 200·2019 이후 회차 언급 0
-- 1404 인 까닭(서버 키): ai_explanations 1913 = 2018까지 문제 풀이 1404 + 2019 이후 480 + question_id 가 빈 풀이 29.
--   빈 풀이 29개는 문제에 이어지지 않아 어느 화면에서도 쓰이지 않음(문제 id 로만 찾음) → 숨겨져도 영향 없음. 정리할지는 나중에 결정.
