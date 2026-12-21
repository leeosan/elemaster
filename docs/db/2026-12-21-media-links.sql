-- 2026-12-21 필기 자료 연동 표 media_links (유튜브·인스타 공식 임베드). 설계안 → 사용자 결정 → ⓪ → ① 실행 → ③ 확인.
-- 사용자 결정(2026-12-21, 설계안의 추천 그대로):
--   1) 2019년 이후 문제에 붙인 자료는 관리자만 (문제 자체와 같은 기준: questions_read = year <= 2018 or is_admin())
--   2) 배포는 두 번: ① DB + 관리자 "자료 관리" 탭 → ② 문제 화면 "관련 영상" + 자료실
--   3) 실기 공개문제 번호 연결은 이번에 뺌 (나중에 칸 하나 더)
-- 설계 요점: 표 하나·줄마다 연결 대상 하나(target = exam·subject·chapter·topic·question), 같은 영상을 같은 곳에 두 번 못 넣음(no_dup).
--   읽기 = 공개(is_public)된 것 누구나 + 관리자는 전부, 쓰기 정책 없음 = 관리자 화면 서버 경로(/api/admin/op, checkAdmin + 서버 키)만.
--   문제 화면은 media_for_question(qid) 한 번(security invoker = 문제·자료 RLS 그대로, 2019 이후 문제는 비관리자에게 빈 결과).
--   유튜브 썸네일은 id 로 만듦(i.ytimg.com/vi/{id}/mqdefault.jpg, 저장 안 함). 인스타 썸네일은 관리자가 올림(선택):
--   Meta 공식 oEmbed 가 2025-11-03 부터 thumbnail_url·author_name 을 안 주고 앱 심사·토큰이 필요함.
-- ★ 실행함: 2026-12-21 11:56 ① (사용자 승인, 채팅 Claude 가 Supabase 커넥터로). 붙여 넣으며 잘린 글자
--   ("m.sort_order, m.id" · "'subject', s18" · "'question', null, q18|q19")는 이 글대로 고쳐 실행. 결과는 맨 아래.

-- ⓪ 확인 (읽기만, 세 개를 따로) =======================================================
-- ⓪-1 새로 만들 것이 없는지·연결할 칸 형식
select
  to_regclass('public.media_links')                     as media_links,
  to_regprocedure('public.media_for_question(integer)') as rpc,
  to_regprocedure('public.is_admin()')                  as is_admin_fn,
  (select string_agg(c.table_name || '.id ' || c.data_type, ', ' order by c.table_name)
     from information_schema.columns c
    where c.table_schema = 'public' and c.column_name = 'id'
      and c.table_name in ('questions', 'topic_tags', 'exam_types'))           as id_types,
  (select count(*) from public.topic_tags)              as topic_tags_rows,
  (select count(*) from public.question_topics)         as question_topics_rows;

-- ⓪-2 함수가 읽을 표의 공개·회원 읽기 권한
select t as table_name,
       has_table_privilege('anon', 'public.' || t, 'select')          as anon_select,
       has_table_privilege('authenticated', 'public.' || t, 'select') as auth_select,
       (select relrowsecurity from pg_class where oid = ('public.' || t)::regclass) as rls_on
from unnest(array['questions', 'question_topics', 'topic_tags', 'exam_types']) as t;

-- ⓪-3 그 표들의 정책
select tablename, policyname, cmd, roles::text as roles, qual
from pg_policies
where schemaname = 'public'
  and tablename in ('questions', 'question_topics', 'topic_tags', 'exam_types')
order by tablename, cmd, policyname;

-- ⓪ 결과 (2026-12-21, 채팅 Claude 커넥터, 기대와 같음):
--   ⓪-1 media_links null · rpc null · is_admin() 있음 · id 셋 다 integer · topic_tags 175 · question_topics 5322
--   ⓪-2 네 표 모두 anon·authenticated SELECT 권한 있음, RLS 켬
--   ⓪-3 exam_types "전체 공개" SELECT {public} true / question_topics_read·topic_tags_read SELECT {anon,authenticated} true
--        (+ 각 *_admin_write ALL is_admin()) / questions_read SELECT ((year <= 2018) OR is_admin()), questions_admin_* = is_admin()
--   (조사 때 서버 키: 기능장 문제 2341 = 2018까지 1505 + 2019 이후 836, 과목 7, 모든 문제가 주제 1~3개에 연결)

