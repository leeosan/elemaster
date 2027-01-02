-- 2027-01-02 "다시 풀어 볼까요?"(나의 학습)에서 답한 때를 회원 기록으로 남기는 칸. 전에는 브라우저에만 적어 다른 기기에서 같은 문제를 또 물었다.
-- 있던 줄의 값은 바꾸지 않는다(새 칸은 모두 비어 있음). 자기 줄만 고치는 정책("본인 오답만 수정")이 그대로 이 칸에도 적용된다.
-- 읽는 법: solved_at(틀린 때)부터 reviewed_at 까지의 날 수로 3일·7일 차례를 마쳤는지 본다(src/lib/review-due.ts). 또 틀리면 둘 다 같은 때가 되어 처음부터 다시 센다.
-- 적용: 2027-01-02 lee "실행"(칸 하나 더하기 승인)으로 ① 실행함(마이그레이션 이름 wrong_answers_reviewed_at). 되돌리기 = ③.

-- ① 실행
alter table public.wrong_answers add column reviewed_at timestamptz;
comment on column public.wrong_answers.reviewed_at is '나의 학습 "다시 풀어 볼까요?"에서 마지막으로 답한 때';

-- ② 확인 (기대: timestamp with time zone, YES / 채워진 줄 0)
select data_type, is_nullable from information_schema.columns where table_schema = 'public' and table_name = 'wrong_answers' and column_name = 'reviewed_at';
select count(*) as 전체, count(reviewed_at) as 채워짐 from public.wrong_answers;

-- ③ 되돌리기 (다시 풀어 맞힌 기록만 지워지고 오답은 그대로. 화면 코드를 먼저 되돌린 뒤에)
-- alter table public.wrong_answers drop column reviewed_at;
