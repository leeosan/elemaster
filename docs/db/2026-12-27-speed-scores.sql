-- 2026-12-27 60초 스피드 퀴즈(/quiz/speed) 주간 순위 표. 회원마다 한 주에 한 줄(그 주의 가장 높은 점수).
-- ★ 운영 DB 에 아직 실행하지 않음. 실행 전에는 화면에 순위 칸이 안 나오고 퀴즈는 그대로 된다.
-- 적용: Supabase → SQL Editor 에 ① 실행 → ② 로 확인. 되돌리기 = ③. 있던 표·줄은 바꾸지 않는다.
-- 읽기·쓰기 = 서버 키만(RLS 켜고 정책 없음): 점수는 서버가 채점해 넣고, 순위는 /api/quiz/speed 가 가린 이름으로만 내보낸다.
-- name 에는 첫 글자만 남긴 이름("이**")을 넣는다. 회원이 탈퇴하면 그 줄도 지워진다.

-- ① 실행
begin;
create table public.speed_scores (
  week       date        not null,   -- 그 주 월요일(한국 시각)
  user_id    uuid        not null references auth.users (id) on delete cascade,
  name       text        not null check (char_length(name) <= 20),
  score      integer     not null check (score > 0),
  correct    smallint    not null check (correct > 0),
  best_combo smallint    not null check (best_combo > 0),
  played_at  timestamptz not null default now(),
  primary key (week, user_id)
);
create index speed_scores_rank on public.speed_scores (week, score desc, played_at);
create index speed_scores_user on public.speed_scores (user_id);
alter table public.speed_scores enable row level security;
revoke all on public.speed_scores from anon, authenticated, public;
commit;

-- ② 확인 (기대: rls = true, 정책 0, anon·authenticated 권한 없음)
select relrowsecurity as rls, (select count(*) from pg_policies where schemaname = 'public' and tablename = 'speed_scores') as policies
from pg_class where oid = 'public.speed_scores'::regclass;
select grantee, string_agg(privilege_type, ',' order by privilege_type) from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'speed_scores' group by grantee order by grantee;

-- ③ 되돌리기 (순위 기록이 모두 지워짐)
-- drop table public.speed_scores;
