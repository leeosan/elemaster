-- 2026-12-22 그림 저장소 exam-images: 로그인 안 한 사람이 파일을 올리고·덮어쓰고·지울 수 있던 것을 막음.
-- ★ 운영 DB 에 실행함(2026-12-22, 사용자: ① → ② "Run and enable RLS" → ③ 0줄). 실행 뒤 비로그인·회원 올리기·덮어쓰기·지우기·목록 막힘, 그림 보기·서버 키 올리기 그대로 확인.
-- 찾은 것(2026-12-22, 공개 키로 시험 파일 하나를 올리고 → 덮어쓰고 → 지움, 시험 파일만 썼고 남은 것 없음):
--   비로그인 올리기 됨 · 덮어쓰기 됨 · 지우기 됨 · 파일 목록 보임. (question-images·exam-images-admin 은 막혀 있음)
--   공개 키는 사이트 JS 에 들어 있어 누구나 가짐 → 문제 그림·새 그림을 누구나 지우거나 바꿀 수 있던 상태.
--   12월 이후 바뀐 파일 = Claude 가 올린 ai-cbt 그림 84개뿐(손댄 흔적 없음). 파일 381개 백업 = C:\Users\leewj\elemaster-backup\2026-12-22-exam-images\
-- 이미 한 것(서버 키, SQL 아님): 이 저장소에 올릴 수 있는 종류를 PNG·JPG·GIF·WebP 그림, 5MB 까지로 제한(HTML 같은 것은 못 올림).
--   되돌리기 = update storage.buckets set allowed_mime_types = null, file_size_limit = null where id = 'exam-images';
--   (새 SVG 그림을 서버 키로 올릴 때는 잠깐 'image/svg+xml' 을 더했다가 다시 뺌)
-- 이 SQL 이 바꾸는 것 = storage.objects 에서 'exam-images' 를 대상으로 하는 정책을 모두 지움(먼저 백업).
--   그림 보기(공개 주소)는 정책과 상관없이 그대로 됨. 관리자 그림 올리기는 서버 경로(서버 키)라 그대로 됨. 사이트 코드에서 저장소를 직접 쓰는 곳 없음.
--   바뀌는 것 = 비로그인·회원의 올리기·덮어쓰기·지우기·파일 목록이 막힘.

-- ① 실행 전에 보기 (결과 표를 남겨 두면 좋음)
select policyname, cmd, roles, qual, with_check
from pg_policies where schemaname = 'storage' and tablename = 'objects' order by policyname;

-- ② 실행
begin;
create table if not exists sec_backup_20261218.storage_policies_20261222 as
  select * from pg_policies where schemaname = 'storage' and tablename = 'objects';
do $$
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') like '%''exam-images''%' or coalesce(with_check, '') like '%''exam-images''%')
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
    raise notice '지움: %', p.policyname;
  end loop;
end $$;
commit;

-- ③ 확인 (기대: 0줄). 그 뒤 Claude 가 공개 키로 올리기·덮어쓰기·지우기·목록이 막혔는지 다시 시험함.
select policyname, cmd, roles from pg_policies
where schemaname = 'storage' and tablename = 'objects'
  and (coalesce(qual, '') like '%''exam-images''%' or coalesce(with_check, '') like '%''exam-images''%');

-- ④ 되돌리기 (백업한 정책을 그대로 다시 만듦)
-- do $$
-- declare p record;
-- begin
--   for p in select * from sec_backup_20261218.storage_policies_20261222
--            where coalesce(qual, '') like '%''exam-images''%' or coalesce(with_check, '') like '%''exam-images''%'
--   loop
--     execute format('create policy %I on storage.objects as %s for %s to %s %s %s',
--       p.policyname, p.permissive, p.cmd,
--       (select string_agg(quote_ident(r), ', ') from unnest(p.roles) r),
--       case when p.qual is not null then 'using (' || p.qual || ')' else '' end,
--       case when p.with_check is not null then 'with check (' || p.with_check || ')' else '' end);
--   end loop;
-- end $$;
