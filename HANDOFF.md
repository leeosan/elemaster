# HANDOFF — elemaster.kr 사이트

Next.js 16.2.3 (App Router, Turbopack) · React 19 · Tailwind v4 · Supabase (`@supabase/ssr`) · Vercel(Git 연동).
코드를 쓰기 전에 `AGENTS.md` 대로 `node_modules/next/dist/docs/` 의 해당 글을 읽는다.
시뮬레이터(Unity) 쪽 기록은 `D:\Unity\ElecMasterSim\HANDOFF.md`.

## 지금 상태 (2026-12-18)
- **운영(main) = `acff5e3` 보안만 배포함** (2026-12-18 13:18, 사용자 승인). 보안 커밋 `952ad2c` + `requireAdmin` is_admin·SQL 기록 `acff5e3`. 데모·디자인은 운영에 없음.
- **DB ② 실행함** (2026-12-18 사용자가 SQL 편집기에서, Success). ⑤: a 정책 19개 · b RLS 꺼진 표 0 · c questions_with_meta·top_frequent_topics 만 SELECT · d 관리자 1명 · e anon 수정 0건.
  백업 스키마 `sec_backup_20261218` 남김(③ 되돌리기용).
- 가지 **`redesign`** = main + 1차 데모·디자인(`477de10`). 미리보기 = https://elemaster-git-redesign-leeosans-projects.vercel.app/ (Vercel 로그인 보호).
  **1차 나머지(데모·디자인)는 사용자가 미리보기를 본 뒤 정함.** DB ④ `sim_feedback` 표도 그때.
- 2차: 나머지 페이지 디자인(이모지 약 180개: admin·mypage·exam-info·calculator 등) + 영상·자료 연동 + posts·comments 관리자 정책.

## 운영 보안 배포 확인 (2026-12-18, 로그인 없이)
- `/api/admin/delete-user`: 없는 id(0 UUID)·틀린 형식·빈 요청 모두 **403 "권한 없음"** (지울 수 있는 id 는 보내지 않음)
- `/api/admin/users` 403 · `/api/ai-analysis` 401 · `/`·`/cbt`·`/cbt/past`·`/exam-info`·`/community`·`/login` 200 · `/simulator` 404(운영에 아직 없음)
- anon 키 읽기: admin_users_view·similar_questions·login_history·ai_exams_v2·admins **막힘(401)**, ai_exams 0행·question_reports 0행(관리자만),
  questions 2341·ai_explanations 1913·questions_with_meta 2341·top_frequent_topics 175·question_topics 5322·topic_tags 175 읽힘(예전과 같음), is_admin() = false
- 로그인한 관리자 화면(회원 목록·문제 수정·신고 처리)·회원 CBT(AI 풀이·신고)는 사용자 확인 필요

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
| S1 | `/api/admin/delete-user` 로그인·관리자 확인 없음 → 누구나 회원 id 로 계정 삭제 가능 | 서버에서 관리자 확인(`requireAdmin`) + id 형식 검사 + 관리자 자신 삭제 막음 | **운영 배포 `acff5e3`, 로그인 없이 403 확인** |
| S2 | `admin_users_view` 를 anon 키로 읽음 → 회원 29명 이메일·이름·접속 기록 노출 | 관리자 화면 회원 목록을 서버 경로 `/api/admin/users`(관리자 확인 + service role)로 | **운영 배포 + DB ② 실행, anon 401 확인** |
| S3 | `/api/ai-analysis` 로그인 확인 없음 + 브라우저가 보낸 글을 그대로 프롬프트에 → Anthropic 키 무단 사용·아무 문제 풀이 덮어쓰기 | 로그인 필수, 문제 id 만 받아 DB 글로 프롬프트, 회원당 10분 30회(풀이)·5회(분석) (인스턴스별 느슨한 상한), 풀이 저장은 service role | **운영 배포, 401 확인** |
| S4 | 사용자 ① 확인(2026-12-18): **questions UPDATE 정책이 using=true → 누구나 문제 수정 가능**, RLS 꺼짐 ai_explanations·ai_exams_v2·login_history, 뷰 4개(admin_users_view·questions_with_meta·similar_questions·top_frequent_topics)에 anon·authenticated 모든 권한, 관리자 정책이 이메일 하드코딩(ai_exams 중복 4개 등) | SQL ②: 백업 → `admins` 표 + `is_admin()` → 대상 9개 표 정책 다시 만듦 → RLS 켬 → 뷰 권한 줄임. ③ 은 백업에서 그대로 복원. `requireAdmin` 은 `is_admin()` 을 쓰고, 함수가 없을 때만(PGRST202) 이메일로 | **DB ② 실행(⑤ 예상대로) + 코드 운영 배포** |
- 관리자 이메일 상수는 `src/lib/admin.ts` 한 곳으로 모음(화면 표시용, 실제 권한은 서버·RLS).
- 확인: `npx tsc --noEmit` 0, `npx next build` 통과, 로컬 `next start` 에서 로그인 없이 부르면 delete-user 403·users 403·ai-analysis 401.
  로그인한 관리자·회원으로의 확인은 미리보기에서 사용자가 한다(관리자 회원 목록이 보이는지, CBT AI 풀이가 나오는지).
