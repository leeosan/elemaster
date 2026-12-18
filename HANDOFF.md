# HANDOFF — elemaster.kr 사이트

Next.js 16.2.3 (App Router, Turbopack) · React 19 · Tailwind v4 · Supabase (`@supabase/ssr`) · Vercel(Git 연동).
코드를 쓰기 전에 `AGENTS.md` 대로 `node_modules/next/dist/docs/` 의 해당 글을 읽는다.
시뮬레이터(Unity) 쪽 기록은 `D:\Unity\ElecMasterSim\HANDOFF.md`.

## 지금 상태 (2026-12-18)
- 가지 **`redesign`** (main `c467074` 에서 갈라짐). 미리보기 = 이 가지를 푸시하면 Vercel 이 만든다.
  **main 합치기·실제 배포는 미리보기를 보고 사용자가 승인한 뒤에만.**
- 1차 진행 중: ① 보안 3건 → ② 시뮬레이터 데모(elemaster.kr/simulator) → ③ 디자인 B 공통 스타일 + 메인·CBT.
- 2차: 나머지 페이지 디자인 + 영상·자료 연동.

## 결정 (2026-12-18 사용자)
- 디자인 **B 안 "배관판 작업장"**: 베이지 바탕 #EEE4D2·카드 #FBF7EF·머리 띠 진한 갈색 #3B2616·글 #2B1D10·주황 단추 #F0A04B·링크 #9A4A0C,
  머리 띠 아래 3상 전선색 띠(갈·흑·회), Pretendard. 이모지 아이콘 대신 번호·표, 없는 문제(기사·산업기사·기능사 0문제)는 "준비 중".
  기능·데이터는 건드리지 않는다.
- 영상·자료: 보이는 자리 셋 다(자료실 페이지 · CBT 문제 화면 "관련 영상"(주제·문제 연결) · 실기 공개문제 번호), Instagram 도 공식 embed.
  영상은 직접 올리지 않고 공식 임베드(YouTube 는 youtube-nocookie, 누를 때 불러옴). 표 `media_links` 안은 아래 "할 일".
- 시뮬레이터 데모: **Vercel 같은 사이트 elemaster.kr/simulator**, 데모는 로그인 없이 공개, [의견 보내기]는 로그인.
  미리보기에서 `Content-Encoding: br, br` 이 나오면 **멈추고 보고**(build125 다시 만들기는 사용자가 정함).
- 1차·2차 나눠 배포. **DB 를 바꾸기 전에 SELECT 결과와 되돌리는 SQL 을 먼저 보이고 승인받는다.**
- 원작 CraftsMan(정희채) **elemaster.kr 사용 허락 받음** (2026-12-18 사용자 확인) → 데모 공개 배포의 막힘 없음.

## 보안 정리 (1차 ①, 2026-12-18)
| | 문제 (조사 때 운영 사이트) | 고친 것 | 상태 |
|---|---|---|---|
| S1 | `/api/admin/delete-user` 로그인·관리자 확인 없음 → 누구나 회원 id 로 계정 삭제 가능 | 서버에서 관리자 확인(`requireAdmin`) + id 형식 검사 + 관리자 자신 삭제 막음 | 코드 완료(`redesign`), **운영은 main 배포 전까지 그대로** |
| S2 | `admin_users_view` 를 anon 키로 읽음 → 회원 29명 이메일·이름·접속 기록 노출 | 관리자 화면 회원 목록을 서버 경로 `/api/admin/users`(관리자 확인 + service role)로 | 코드 완료, **DB 권한 회수 승인 대기** (`docs/db/2026-12-18-security.sql`) |
| S3 | `/api/ai-analysis` 로그인 확인 없음 + 브라우저가 보낸 글을 그대로 프롬프트에 → Anthropic 키 무단 사용·아무 문제 풀이 덮어쓰기 | 로그인 필수, 문제 id 만 받아 DB 글로 프롬프트, 회원당 10분 30회(풀이)·5회(분석) (인스턴스별 느슨한 상한), 풀이 저장은 service role | 코드 완료 |
| S4 | 관리자 화면 쓰기(문제 수정·AI 세트·풀이·신고·글 삭제)가 브라우저에서 바로 DB 로 → RLS 정책에 달림 | — | **pg_policies 결과 받은 뒤 판단** |
- 관리자 이메일 상수는 `src/lib/admin.ts` 한 곳으로 모음(화면 표시용, 실제 권한은 서버·RLS).
- 확인: `npx tsc --noEmit` 0, `npx next build` 통과, 로컬 `next start` 에서 로그인 없이 부르면 delete-user 403·users 403·ai-analysis 401.
  로그인한 관리자·회원으로의 확인은 미리보기에서 사용자가 한다(관리자 회원 목록이 보이는지, CBT AI 풀이가 나오는지).