-- ① 만들기 (실행함 2026-12-21 11:56, 이 글 그대로. 다시 돌리면 앞쪽 확인에서 멈춤) ==========
-- begin;
-- do $$ begin
--   if to_regclass('public.media_links') is not null then raise exception 'media_links 가 이미 있음'; end if;
--   if to_regprocedure('public.media_for_question(integer)') is not null then raise exception 'media_for_question 이 이미 있음'; end if;
--   if to_regprocedure('public.is_admin()') is null then raise exception 'is_admin() 없음'; end if;
-- end $$;
--
-- create table public.media_links (
--   id            bigint generated always as identity primary key,
--   provider      text not null check (provider in ('youtube', 'instagram')),
--   url           text not null check (url ~ '^https://' and char_length(url) <= 500),
--   external_id   text not null check (external_id ~ '^[A-Za-z0-9_-]{6,40}$'),
--   is_vertical   boolean not null default false,
--   start_seconds integer check (start_seconds between 0 and 86400),
--   title         text not null check (char_length(title) between 1 and 200),
--   source        text check (char_length(source) <= 100),
--   description   text check (char_length(description) <= 1000),
--   thumbnail_url text check (thumbnail_url ~ '^https://' and char_length(thumbnail_url) <= 500),
--   exam_type_id  integer not null default 1 references public.exam_types(id),
--   target        text not null check (target in ('exam', 'subject', 'chapter', 'topic', 'question')),
--   subject       text,
--   chapter       text,
--   topic_id      integer references public.topic_tags(id) on delete cascade,
--   question_id   integer references public.questions(id) on delete cascade,
--   sort_order    integer not null default 0,
--   is_public     boolean not null default false,
--   created_at    timestamptz not null default now(),
--   updated_at    timestamptz not null default now(),
--   constraint media_links_target_cols check (
--        (target = 'exam'     and subject is null     and chapter is null     and topic_id is null     and question_id is null)
--     or (target = 'subject'  and subject is not null and chapter is null     and topic_id is null     and question_id is null)
--     or (target = 'chapter'  and subject is not null and chapter is not null and topic_id is null     and question_id is null)
--     or (target = 'topic'    and subject is null     and chapter is null     and topic_id is not null and question_id is null)
--     or (target = 'question' and subject is null     and chapter is null     and topic_id is null     and question_id is not null))
-- );
-- comment on table public.media_links is '필기 자료 연동(유튜브·인스타 공식 임베드, 2026-12-21). 읽기 = 공개된 것 누구나(2019년 이후 문제에 붙인 것은 관리자만), 쓰기 = /api/admin/op 서버 키만';
--
-- create unique index media_links_no_dup on public.media_links
--   (provider, external_id, target, coalesce(subject, ''), coalesce(chapter, ''), coalesce(topic_id, 0), coalesce(question_id, 0));
-- create index media_links_question on public.media_links (question_id) where question_id is not null;
-- create index media_links_topic    on public.media_links (topic_id)    where topic_id is not null;
-- create index media_links_list     on public.media_links (exam_type_id, target, subject, chapter, sort_order);
--
-- alter table public.media_links enable row level security;
-- revoke all on public.media_links from anon, authenticated;
-- grant select on public.media_links to anon, authenticated;
-- create policy media_links_read on public.media_links for select to anon, authenticated using (
--   (select public.is_admin())
--   or (is_public and (question_id is null
--       or exists (select 1 from public.questions q where q.id = media_links.question_id and q.year <= 2018)))
-- );
--
-- create function public.media_for_question(qid integer)
-- returns setof public.media_links
-- language sql stable security invoker set search_path = public
-- as $$
--   select m.*
--   from public.questions q
--   join public.media_links m on m.exam_type_id = q.exam_type_id
--   where q.id = qid
--     and (   (m.target = 'question' and m.question_id = q.id)
--          or (m.target = 'topic'    and m.topic_id in (select qt.topic_id from public.question_topics qt where qt.question_id = q.id))
--          or (m.target = 'chapter'  and m.subject = q.subject
--                                    and m.chapter in (select t.chapter from public.question_topics qt
--                                                        join public.topic_tags t on t.id = qt.topic_id where qt.question_id = q.id))
--          or (m.target = 'subject'  and m.subject = q.subject))
--   order by case m.target when 'question' then 0 when 'topic' then 1 when 'chapter' then 2 else 3 end, m.sort_order, m.id
--   limit 12
-- $$;
-- revoke all on function public.media_for_question(integer) from public;
-- grant execute on function public.media_for_question(integer) to anon, authenticated;
-- commit;