- 저장소가 GitHub 에 **공개**라 코드의 관리자 이메일·`src/private/` 도 누구나 볼 수 있음(보안 경계는 서버·RLS 로 둬야 함).

## 1차 ②③ 한 것 (2026-12-18)
- 데모: `public/simulator/build124/` (build124 의 Build 4개·problems/01 4장 해시 같음, 13.9MB) + 틀 `index.html`(화면 가득, 알림창 대신 글, 준비·오류를 부모에 postMessage).
  `next.config.ts` headers: `*.wasm.br`·`*.js.br`·`*.data.br` 에 `Content-Encoding: br` + 원래 형식 + 1년 캐시. 로컬 `next start` 에서 헤더 맞음·길이 = 파일 크기(다시 압축 안 됨).
  `/simulator`: 데모 띠(build124·날짜), 단계 ①~⑦, PC 권장·13MB·휴대폰 안내, [시뮬레이터 열기]를 눌러야 받기 시작(전송량 아낌), 전체 화면, [의견 보내기](로그인, `/api/sim-feedback` → `sim_feedback`, 회원당 10분 5번), 원작 표기.
  **`/simulator?diag=1`** = 같은 출처 HEAD 로 세 파일 헤더를 화면에 보임(미리보기·운영에서 "br, br" 확인용).
- 디자인 B: `globals.css` 에서 Tailwind 기본 색 이름을 B 안 색으로 바꿔 끼움(gray→따뜻한 갈색 회색, blue→구리·녹 갈색, purple(AI)→청회색, white→카드색), 둥근 모서리 작게, 그림자 → 1px 테두리. 글꼴 Pretendard(jsDelivr). 다크 모드 변수 없앰.
  명암비: 기존 기본값보다 같거나 높게(gray-500/카드 5.4 ← 4.8, 흰 글/blue-600 5.9 ← 5.2).
- 머리 띠: 진한 갈색 + 3상 전선색 띠, 이모지 없앰, 넓은 화면(xl)만 한 줄 메뉴(1440 에서 글자 끊김 고침), 좁으면 [메뉴]. 메뉴에 "시뮬레이터" 더함.
- 첫 화면: 01 필기 CBT 표(종목별 문제 수·연도는 DB 에서 6시간마다, 0문제 종목 = 준비 중) · 02 실기 카드 3 · 03 공부 도구 · 04 2026 일정(`src/lib/exam-schedule.ts`, exam-info 와 같은 값 — 2차에 exam-info 도 이 자료로).
  제목·설명(메타)에서 "합격의 지름길"·문제 없는 종목 문구 뺌.
- CBT: `/cbt` 0문제 종목 "준비 중"(버튼 없음), 이모지 → 글(정답·오답 표시는 ○·×, 북마크는 글 단추). 동작·데이터 그대로. (B 시안의 OMR 답안 칸 배치는 2차 후보.)
- 확인: `tsc` 0, `next build` 통과, 새 파일 eslint 0, 로컬 화면 사진(1440·진짜 390 = iframe; headless Edge 는 492px 밑으로 못 줄여 390 직접 찍기는 잘림 착시였음).
  Unity 실제 로딩은 headless 에서 못 봄 → 미리보기에서 사용자가 확인.
