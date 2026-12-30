-- 2026-12-30 나의 학습 "전체 초기화": 회원이 자기 학습 기록(study_logs)과 AI 모의고사 점수(ai_mock_results)를 지울 수 있게 한다.
-- 까닭: 초기화는 로그인 세션(RLS, 자기 줄만)으로만 지운다(service role 은 관리자 확인 뒤에만, src/lib/supabase-server.ts).
--       오답(wrong_answers)·북마크(bookmarks)·AI 모의고사 오답(ai_mock_wrong)은 자기 줄 지우기 정책이 이미 있고, 이 두 표만 없다.
-- 적용: 아직 실행 안 함(사용자 승인 뒤 ① ②). 실행 전에는 초기화가 이 두 표를 지우지 못하고 화면이 "남은 기록" 으로 알린다.
-- 있던 정책·줄은 바꾸지 않는다. 남의 줄은 지울 수 없다(using = 자기 user_id). anon 은 그대로.

-- ① 실행
begin;
create policy study_logs_delete_own on public.study_logs for delete to authenticated using (user_id = (select auth.uid()));
create policy ai_mock_results_delete_own on public.ai_mock_results for delete to authenticated using (user_id = (select auth.uid()));
grant delete on public.ai_mock_results to authenticated;   -- study_logs 는 지우기 권한이 이미 있음(정책만 없음)
commit;

-- ② 확인 (기대: 두 정책 DELETE · {authenticated}, ai_mock_results 권한 DELETE,INSERT,SELECT)
select tablename, policyname, cmd, roles::text, qual from pg_policies
where schemaname = 'public' and policyname in ('study_logs_delete_own', 'ai_mock_results_delete_own');
select table_name, grantee, string_agg(privilege_type, ',' order by privilege_type) from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'ai_mock_results' and grantee = 'authenticated' group by 1, 2;

-- ③ 되돌리기 (초기화가 이 두 표를 다시 못 지움, 기록은 그대로)
-- drop policy study_logs_delete_own on public.study_logs;
-- drop policy ai_mock_results_delete_own on public.ai_mock_results;
-- revoke delete on public.ai_mock_results from authenticated;
