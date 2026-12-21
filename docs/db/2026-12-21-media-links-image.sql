-- 2026-12-21 필기 자료(media_links)에 그림(provider = 'image', 위키미디어 공용)을 받게 함.
-- 바뀌는 것 = provider 칸의 허용 값 하나 더. 있는 자료·읽기 정책·함수는 그대로.
-- 순서: 새 화면 배포 뒤에 실행(예전 화면은 그림을 모름). 실행 전에는 [새 자료 찾기 → 그림] 만 "먼저 실행하세요" 로 멈춘다.

-- ★ 실행함: 2026-12-21 22:40쯤 사용자가 Supabase SQL 창에서(같은 내용을 한 문장으로). 확인 = 서버 키로 그림 줄 넣기 됨 → 지움, 엉뚱한 종류는 23514 로 막힘.

-- ① 실행
begin;
alter table public.media_links drop constraint media_links_provider_check;
alter table public.media_links add constraint media_links_provider_check check (provider in ('youtube', 'instagram', 'image'));
commit;

-- ② 확인 (기대: CHECK ((provider = ANY (ARRAY['youtube'::text, 'instagram'::text, 'image'::text]))))
select pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.media_links'::regclass and conname = 'media_links_provider_check';

-- ③ 되돌리기 (그림 자료를 먼저 지워야 함)
-- begin;
-- delete from public.media_links where provider = 'image';
-- alter table public.media_links drop constraint media_links_provider_check;
-- alter table public.media_links add constraint media_links_provider_check check (provider in ('youtube', 'instagram'));
-- commit;
