-- 2026-12-18 필기 문제 공개 범위 (사용자 결정): 2018년까지 공개, 2019년부터는 관리자만.
-- 지금(조사 때): questions 2341 = 2006~2018 1505 + 2019~2025 836, 모두 anon 키로 읽힘. ai_explanations 1913 중 2019 이후 문제 풀이 480.
-- 순서: ⓪ 확인(읽기만, 사용자가 SQL 편집기에서) → 최종 ① 을 보이고 승인 → ① 실행 → ③ 확인. 되돌리기 ②.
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

-- ① 변경 (초안: 뷰 부분은 ⓪ 결과로 확정) ===========================================
-- begin;
-- drop policy questions_read on public.questions;
-- create policy questions_read on public.questions for select to anon, authenticated
--   using (year <= 2018 or (select public.is_admin()));
--
-- drop policy ai_explanations_read on public.ai_explanations;
-- create policy ai_explanations_read on public.ai_explanations for select to anon, authenticated
--   using ((select public.is_admin()) or exists (select 1 from public.questions q where q.id = question_id and q.year <= 2018));
--
-- -- 뷰 questions_with_meta 가 정책을 따르게: ⓪ 의 def 가 questions(와 anon 이 읽을 수 있는 것)만 읽으면
-- alter view public.questions_with_meta set (security_invoker = true);
-- -- (그렇지 않으면 뷰를 같은 정의 + where (q.year <= 2018 or (select public.is_admin())) 로 다시 만듦)
-- commit;

-- ② 되돌리기 =========================================================================
-- begin;
-- drop policy questions_read on public.questions;
-- create policy questions_read on public.questions for select to anon, authenticated using (true);
-- drop policy ai_explanations_read on public.ai_explanations;
-- create policy ai_explanations_read on public.ai_explanations for select to anon, authenticated using (true);
-- alter view public.questions_with_meta reset (security_invoker);   -- ⓪ 에서 opt 가 비어 있었을 때
-- commit;

-- ③ 확인 (anon 으로, 바꾸지 않음) ======================================================
-- 예상: q_all 1505 · q_late 0 · qwm_late 0 · ae_all 1433(= 1913 - 480)
-- begin;
-- set local role anon;
-- select (select count(*) from public.questions) as q_all,
--        (select count(*) from public.questions where year > 2018) as q_late,
--        (select count(*) from public.questions_with_meta where year > 2018) as qwm_late,
--        (select count(*) from public.ai_explanations) as ae_all;
-- rollback;