-- ② 되돌리기 (새로 만든 함수·표만. 넣은 자료도 지워지니 자료를 넣은 뒤라면 먼저 내보내기) =========
-- begin;
-- drop function if exists public.media_for_question(integer);
-- drop table if exists public.media_links;
-- commit;

-- ③ 확인 (실행 뒤) ===================================================================
-- ③-1 보안: 기대 rls_on true · policies media_links_read:SELECT · grants anon:SELECT, authenticated:SELECT · anon_rpc true
-- select
--   (select relrowsecurity from pg_class where oid = 'public.media_links'::regclass)  as rls_on,
--   (select string_agg(policyname || ':' || cmd, ', ') from pg_policies
--     where schemaname = 'public' and tablename = 'media_links')                      as policies,
--   (select string_agg(grantee || ':' || privilege_type, ', ' order by grantee)
--      from information_schema.role_table_grants
--     where table_schema = 'public' and table_name = 'media_links'
--       and grantee in ('anon', 'authenticated'))                                     as grants,
--   has_function_privilege('anon', 'public.media_for_question(integer)', 'execute')   as anon_rpc;
--
-- ③-2 표 모양: 기대 색인 5 · 제약 14 (pkey 1·fkey 3·check 9·target_cols 1) · 줄 0
-- select
--   (select string_agg(indexname, ', ' order by indexname) from pg_indexes
--     where schemaname = 'public' and tablename = 'media_links')                       as indexes,
--   (select count(*) from pg_constraint where conrelid = 'public.media_links'::regclass) as constraints,
--   (select count(*) from public.media_links)                                          as rows;
--
-- ③-3 공개 범위 시험 (시험 4줄을 넣고 anon 으로 센 뒤 일부러 오류로 모두 되돌림, 남는 것 = 건너뛴 id 번호뿐)
-- do $$
-- declare
--   q18 integer; s18 text; q19 integer;
--   seen text; rpc18 integer; rpc19 integer;
-- begin
--   select id, subject into q18, s18 from public.questions where exam_type_id = 1 and year = 2018 order by id limit 1;
--   select id into q19 from public.questions where exam_type_id = 1 and year > 2018 order by id limit 1;
--   insert into public.media_links (provider, url, external_id, title, target, subject, question_id, is_public) values
--     ('youtube', 'https://www.youtube.com/watch?v=test_media_1', 'test_media_1', '[시험] 과목 공개',       'subject',  s18,  null, true),
--     ('youtube', 'https://www.youtube.com/watch?v=test_media_2', 'test_media_2', '[시험] 과목 비공개',     'subject',  s18,  null, false),
--     ('youtube', 'https://www.youtube.com/watch?v=test_media_3', 'test_media_3', '[시험] 2018 문제',       'question', null, q18,  true),
--     ('youtube', 'https://www.youtube.com/watch?v=test_media_4', 'test_media_4', '[시험] 2019 이후 문제',  'question', null, q19,  true);
--   execute 'set local role anon';
--   select string_agg(title, ' / ' order by id) into seen from public.media_links;
--   select count(*) into rpc18 from public.media_for_question(q18);
--   select count(*) into rpc19 from public.media_for_question(q19);
--   raise exception '시험 끝(일부러 오류로 되돌림, 남는 것 없음) | anon 이 보는 것: % | 함수 2018 문제: %개 | 함수 2019 이후 문제: %개', seen, rpc18, rpc19;
-- end $$;

-- ③ 결과 (2026-12-21 11:56 뒤) ========================================================
-- 채팅 Claude(커넥터): ③-1 rls_on true · media_links_read:SELECT · anon:SELECT, authenticated:SELECT · anon_rpc true
--   ③-2 색인 media_links_list·no_dup·pkey·question·topic · 제약 14 · 줄 0
--   ③-3 (오류로 되돌림) anon 이 보는 것 = "[시험] 과목 공개 / [시험] 2018 문제" · 함수 2018 문제 2개 · 함수 2019 이후 문제 0개
--   → 비공개는 안 보임 · 2019 이후 문제 자료는 비관리자에게 안 보임 · 함수도 같은 기준. 주제·단원 연결 길은 관리자 탭을 만든 뒤 실제 자료로 확인.
-- Claude(공개 키, 실제 PostgREST 경로): 읽기 200 0건 · 넣기 401 42501 · 고치기·지우기(0줄 대상) 401 42501 ·
--   함수 media_for_question(2018 문제 id 6) 200 [] · (2019 문제 id 1982) 200 [] · 서버 키 읽기 0줄 · 칸 20개(id int64, 연결 id int32)