- 알아 둔 것: layout 의 canonical 이 모든 쪽에서 첫 화면을 가리킴(SEO, 손대지 않음, 2차 후보). 저장소 루트 밖 `C:\Users\leewj\package-lock.json` 때문에 next build 가 작업 폴더 경고(무해).

## 표·뷰를 쓰는 곳 (2026-12-18 코드 조사, SQL ② 근거)
| 대상 | 앱에서 | ② 뒤 |
|---|---|---|
| questions | 읽기: CBT·첫 화면·AI 분석(anon) / 고치기: 관리자 화면 | 누구나 읽기, 쓰기 관리자 |
| ai_explanations (RLS 꺼짐) | 읽기: CBT 저장 풀이·관리자 / 쓰기: 관리자 화면 편집·삭제, AI 분석 API 저장(새 코드 = service role) | 누구나 읽기, 쓰기 관리자 |
| ai_exams | 관리자 화면·과년도 AI 세트·AI 세트 풀기(모두 관리자 전용) | 관리자만 |
| ai_exams_v2, login_history (RLS 꺼짐) | 쓰지 않음 | 정책 없음(service role 만) |
| question_reports | 넣기: CBT 신고(reporter_email) / 보기·처리: 관리자 | 넣기 = 자기 이메일, 나머지 관리자 |
| question_topics, topic_tags, industrial_questions | 읽기: 관리자 화면 / 넣기: scripts(service role) | 누구나 읽기, 쓰기 관리자 |
| admin_users_view | 관리자 회원 목록(새 코드 = /api/admin/users) | anon·authenticated 권한 없음 |
| questions_with_meta, top_frequent_topics | 읽기: CBT 풀기 / 관리자 화면 | 읽기만 |
| similar_questions | 쓰지 않음 (anon 은 500) | 권한 없음 (⓪-b 에 쓰는 함수가 나오면 남김) |
- ② 를 main 배포 전에 돌려도 되는 까닭: 지금 운영 코드에서 달라지는 것은 관리자 회원 목록이 비는 것, AI 분석이 새로 만든 풀이를 저장하지 못하는 것(풀이는 나옴) 두 가지뿐.

## 할 일
- [x] DB ② 실행·⑤ 확인 (2026-12-18)
- [x] 보안만 운영 배포 `acff5e3` + 로그인 없이 확인 (2026-12-18)
- [ ] 운영에서 로그인한 관리자·회원 화면 확인 (사용자)
- [ ] 2차: posts·comments 에 관리자 정책(`is_admin()`)을 같은 방식(백업 → 변경 → 확인, 되돌리기)으로 더함 (2026-12-18 사용자 결정)
- [ ] 미리보기 `/simulator?diag=1` 세 줄 "맞음" + [시뮬레이터 열기]로 실제 로딩 확인 ("br, br" 이면 멈추고 보고)
- [ ] DB: `sim_feedback` 표 만들기 (SQL ④, 승인 뒤) — 만들기 전에는 의견 보내기가 "저장하지 못했습니다"
- [ ] 로그인 화면(CBT 문제 풀기·결과·나의 학습·관리자) 새 색 확인 — 미리보기에서 사용자
- [ ] 2차: 나머지 페이지 + `media_links` 표(종류·주소·영상 id·제목·출처·설명·공개·순서, 연결 = 종목·과목·문제·주제(topic_tags)·실기 번호; 읽기 = 공개된 것 누구나, 쓰기 = 관리자) + 관리자 "자료 관리" 탭 + 자료실 + 문제 화면 관련 영상
- [ ] 공개문제 도면(빌드의 `problems/`)을 공개 데모에 넣어도 되는지 확인

## 작업 환경
- 저장소 `C:\Users\leewj\elemaster` (바탕 화면 `elemaster` 는 옛 복사본, 쓰지 않음). `.env.local` 은 git 제외(옛 복사본에서 복사).
- `npm ci` → `npx tsc --noEmit` → `npx next build`. 로컬 확인 `npx next start -p 3123`(확인 뒤 끔).
- Supabase CLI·Vercel CLI 없음. RLS 정책 원문은 PostgREST 로 못 읽어서 사용자가 SQL 편집기에서 SELECT 를 돌려 준다.