- 저장소가 GitHub 에 **공개**라 코드의 관리자 이메일·`src/private/` 도 누구나 볼 수 있음(보안 경계는 서버·RLS 로 둬야 함).

## 관리자 화면 멈춤 (2026-12-18, 가지 `admin-fix`)
- 사용자 보고: 운영에서 관리자로 로그인하면 신고 관리·게시판 관리 등이 "불러오는 중" 에서 멈춤 (DB: admins 1명·is_admin() 실행 권한 있음·question_reports 93행).
- 조사: 관리자 화면은 ② 로 막은 것(admin_users_view·login_history·ai_exams_v2·similar_questions·권한 줄인 뷰)을 브라우저에서 읽지 않음(회원 목록은 이미 서버 경로).
  화면이 읽는 표는 모두 DB 가 0.1초 안에 답함. 예전 코드는 DB 오류면 빈 목록을 보이지 "불러오는 중" 에 멈추지 않음 →
  멈춤은 브라우저 쪽: ① 화면 안에서 만든 `<QuestionTable/>` 이 상태가 바뀔 때마다 2341줄 표를 통째로 다시 만듦(헤드리스 Edge 에서 문제 편집기 열기 80초)
  ② 브라우저 Supabase 클라이언트가 답 없이 기다리는 경우(재현은 못 함). posts·comments 관리자 정책이 없어 글 삭제가 0건으로 끝나던 것도 있음.
- 고침: 관리자 화면의 읽기·쓰기를 모두 서버 경로 `/api/admin/op`(작업 목록 OPS 만, `checkAdmin` = 세션 + is_admin() 후 service role)·`/api/admin/upload`(그림)로.
  브라우저 Supabase 클라이언트를 관리자 화면에서 쓰지 않음. 실패·20초 응답 없음 → 탭마다 오류 글 + [다시 시도]. 문제 표는 함수로 그리고 200줄씩 [더 보기].
  글 삭제는 댓글·추천도 같이, AI 세트 재생성은 새 세트를 넣은 뒤 예전 행 삭제. DB 변경 없음.
- 확인(로컬 next start + 헤드리스 Edge, CDP 로 /api/admin/* 를 서버 op 코드에 연결해 실제 DB 읽기, 쓰기는 누르지 않음·없는 id 로만):
  6개 탭·문제 편집기·AI 풀이 편집기·신고 전체 93·세트 1(60문제)·주제 펼치기 모두 로딩 끝남, 서버 실패·응답 없음(20초)·관리자 확인 실패 때 오류 글.
  같은 조작 시간(헤드리스, 화면 멈춤 포함) 옛→새: 문제 편집기 열기 80초→0.2초, 문제 탭 17.7초→0.14초, 신고 전체 5.5초→0.3초.
- 쓰기(문제·정답 저장, 신고 처리, AI 풀이 저장·삭제, 세트 삭제·재생성, 그림 올리기, 글 삭제)는 운영에서 관리자가 직접 확인해야 함.

## 할 일
- [ ] DB: `admin_users_view` anon·authenticated 권한 회수 — SQL ①확인 결과를 받은 뒤 승인받고 실행
- [ ] RLS 정책 결과 받기 → `ai_explanations`·`questions`·`question_reports`·`ai_exams`·`posts` 쓰기 권한이 관리자만인지 확인
- [ ] 미리보기 확인 → 보안 커밋 main 합치기(사용자 승인)
- [ ] 1차 ② 시뮬레이터 데모: `public/simulator/build124/` + `next.config` headers·rewrites(.br), "데모 · build124" 띠, 휴대폰 안내, [의견 보내기](표 `sim_feedback`, DB 변경 승인 필요)
- [ ] 1차 ③ 디자인 B: 공통(색·글꼴·머리글 줄바꿈·휴대폰 넘침·이모지) → 메인·CBT
- [ ] 2차: 나머지 페이지 + `media_links` 표(종류·주소·영상 id·제목·출처·설명·공개·순서, 연결 = 종목·과목·문제·주제(topic_tags)·실기 번호; 읽기 = 공개된 것 누구나, 쓰기 = 관리자) + 관리자 "자료 관리" 탭 + 자료실 + 문제 화면 관련 영상
- [ ] 공개문제 도면(빌드의 `problems/`)을 공개 데모에 넣어도 되는지 확인

## 작업 환경
- 저장소 `C:\Users\leewj\elemaster` (바탕 화면 `elemaster` 는 옛 복사본, 쓰지 않음). `.env.local` 은 git 제외(옛 복사본에서 복사).
- `npm ci` → `npx tsc --noEmit` → `npx next build`. 로컬 확인 `npx next start -p 3123`(확인 뒤 끔).
- Supabase CLI·Vercel CLI 없음. RLS 정책 원문은 PostgREST 로 못 읽어서 사용자가 SQL 편집기에서 SELECT 를 돌려 준다.
