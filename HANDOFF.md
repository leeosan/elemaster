# HANDOFF — elemaster.kr 사이트

Next.js 16.2.3 (App Router, Turbopack) · React 19 · Tailwind v4 · Supabase (`@supabase/ssr`) · Vercel(Git 연동).
코드를 쓰기 전에 `AGENTS.md` 대로 `node_modules/next/dist/docs/` 의 해당 글을 읽는다.
시뮬레이터(Unity) 쪽 기록은 `D:\Unity\ElecMasterSim\HANDOFF.md`.

## 지금 상태 (2026-12-21)
- **운영(main) = `36d6731`**(2026-12-21 15:22 상단 메뉴 "영상 강의" `/videos`, 아래 절) = `f1fb7a4`(문제 화면 "관련 영상") + `7455132`(14:15 실기 시뮬레이터 회원 전용) + `c40fb23`(13:50 관리자 "🎬 자료 관리" 탭) + 보안(`952ad2c`·`acff5e3`, 13:18 배포) + 관리자 화면 서버 경로(`14669ac`·`eb56e51`, 16:47 배포) + **1차 데모·디자인 B(`477de10`, 19:59 배포, 사용자 "배포까지해줘")** + **공개 범위 코드(`af7be57`, 21:41 배포)** + **시험 일정 2027·2D 시뮬레이터 지움(`535c1f6`, 22:45 배포)** + **관리자 시뮬레이터 의견 탭·`/simulator` 문구·상단 메뉴 문구(`75d2480`·`7c9d47a`, 2026-12-21 10:57 배포, 사용자 승인)**.
  확인은 아래 "운영 1차 데모·디자인 배포 확인". **되돌리기**: 12-21 배포만 = Vercel Instant Rollback 으로 `535c1f6` 배포, 데모·디자인만 = Vercel Instant Rollback 으로 `eb56e51` 배포, 관리자 화면까지 = 아래 "관리자 쓰기 확인 순서표" 끝.
- **DB ② 실행함** (2026-12-18 사용자가 SQL 편집기에서, Success). ⑤: a 정책 19개 · b RLS 꺼진 표 0 · c questions_with_meta·top_frequent_topics 만 SELECT · d 관리자 1명 · e anon 수정 0건.
  백업 스키마 `sec_backup_20261218` 남김(③ 되돌리기용).
- 가지 `redesign` = `a70a6d7`(main 보다 뒤, 그 뒤 일은 `sim-feedback-admin` 에서). 미리보기 = https://elemaster-git-redesign-leeosans-projects.vercel.app/ (Vercel 로그인 보호).
  **DB ④ `sim_feedback` 표 만듦**(2026-12-21 09:02, 사용자 승인 → 채팅 Claude 커넥터). RLS 켬·정책 0 = 서버 경로만 씀. 저장 경로 시험 1건(id 1) — 아래 "DB ⑥·④ 실행".
- **필기 문제 공개 범위 = 2018년까지, 2019년부터 관리자만** (2026-12-18 사용자). 코드(`af7be57`, 운영 21:41)는 화면·AI 분석이 같은 기준으로 거름(아래 절).
  **DB ⑥ 실행함**(2026-12-21 09:02, `docs/db/2026-12-18-public-years.sql` ①): anon·회원은 2019 이후 문제·풀이를 DB 에서도 못 읽음(공개 키 1505·2019 이후 0), 관리자는 그대로. 아래 "DB ⑥·④ 실행".
- **시험 일정 2027(제81·82회) + 기존 2D 실기 시뮬레이터(`/silgi`) 지움** (2026-12-18 사용자, `535c1f6` 운영 22:45 배포, 사용자 "진행"). 아래 절.
- **가지 `sim-feedback-admin` → main 빨리감기 병합·푸시로 운영 배포(2026-12-21 10:57, PR 없음, 사용자 승인)**: 관리자 "🎮 시뮬레이터 의견" 탭(읽기만) + `/simulator` 아래 문구 교체 + 상단 메뉴 문구 두 개. 아래 두 절. 배포 기록 커밋은 이 가지에만(main 에 올리면 다시 배포됨).
- **필기 자료 연동 `media_links` DB 만듦**(2026-12-21 11:56, 사용자 승인 → 채팅 Claude 커넥터): 표·읽기 정책·함수 `media_for_question`, 공개 키 확인. 아래 "필기 자료 연동" 절, SQL `docs/db/2026-12-21-media-links.sql`.
  **1차 관리자 "🎬 자료 관리" 탭 = 가지 `media-links`**(아래 "관리자 자료 관리 탭" 절): 확인·운영 DB 시험(가짜 줄 넣고 모두 지움)까지 끝, **운영 배포함**(2026-12-21 13:50, 사용자 결정 카드 "운영에 올리기" → Claude 의 main 푸시가 자동 권한 검사에 막혀 사용자가 직접 `git push origin media-links:main` = `7c9d47a..c40fb23`).
  되돌리기 = Vercel Instant Rollback 으로 `7c9d47a` 배포(자료 관리 탭만 빠짐, DB 그대로).
- **실기 시뮬레이터 회원 전용 = 가지 `sim-members-only` → 운영 배포 14:15**(사용자 "운영올려" → 사용자가 직접 `git push origin sim-members-only:main` = `c40fb23..7455132`). 되돌리기 = Vercel Instant Rollback 으로 `c40fb23` 배포.
- 2차: 나머지 페이지 디자인(이모지 약 180개: admin·mypage·exam-info·calculator 등) + 영상·자료 연동(진행 중, 위 줄) + posts·comments 관리자 정책.

## 운영 보안 배포 확인 (2026-12-18, 로그인 없이)
- `/api/admin/delete-user`: 없는 id(0 UUID)·틀린 형식·빈 요청 모두 **403 "권한 없음"** (지울 수 있는 id 는 보내지 않음)
- `/api/admin/users` 403 · `/api/ai-analysis` 401 · `/`·`/cbt`·`/cbt/past`·`/exam-info`·`/community`·`/login` 200 · `/simulator` 404(운영에 아직 없음)
- anon 키 읽기: admin_users_view·similar_questions·login_history·ai_exams_v2·admins **막힘(401)**, ai_exams 0행·question_reports 0행(관리자만),
  questions 2341·ai_explanations 1913·questions_with_meta 2341·top_frequent_topics 175·question_topics 5322·topic_tags 175 읽힘(예전과 같음), is_admin() = false
- 로그인한 관리자 화면(회원 목록·문제 수정·신고 처리)·회원 CBT(AI 풀이·신고)는 사용자 확인 필요

## 운영 관리자 화면 배포 확인 (2026-12-18 16:47, 로그인 없이)
- 푸시 전(로컬, 실제 `checkAdmin` 코드에 로그인 결과만 바꿔 끼움): 로그인 안 함 401 · 일반 회원(is_admin=false·is_admin 오류)·관리자 이메일인데 is_admin=false 403 ·
  관리자 200(op)·400(빈 그림). 작업 목록 밖(`__proto__`·`constructor`·`toString`·대소문자·공백·빈 값·숫자·배열)·JSON 아님 → 400.
- 운영: `/api/admin/op`(me·posts.delete·모르는 작업·JSON 아님 모두) 401 · `/api/admin/upload` 401 · GET op 405 · users·delete-user 403 · ai-analysis 401,
  `/`·`/admin`·`/cbt`·`/cbt/past`·`/cbt/popular`·`/exam-info`·`/community`·`/mypage`·`/login`·`/signup`·`/silgi` 200, `/simulator` 404(아직 없음),
  `/admin` 의 JS 에 새 오류 글이 들어 있음(새 코드 배포됨).

## 운영 1차 데모·디자인 배포 확인 (2026-12-18 19:59, 로그인 없이)
- 사용자 "배포까지해줘" → 배포 전 `redesign`(`ce2c9eb`)에서 `tsc` 0·`next build` 통과, 로컬 `next start` 페이지 15개 200·sim-feedback·admin/op 401·데모 세 파일 `Content-Encoding: br` 한 번·길이 = 파일 크기.
  미리보기는 Vercel 로그인 보호 + Chrome 미연결이라 Claude 가 열지 못함 → "br, br" 확인은 운영 배포 직후 같은 방법으로 함(나오면 멈추고 보고하기로).
- `main` 빨리감기 `eb56e51 → ce2c9eb` 푸시 19:58, 운영 `/simulator` 200 = 19:59.
- 운영 헤더: `webgl.wasm.br`·`webgl.data.br`·`webgl.framework.js.br` 모두 `Content-Encoding: br`(**"br, br" 아님**)·형식 맞음·1년 캐시, 받은 바이트 = 저장소 파일(cmp 같음).
  `webgl.loader.js` 는 Vercel 이 스스로 br 압축(정상, 브라우저가 풂).
- 운영 `/simulator?diag=1`(헤드리스 Edge 화면 글): **"맞음" 세 줄**(wasm·framework·data).
- 헤드리스 Edge(swiftshader)로 `/simulator/build124/index.html` → `ELEMASTER_SIM_READY`(Unity 인스턴스 만들어짐, 콘솔 오류 0). 실제 그래픽·조작은 사용자가 PC 브라우저에서 확인.
- 운영 페이지 `/`·`/cbt`·`/cbt/past`·`/cbt/popular`·`/cbt/start`·`/exam-info`·`/community`·`/login`·`/signup`·`/silgi`·`/mypage`·`/admin`·`/simulator`·`/sitemap.xml` 200,
  `/api/admin/op`·`/api/admin/upload`·`/api/sim-feedback`·`/api/ai-analysis` 401, `/api/admin/users` 403.

## 필기 문제 공개 범위 2018년까지 (2026-12-18, 가지 `public-years`)
- 사용자: "문제는 2018년까지만 공개, 2019 이후는 비공개 관리자만". 경계 = 2018 포함 공개, 2019 부터 관리자.
- 조사: questions 2341(전기기능장만) = 2006~2018 **1505** + 2019~2025 **836**(그림 1장). 모두 anon 키로 읽힘(저장소 공개라 anon 키도 공개).
  이미 거르던 곳: 과년도 목록 화면(`lte 2018`, 화면만)·인기 문제 공개 함수(2019 이후 0)·AI 추천 세트(960 = 모두 2019 이후, 관리자 전용).
  안 거르던 곳: 문제 풀기 `/cbt/start?year=2020&round=67`·랜덤 모의고사·`questions_with_meta` 뷰·`ai_explanations`(2019 이후 문제 풀이 480)·AI 분석 API·첫 화면·CBT 문제 수.
  회원 자료: 오답 59·메모 60 이 2019 이후 문제(북마크·신고 0).
- 코드: `src/lib/public-questions.ts`(`PUBLIC_MAX_YEAR = 2018`) · 첫 화면·CBT 문제 수 = 공개 문제만(1,505·2006~2018), 검색 설명 "2006~2018" ·
  문제 풀기 = 회원은 `is_admin()` false 면 2019 이후 회차 "2019년 이후 문제는 공개하지 않습니다."·랜덤에 `year<=2018`, 관리자는 그대로 ·
  AI 분석 = 문제·저장 풀이를 세션(로그인한 사람 권한, ⑥ 뒤 RLS)으로 읽고 공개 연도 아니면 관리자만(문제를 먼저 읽고 저장 풀이) ·
  마이페이지 = 문제를 못 받은(비공개) 오답·북마크는 빼고 "비공개로 바뀐 문제의 오답 n개는 보이지 않습니다".
- 확인(로컬 next start + 헤드리스 Edge, 로그인 흉내·쓰기 막음, 오답·북마크는 만든 자료): 회원 = CBT 1,505문제·2020년 67회 안내 글(요청 없음)·2018년 64회 1/60(`year=lte.2018`)·랜덤 1/60(`year=lte.2018`)·
  마이페이지 오답·북마크 "1개는 보이지 않습니다"·오류 없음 / 관리자 = 2020년 67회 1/59·랜덤 거름 없음.
  AI 분석(실제 코드, 로그인·관리자 확인만 바꿔 끼움, Anthropic 가짜): 회원 2018 저장 풀이 200·2020 404(관리자 확인 1번)·오답 분석 [2017, 2020] → 프롬프트 1문제 / 관리자 2020 200·프롬프트 2문제.
  `tsc` 0·`next build` 통과·바꾼 파일 새 lint 없음.
- 운영 배포 `af7be57`(main 빨리감기, 21:40 푸시·21:41 반영, 사용자 허락): 첫 화면 1,505문제·2006~2018, 페이지 11개 200, ai-analysis·admin/op·sim-feedback 401,
  데모 wasm `Content-Encoding: br`, `/cbt/start`·`/mypage` JS 에 새 안내 글 있음. **DB ⑥ 전이라 anon 키로는 아직 836문제가 읽힘** → 2026-12-21 DB ⑥ 으로 막음(다음 절).

## DB ⑥·④ 실행 (2026-12-21 09:02, 사용자 승인 → 채팅 Claude 가 Supabase 커넥터로)
- ⓪ 결과: `questions_with_meta` = `questions` 만 읽음(옵션 없음) → `security_invoker = true` 로 정책을 따르게(다시 만들지 않음).
  `top_frequent_topics` = 주제 통계만(문제 글 없음)·관리자 서버 경로만 씀 → **그대로**(사용자 결정). 인기 문제 두 함수 = invoker(공개 함수는 이미 2006~2018) → 바꿀 것 없음.
- ⑥: 안전 확인(PG 15 이상·anon 의 `is_admin()` 실행 권한·두 읽기 정책이 `true`) → `questions_read` = `year <= 2018 or is_admin()`,
  `ai_explanations_read` = `is_admin() or 문제가 2018년까지`, 뷰 `security_invoker = true`. 되돌리기 = 파일 ②.
- 확인: 사용자 SQL ③(anon) 1505·0·0·1404. Claude 공개 키(실제 PostgREST): questions 1505·2019 이후 0, 뷰 1505·0, ai_explanations 1404·0,
  2018년 64회 60문제(동일 출제 표시 9)·2020년 67회 0, 인기 문제 공개 함수 7과목 200(2019 이후 회차 언급 0), 운영 첫 화면 1,505·2006~2018, 페이지 7개 200.
  **1404**(예상 1433): 서버 키로 1913 = 2018까지 1404 + 2019 이후 480 + `question_id` 빈 풀이 29 → 빈 풀이는 어느 화면에서도 안 쓰여 영향 없음(정리는 결정 대기).
- 바뀐 표시: "N회 동일 출제" 는 관리자가 아니면 2018년까지만 셈 → 공개 문제 표시 284개 중 112개(71개 사라짐·41개 숫자 줄어듦). 관리자는 그대로.
- ④: `sim_feedback` 표 — RLS 켬·정책 0, anon 읽기·쓰기 42501, 서버 키 빈 표. 저장 시험 = `/api/sim-feedback` 실제 코드에 로그인만 바꿔 끼워(관리자 = 사용자 본인 id) 한 번:
  200·1건(id 1, build124, screen `test`, "[테스트] Claude 저장 확인 — 지워도 됨 (2026-12-21)"), 잘못된 입력 400. 운영 `/api/sim-feedback` 로그인 없이 401.
  브라우저가 연결돼 있지 않아 운영 [의견 보내기] 단추는 Claude 가 누르지 않음 → 사용자가 운영에서 눌러 저장됨(id 2 "TEST", 2026-12-21 09:21).
- 정리(2026-12-21 09:23, 사용자 → 채팅 Claude 커넥터): Claude 시험 의견 id 1 과 `question_id` 빈 풀이 29개를 지움 → `ai_explanations` 1884·빈 칸 0, `sim_feedback` 1건(id 2).

## 관리자 시뮬레이터 의견 탭 + /simulator 문구 (2026-12-21, 가지 `sim-feedback-admin` = `redesign` + `75d2480`)
- 사용자 지시: 관리자 화면에 `sim_feedback` 목록(서버 키, 최신순, 보낸 사람 이메일, 삭제 단추 없음, 공개 키로 읽게 바꾸지 않음) + `/simulator` 아래 원작 표기 줄 → "공개문제 1번 완료 후 2~10번 추가 예정입니다.".
- 서버: `/api/admin/op` 에 `feedback.list`(읽기만) — 최신 500건·전체 건수, 이메일은 회원 관리와 같은 `admin_users_view`(100명씩), `user_id` 없으면 "(탈퇴한 회원)". 표 정책·키 그대로.
- 화면: 탭 줄 끝 "🎮 시뮬레이터 의견"(기존 탭과 같은 단추) · 표 = 받은 때·보낸 사람·내용(줄바꿈 그대로)·빌드/화면 크기·시뮬레이터 열었는지·브라우저("Edge 158 · Windows", 전체는 마우스 올림) · 불러오는 중·오류 칸(다시 시도)·새로 고침.
- `/simulator`: 원작 표기 줄을 새 문구로. 원작 표기는 첫 화면 카드·기능사 실기 페이지·앱 Credits 에 남음.
- 확인: `tsc` 0·`next build` 통과·바꾼 파일 새 lint 0(관리자 화면 예전 42건 그대로). 로컬 `next start` + 헤드리스 Edge(관리자 확인만 바꿔 끼우고 실제 op 코드로 운영 DB 읽기, 이메일 가림):
  의견 1건(id 2 "TEST", 이메일 붙음, build124 / 1912×1068@1, 안 열었음, Edge 158 · Windows), 삭제 단추 0, 콘솔 오류 0 / 서버 실패면 오류 글 + [다시 시도] / `/simulator` 새 문구 있음·옛 문구 없음.
  Vercel 미리보기 빌드 성공(GitHub 상태). gh 가 없어 PR 은 사용자가 만들기 주소에서 만듦 → 사용자 결정(2026-12-21): PR 은 만들지 않고 main 빨리감기 병합으로 배포.

## 상단 메뉴 문구 (2026-12-21, 같은 가지 `sim-feedback-admin`)
- 사용자 지시: "필기 CBT" → "기능장 필기 CBT", "시뮬레이터" → "실기 시뮬레이터". `src/app/components/Header.tsx` 의 `NAV` 글 두 개만(링크·순서·모양 그대로, PC 메뉴와 모바일 메뉴가 같은 목록).
- 확인: `tsc` 0 · `next build` 통과 · Header 새 lint 0(예전 2건 = `any`·useEffect 의존성 그대로). 로컬 `next start` + 헤드리스 Edge:
  PC 1280·1366·1440·1920(메뉴 막대 1152px) 비로그인 = 로고·메뉴·오른쪽 칸 사이 틈 80px, 관리자 흉내(관리자 링크 + 12자 이름님 + 로그아웃) = 27px, 넘침 0·모든 메뉴 한 줄. 1279px 이하는 [메뉴] 단추.
  모바일 375 메뉴 폄 = 두 칸 164px 에 "기능장 필기 CBT" 101px·"실기 시뮬레이터" 95px, 9개 모두 한 줄, 가로 넘침 0, 콘솔 오류 0.
- **운영 배포**(2026-12-21 10:57, 사용자 "승인. … 빨리감기로 합쳐 푸시해서 운영에 배포해"): `git push origin 7c9d47a:main` = `535c1f6..7c9d47a`(위 관리자 탭·`/simulator` 문구 같이 올라감).
  운영 확인(로그인 없이): 첫 화면 머리 막대 링크 = "기능장 필기 CBT"·"실기 시뮬레이터"(옛 글 없음, 배포 푸시 뒤 약 1분), `/simulator` 새 문구 있음·옛 원작 표기 줄 없음, `/admin`·`/cbt/past` 200, `/api/admin/op` 로그인 없이 401, 운영 `/admin` JS 묶음에 "시뮬레이터 의견" 탭·`feedback.list` 있음, `sim_feedback` 1건 = id 2 "TEST"(build124, 1912x1068@1, 09:21, 보낸 사람 있음; 서버 키로 읽기만).
  **로그인한 관리자 화면에서 탭에 그 1건이 보이는지는 브라우저가 연결돼 있지 않아 Claude 가 보지 못함 → 사용자 확인**(같은 코드로 운영 DB 를 읽은 로컬 확인에서는 보였음).

## 필기 자료 연동 `media_links` (2026-12-21)
- 사용자: "기능장 필기에 유튜브·인스타그램 자료 연동 (HANDOFF 2차 목록의 media_links). 먼저 코드는 쓰지 말고 설계안만" → 설계안(자리·DB·관리자 입력·속도·시간) →
  **결정 세 가지(추천 그대로)**: ① 2019년 이후 문제에 붙인 자료는 관리자만(문제와 같은 기준) ② 배포 두 번 = DB + 관리자 "자료 관리" 탭 → 문제 화면 "관련 영상" + 자료실 ③ 실기 공개문제 번호 연결은 이번에 뺌.
- 자리: 문제 화면 "관련 영상"(해설 아래. 바로 채점 모드에서 답 고른 뒤·제출 뒤 다시 보기에서만, 시험 모드 제출 전에는 숨김 = 답 힌트 막기), 문제 → 주제 → 단원 → 과목 순 3개 + [더 보기] 12개.
  자료실 `/cbt/media`(과목 → 단원 거르기, 서버에서 그림). 과목·단원 쪽은 따로 안 만들고 자료실 거르기로. 문제 화면에서 "이 단원 자료 더 보기".
- **DB(실행함 2026-12-21 11:56)**: 표 `media_links`(칸 20, 줄마다 연결 대상 하나 `target` = exam·subject·chapter·topic·question, 같은 곳 같은 영상 두 번 못 넣음) +
  읽기 정책 `media_links_read`(공개된 것 누구나, 2019 이후 문제 것은 관리자만, 관리자는 전부) + 쓰기 정책 없음(관리자 화면 서버 경로만) + 함수 `media_for_question(qid)`(security invoker).
  ⓪·①·②(되돌리기)·③ 과 결과 = `docs/db/2026-12-21-media-links.sql`. ③-3 은 시험 4줄을 넣고 anon 으로 센 뒤 일부러 오류로 되돌림 = 비공개 안 보임·2019 이후 문제 자료 안 보임·함수도 같은 기준.
  공개 키(실제 경로): 읽기 0건 · 넣기·고치기·지우기 401 · 함수(2018 문제 6·2019 문제 1982) 빈 결과.
- 조사: 기능장 문제 2341(2019 이후 836)·과목 7·`topic_tags` 175(과목마다 단원 7~13·주제 25)·`question_topics` 5322 = **모든 문제가 주제 1~3개**(중앙 2) → 주제에 영상 하나 = 문제 약 30개.
  CSP 없음(헤더 손댈 것 없음). **인스타 공식 oEmbed 는 2025-11-03 부터 썸네일·작성자를 안 주고 앱 심사·토큰이 필요** → 인스타 썸네일은 관리자가 올림(선택), 없으면 글 카드.
  유튜브 썸네일은 id 로 만듦(`i.ytimg.com/vi/{id}/mqdefault.jpg` 19KB, hq 29KB·sd 103KB·WebP 20KB), 제목·채널은 유튜브 oEmbed(키 없음, 퍼가기 막힌 영상은 401).
- 속도(운영 실측, 헤드리스 Edge·캐시 끔, 모바일 = 375·느린 4G 1.6Mbps/150ms·CPU 4배):
  문제 화면 지금 PC 약 700KB·LCP 1.1~1.3초 / 모바일 569KB·LCP 3.7~4.3초 → **처음 열기 +0KB·LCP 그대로**(자료는 답 고른 뒤 받음, LCP 는 첫 입력에서 멈춤), 답 고른 뒤 요청 1(1~2KB) + 썸네일 3장 약 57KB.
  자료실 흉내(`/cbt/past` 틀 + 썸네일 12장, 응답 가로채 끼움): PC 949KB(+267KB)·LCP 1.3초 / 모바일 822KB(+268KB)·LCP 1.6~2.1초(썸네일이 HTML 에 있어 먼저 그려짐). 지연 로딩이어도 12장은 다 받음.
  ⚠️ 누른 뒤만: 유튜브 플레이어 1.16MB(JS 994KB), 재생 화면까지 PC 약 2초·모바일 7.6~8.6초 / 인스타 embed.js 21KB + 게시물 틀(못 잼, 수백KB~1MB 추정) + 인스타 쿠키. iframe 을 미리 여러 개 띄우지 않음.
- 덤으로 발견(손대지 않음, 따로 승인 후보): `/electrician/silgi` 가 유튜브 iframe 을 바로 띄움(방문마다 약 1.16MB) ·
  문제 화면·`/cbt/past` 등 모든 화면이 첫 화면 그림 2장(`sim_test.webp` 102KB·`sim_conduit.webp` 27KB)을 받음(로고 링크 `/` 미리 받기로 보임, 원인 확인 필요).

## 관리자 "🎬 자료 관리" 탭 (2026-12-21, 가지 `media-links` = `sim-feedback-admin` `f7121b6` + 이 일)
- 사용자 승인: 지시문(1차 관리자 탭) + 추가 "여러 줄 한 번에 넣기"(주소 ⇥ 대상 ⇥ 설명, 줄마다 검사 표 먼저, 모두 비공개, 50줄까지, 틀린 줄은 이유와 함께 건너뜀).
  작업 중 Claude Code 창이 닫혀 다른 세션이 이어받음(그 창이 해석 모듈·서버 작업·올리기 경로까지 만들어 둠).
- 파일: `src/lib/media-url.ts`(주소 해석, 화면·서버 같이 씀) · `src/app/api/admin/op/media.ts`(media.targets·list·findQuestion·preview·save·setPublic·move·delete·bulkCheck·bulkSave)
  · `op/shared.ts`(route.ts 의 공용 도우미를 옮김, 내용 그대로) · `upload/route.ts` purpose=media(인스타 썸네일 480px WebP·500KB·`exam-images/media/thumb_…`) · 화면 `src/app/admin/MediaTab.tsx` + `page.tsx` 탭 한 줄.
- 규칙: 서버가 주소를 다시 해석(브라우저가 보낸 id 안 믿음)하고 연결 대상(과목·단원·주제 175·문제)을 DB 에서 다시 확인. 같은 곳 같은 영상(watch·shorts 다른 주소여도 같은 id)은 거절.
  인스타 썸네일 주소는 이 화면이 올린 저장소 주소만. 유튜브 제목·채널 = oEmbed(5초), 401/403 = 퍼가기 막힘 경고, 400/404 = 없는 영상(여러 줄에서는 그 줄 건너뜀). 관리자 화면에도 플레이어 없음(썸네일 + 새 창).
- 확인: `tsc` 0 · `next build` 통과 · 새 lint 0(page.tsx 예전 42건 그대로) · 주소 해석 31가지 + 시작 초·대상 칸·줄 나누기 9가지 통과 · Vercel 미리보기 빌드 성공(`16b0387`).
  서버 작업(실제 코드, 관리자 확인만 빼고 서버 키): 주제 175·과목 7 · 문제 찾기(2018 64회 1번 = id 6, 2020 67회 1번 = id 2100 "관리자만") · 미리보기(1Qi6cNonqzk 제목·채널, 없는 영상 = missing) · 여러 줄 검사 9줄(맞음 4·겹침·없는 주제·없는 과목·다른 사이트·없는 영상) · 51줄 거절.
  화면(로컬 next start + 헤드리스 Edge, CDP 로 /api/admin/op 를 실제 media.* 코드에 연결): 빈 목록 + 유튜브 미리보기 · 여러 줄 검사 표 · 시험 줄 목록, 콘솔 오류 0(가짜 영상 id 썸네일 404 만).
- **운영 DB 쓰기 시험**(2026-12-21 13:38~13:40, 사용자 결정 카드 "시험해 보기" — 가짜 1~2줄 넣고 바로 지움): 실제 media.* 코드로
  한 개 넣기(주제 #7 = 문제 6 의 주제) + 여러 줄 넣기(맞는 줄 1 = 비공개·순서 10, 틀린 줄 1 건너뜀) · 겹침·없는 주제·채널 주소·남의 썸네일 주소 거절 · 고치기(순서 그대로) · ↑(순서 0·10 다시 매김) ·
  공개 켬 → 공개 키로 그 1줄만 보임 + `media_for_question(6)` 이 **주제 연결 길**로 그 줄을 돌려줌 → 공개 끔 → 공개 키 0건 → 모두 지움, 표 0줄.
  첫 번째 돌림은 두 번째 줄을 같은 영상의 shorts 주소로 넣어 "이미 같은 곳" 으로 거절됨(올바른 동작, 시험 설계 실수) → 그 줄(id 5) 지우고 다른 영상 id 로 다시. 남은 것 = 건너뛴 id 5~7 뿐.
- **운영 배포**(2026-12-21 13:50, 위): Vercel 운영 배포 성공(GitHub 상태 `c40fb23`) · 운영 `/`·`/admin`·`/cbt/past`·`/simulator` 200 · `/api/admin/op`(media.list)·`/api/admin/upload`(purpose=media) 로그인 없이 401 ·
  운영 `/admin` JS 묶음에 "자료 관리" 탭·`media.bulkSave` 있음 · `media_links` 공개 키 0줄·서버 키 0줄. **로그인한 관리자 화면에서 탭을 열어 보는 것은 브라우저 로그인이 없어 사용자 확인**.
- 다음: 주제별 후보 영상 표. 2차(문제 화면 "관련 영상"·자료실)는 따로. 그 뒤 "AI 추천 문제(최신 기출) 개념만 남기고 새로 쓰기" 검토(사용자 2026-12-21: 동영상 링크 작업 끝난 뒤).

## 상단 메뉴 "영상 강의" /videos (2026-12-21, 가지 `media-videos` = main `f1fb7a4` + 기록 2 + `d003884`)
- 사용자 승인 지시문: 메뉴 "영상 강의" 를 실기 시뮬레이터 옆에(관리자 로그인 1280px 한 줄) · 과목 → 단원 → 주제 목록(개수) + 고른 주제 영상, 과목·단원 단위 영상도 함께 · 썸네일 → 누르면 재생(문제 화면 부품) · 공개 자료만 · 회원 전용은 제안만.
- `src/app/videos/page.tsx`(서버, 공개 키로 topic_tags·media_links 읽음 = 읽기 정책 그대로, `target = question` 자료는 문제 화면에만 → 여기서 뺌, `revalidate = 300` = 관리자가 공개를 켜면 늦어도 5분 뒤) ·
  `VideosBrowser.tsx`(넓은 화면 왼쪽 목록 = 영상 있는 과목·단원·주제만, 좁은 화면 = 위쪽 고르기 칸, 오른쪽 = 고른 주제 + 같은 단원 전체·과목 전체·기능장 전체). 브라우저 DB 요청 0, 썸네일은 고른 주제 것만.
  `RelatedMedia.tsx` 의 카드 묶음을 `MediaGrid` 로 같이 씀. `Media` 형·`MEDIA_COLS` 는 서버 컴포넌트도 쓰므로 `src/lib/media-url.ts` 로 옮김("use client" 파일의 상수는 서버에서 값이 아님).
- 머리 메뉴: 메뉴 사이 20→16px + 이름(…님) 72px 넘으면 …(`truncate`, 마우스 올리면 전체). 재어 보니 메뉴 칸이 `max-w-6xl` 이라 1280~1920px 모두 같은 폭, 관리자 로그인 + "jaetech01님" 에서 처음엔 여유 0(메뉴 링크가 눌림) → 고친 뒤 메뉴 칸 809px·글자 넘친 링크 0·여유 19px, 비로그인 62px.
- 확인: `tsc` 0 · `next build`(`/videos` 정적 + 5분) · 새 lint 0(Header 예전 2건 그대로) · 로컬 next start + 헤드리스 Edge(관리자는 흉내, DB 는 공개 키 읽기만): PC 1280·모바일 375 썸네일·재생 캡처, 주제 바꾸기, 콘솔 오류 0 ·
  문제 화면 관련 영상 다시 확인(카드 4·재생·다시 열면 함수 0) · sitemap 에 /videos. 확인 뒤 서버·브라우저 닫음.
- 회원 전용: 제안만(필기 쪽 무료 방향 → 공개 유지 권함).
- **운영 배포**(2026-12-21 15:22, 사용자가 직접 `git push origin media-videos:main` = `36d6731`, "완료"): 운영 `/videos` 200(썸네일·목록 있음, Vercel 캐시 HIT) · 첫 화면 메뉴에 "영상 강의" · sitemap 에 /videos · `/`·`/cbt/start`·`/simulator` 200 · 시뮬레이터 빌드 파일 여전히 401.
  되돌리기 = Vercel Instant Rollback 으로 `f1fb7a4` 배포.

## 2019년 이후 기출 → 새로 쓴 문제 (2026-12-21, 진행 중)
- 사용자 승인: 원본(`questions` 2019~2025, 836문제)은 손대지 않음(관리자 전용 그대로) · 원본마다 묻는 개념만 뽑아 문장·상황·수치·보기·오답을 새로 쓴 문제 1개 + 새 풀이 · 원본과 겹침 자동 비교 · 비공개 저장 · 관리자에서 검토·공개 · 한 회차씩.
- 저장: 비어 있고 안 쓰던 표 **`ai_exams_v2`** 를 씀(정책 없음 = 공개 키로 401, 서버 키만. 새 표를 만들려면 SQL 편집기가 필요해서). `generated_by = 'claude-rewrite'` · `set_number` = 연도×100+회차(202578) · `question_order` = 원본 문제 번호 · `verified` = 공개(false = 비공개) · `similarity_score` = 원본과 겹침(0~1).
  모두 지우기(되돌리기) = `delete from public.ai_exams_v2 where generated_by = 'claude-rewrite';`
- 도구: `scripts/rewrite_round.mjs`(dump·check·save·status, AI 호출 없음). 문제는 Claude Code 가 이 대화에서 직접 씀(API 비용 없음). **저장소가 공개라 문제 글은 git 에 넣지 않음**(원본은 DB 에만, 새 문제도 DB 에만).
  검사 = 문장 겹침(숫자를 # 로 바꾼 뒤 세 글자 묶음) 0.5 넘으면·16글자 이상 이어 같으면·같은 보기 2개 이상이면 다시 씀, 다른 기출 2341·다른 새 문제와도 견줌, 계산 문제는 검산식으로 정답 확인·오답이 정답과 같은지 확인.
- 이어서 하기: `node scripts/rewrite_round.mjs status` 로 된 회차를 보고, 없는 회차부터 dump → 글파일 쓰기 → save.
- 회차 기록(최신 회차부터):
  - 2025년 78회: 60/60문제 · 원본 겹침 평균 0.17·최대 0.43 · 검산식 31 · 정답 자리 12/22/15/11 · 비공개 저장(16:29)
  - 2025년 77회: 60/60문제 · 원본 겹침 평균 0.17·최대 0.47 · 검산식 27 · 정답 자리 15/9/14/22 · 비공개 저장(16:32)
  - 2024년 76회: 60/60문제 · 원본 겹침 평균 0.14·최대 0.41 · 검산식 29 · 정답 자리 17/13/16/14 · 비공개 저장(16:36)
  - 2024년 75회: 60/60문제 · 원본 겹침 평균 0.16·최대 0.45 · 검산식 24 · 정답 자리 11/17/21/11 · 비공개 저장(16:39)
  - 2023년 74회: 60/60문제 · 원본 겹침 평균 0.17·최대 0.45 · 검산식 29 · 정답 자리 11/19/19/11 · 비공개 저장(16:43)
  - 2023년 73회: 60/60문제 · 원본 겹침 평균 0.14·최대 0.38 · 검산식 31 · 정답 자리 12/26/18/4 · 비공개 저장(16:46)
  - 2022년 72회: 60/60문제 · 원본 겹침 평균 0.12·최대 0.49 · 검산식 26 · 정답 자리 13/16/25/6 · 비공개 저장(16:50)
  - 2022년 71회: 60/60문제 · 원본 겹침 평균 0.16·최대 0.5 · 검산식 34 · 정답 자리 8/20/21/11 · 비공개 저장(16:53)
  - 2021년 70회: 60/60문제 · 원본 겹침 평균 0.13·최대 0.38 · 검산식 34 · 정답 자리 8/20/23/9 · 비공개 저장(16:56)
  - 2021년 69회: 60/60문제 · 원본 겹침 평균 0.13·최대 0.41 · 검산식 34 · 정답 자리 8/21/26/5 · 비공개 저장(16:59)
  - 2020년 68회: 59/59문제 · 원본 겹침 평균 0.13·최대 0.43 · 검산식 22 · 정답 자리 8/27/15/9 · 비공개 저장(17:06)
  - 2020년 67회: 59/59문제 · 원본 겹침 평균 0.14·최대 0.48 · 검산식 33 · 정답 자리 6/26/20/7 · 비공개 저장(17:06)
  - 2019년 66회: 58/58문제 · 원본 겹침 평균 0.13·최대 0.5 · 검산식 26 · 정답 자리 15/17/16/10 · 비공개 저장(17:10)
  - 2019년 65회: 60/60문제 · 원본 겹침 평균 0.13·최대 0.38 · 검산식 32 · 정답 자리 11/19/19/11 · 비공개 저장(17:14)

## 자료 관리: 새 영상 찾기·끊긴 영상 점검 (2026-12-21, 가지 `media-finder` = `media-videos` + 이 일)
- 사용자 승인(운영 배포까지): YouTube Data API 로 주제별 최근 후보 → 퍼가기 되는 것만 `media_links` 에 비공개로 + "새로 n개" · 지워졌거나 퍼가기 막힌 영상 숨김 · AI 호출 없음 · 키는 서버 환경변수.
- 파일: `src/app/api/admin/op/media-find.ts`(media.findNew·media.checkLinks) · `src/app/admin/MediaFind.tsx`(두 칸) · `MediaTab.tsx` 단추 두 개·"이번에 찾은 것만 보기" · `media.ts` 도우미 내보내기. DB 모양은 그대로.
- **찾기**: 주제 하나씩 부름(화면이 차례로, 멈추기·이어서). 주제 하나 = search.list 1번(**기본 하루 100번**, 태평양 자정 = 한국 오후 4~5시에 다시 채워짐) + videos.list 1번(따로 하루 10,000). 주제 175개라 "영상 없는 주제"(지금 49) 또는 과목(25씩)으로 고름.
  거르기 = 퍼가기·공개·한국 차단·나이 제한·생방송·3분 이하(쇼츠)·제목/설명에 주제 말 없음. 주제마다 많아야 3개. 목록에 이미 있는 영상(비공개도)은 다시 안 넣음 → **버릴 영상은 지우지 말고 비공개로**.
- **점검**: 키 있으면 videos.list(50개씩), 없으면 유튜브 oEmbed. 끊긴 것은 두 번 확인 → 공개 끔 + 설명 앞 `[끊김 날짜: 까닭]`, 살아나면 표시만 지움(공개는 사람이). 절반 넘게 끊겼다고 나오면 아무것도 안 바꾸고 멈춤.
- 확인: `tsc` 0·새 lint 0·`next build` 통과. 실제 서버 코드로 가짜 유튜브 응답 시험(거르기·키 없음·키 틀림·할당량·모두 끊김) · 실제 영상 183개 oEmbed 점검 2.8초 = 끊긴 것 0 ·
  운영 DB 에 시험 한 줄 넣기 → 숨김 → 살아남 → 지움(앞뒤 219줄 같음). 화면 = 로컬 next start + 헤드리스 Edge(두 칸, 콘솔 오류 0). **진짜 키로 검색한 적은 없음**(키가 아직 없음).
- **키 넣기(사용자)**: ① console.cloud.google.com 에서 프로젝트 고르기(없으면 만들기) ② "API 및 서비스 → 라이브러리" 에서 **YouTube Data API v3** 사용 설정 ③ "사용자 인증 정보 → 사용자 인증 정보 만들기 → API 키" ④ 만든 키 → "API 제한사항" 을 YouTube Data API v3 하나로(애플리케이션 제한은 없음으로: Vercel 서버는 주소가 바뀜)
  ⑤ Vercel → 프로젝트 elemaster → Settings → Environment Variables → 이름 `YOUTUBE_API_KEY`, 값 = 키, Production 체크 → Save ⑥ Deployments → 맨 위 배포 ⋯ → Redeploy(환경변수는 새 배포부터). 키를 채팅·git 에 붙이지 않기.

## 필기 자료 연동 2차: 문제 화면 "관련 영상" (2026-12-21, 가지 `media-links-2` = main `7455132` + `4e163e2`)
- 사용자 승인 지시문(채팅 Claude 가 씀): 해설이 나온 뒤 해설 아래, 풀기 전에는 안 보임 · media_for_question 12개 순서 그대로 · 없으면 칸 숨김 · 썸네일·제목·채널 → 누를 때만 플레이어(youtube-nocookie, 시작 초)·인스타 embed.js · 쇼츠·릴스 세로 · 해설 열기 전 추가 요청 0.
- 파일: `src/app/cbt/RelatedMedia.tsx`(새) · `src/app/cbt/start/page.tsx` 두 곳(풀이 중 [해설 보기] 연 뒤 해설 아래, 제출 뒤 "문제별 정답 확인"에서 펼친 문제 해설 아래). `/cbt/popular` 은 이번에 안 붙임.
  같은 문제는 화면 안에서 기억(다시 열어도 함수 0번), 실패는 기억 안 함. 플레이어·embed.js 는 누른 카드만.
- 무게: `/cbt/start` 처음 받는 JS 893,377B → 900,673B(**+7.3KB, gzip +2.6KB**). 해설 열기 전 영상 관련 요청 0. 해설 연 뒤 = 함수 1번(1.4KB, + CORS 사전 요청 1) + 썸네일(mqdefault, 4개 62KB). 재생은 누른 영상만 유튜브에서 받음.
- 확인: `tsc` 0 · `next build` 통과 · 새 lint 0(page.tsx 예전 16건 그대로) · 로컬 next start + 헤드리스 Edge(회원 로그인은 흉내: 가짜 세션 + DB 요청은 공개 키로 = 운영 DB 읽기만):
  2018 64회 38번(id 55, 주제 연결 4개) PC 1280·모바일 375 썸네일·재생 캡처, 재생 = youtube-nocookie 0:03 진행, 콘솔 오류 0. 확인 뒤 서버·브라우저 닫음.
  지금 자료 50개는 모두 유튜브 가로(쇼츠·릴스·인스타 없음) → 세로 칸·인스타 임베드는 실제 자료로 못 봄.
- **운영 배포**(2026-12-21, 사용자 "확인" → 사용자가 직접 `git push origin media-links-2:main`, main = `f1fb7a4`, 미리보기는 Vercel 로그인과 겹쳐 건너뜀). 사용자가 운영에서 영상 칸 확인.
  Claude 확인(로그인 없이): `/`·`/cbt/start`·`/cbt/past`·`/simulator`·`/login` 200 · 운영 `/cbt/start` JS 에 `media_for_question` 있음 · 시뮬레이터 빌드 파일 여전히 401. 되돌리기 = Vercel Instant Rollback 으로 `7455132` 배포.

## 실기 시뮬레이터 회원 전용 (2026-12-21, 가지 `sim-members-only` = `media-links` `21f6bd1` + `ba2e735`)
- 사용자 요청: 로그인 안 한 사람은 /simulator 에서 안내 + [로그인]·[회원가입], 로그인 뒤 돌아오기. 빌드 파일 직접 받기도 막을 것. 방안(proxy·속도·Hobby 영향) 승인 "진행" 뒤 작성.
- 조사: 운영에서 로그인 없이 `/simulator/build124/` index.html·loader·framework·wasm(6,961,795B)·data(6,708,124B) 모두 200 → 페이지만 막으면 부족.
- `src/proxy.ts`(Next 16 의 미들웨어): matcher `/simulator/buildNNN`·`/simulator/buildNNN/*` 만. 로그인 쿠키 `sb-<ref>-auth-token`(나뉜 조각·base64- 포함)에서 access token 을 꺼내 `auth.getClaims(token)` = ES256 공개 키(JWKS 기억)로 서명·만료 확인, sub·role=authenticated.
  세션 갱신은 proxy 에서 하지 않음(갱신 토큰 돌리면 브라우저와 어긋남, 갱신은 /simulator 의 브라우저 클라이언트가 함). 막힘: 폴더·index.html = /simulator 로 307, 나머지 = 401 no-store.
- 화면: /simulator 는 로그인 확인 전 "로그인 확인 중…", 비회원 = 시뮬레이터 칸에 "회원만 이용할 수 있습니다" + [로그인]·[회원가입](`?next=/simulator`), 전체 화면·열기 줄·의견 칸 숨김. 소개 글에 "회원 전용".
  `/login`·`/signup`: `?next=` 를 `src/lib/next-path.ts` `safeNext`(이 사이트 안 "/" 주소만, "//"·"/\\"·제어 문자·200자 넘음 = "/")로 받아 비밀번호 로그인·가입 뒤 그리로, 카카오·구글 `redirectTo` 도 `origin+next`. 서로 넘어가는 링크도 next 유지.
  첫 화면 02 실기 카드에 "회원 전용" 표시, "로그인 없이" 글 지움. 위 메뉴 글은 그대로(관리자 메뉴 여백 27px).
- 확인: `tsc` 0 · `next build` 통과(Proxy 표시) · 새 lint 0 · 로컬 next start: 쿠키 없음·엉터리·**위조 서명 토큰**·위조 조각 쿠키 네 가지 모두 파일 9개 401 + 폴더·index.html → /simulator, /·/simulator·/login·/cbt/past 200.
  화면(헤드리스 Edge): 비회원 안내·첫 화면 표시 캡처, [로그인] 링크 `/login?next=%2Fsimulator`, `/signup?next=/simulator` 의 로그인 링크 next 유지, `/login?next=//evil.example` = next 버림. 콘솔 오류 0(로그인 화면의 `/reset-password` 미리 불러오기 404 는 예전부터).
  Vercel 미리보기 주소 생김(로그인 보호라 Claude 는 못 엶).
- 남은 확인: **로그인한 상태에서 열리는지 = 미리보기에서 사용자** · 운영 배포 뒤 로그인 없이 파일 401(Vercel 이 정적 파일을 캐시해도 proxy 를 먼저 거치는지) · 카카오·구글 로그인 뒤 /simulator 로 돌아오는지(Supabase Auth → URL Configuration 허용 목록에 없으면 첫 화면으로 감 → `https://elemaster.kr/**` 추가).
- 남는 한계: 이미 받은 사람의 파일, 무료 회원이면 누구나 받을 수 있음.
- **운영 배포**(2026-12-21 14:15, 위): 로그인 없이 운영 `/simulator/build124/` index.html → /simulator 307, loader·framework·wasm·data·favicon·problems 모두 **401**(캐시 깨는 주소 없이도 401 = Vercel 정적 파일 캐시보다 proxy 가 먼저), 엉터리 쿠키 401 ·
  `/`·`/simulator`·`/login?next=/simulator`·`/signup`·`/cbt/past`·`/admin` 200 · 첫 화면 "회원 전용" 있음. 로그인한 채 열기·카카오·구글 돌아오기는 사용자 확인.

## 시험 일정 2027 + 기존 2D 시뮬레이터 지움 (2026-12-18)
- 사용자: "시험일정을 2027년 기준으로, 코드 구조는 그대로 일정 데이터만" + "기존 2D 시뮬레이터는 삭제". 이 사이트 저장소만 해당(Unity 앱 `D:\Unity\ElecMasterSim` 에는 일정·D-day 없음, 찾아봄).
- 일정이 있던 곳(찾기): `src/lib/exam-schedule.ts`(2026, 79·80회, 첫 화면 04 가 읽음) · `src/app/exam-info/page.tsx`(**같은 날짜를 JSX 에 직접 적음**, "2026년", 제79·80회) ·
  `src/app/page.tsx`(04 표, `EXAM_YEAR`·`EXAM_SCHEDULE` 을 읽음) · `layout.tsx` 설명 글("시험 일정", 날짜 없음). **D-day·남은 날 계산은 사이트 어디에도 없음**, 사이트에 시험(테스트) 도구도 없음.
- 고침: `exam-schedule.ts` = 2027 (`EXAM_YEAR = 2027`), 제81회(상반기)·제82회(하반기) 필기·실기 4줄, 줄마다 `// 큐넷 확인 필요`, 머리 주석에 출처(2027년도 국가기술자격검정 시행공고, 2차 자료 기준).
  합격발표 칸 = 필기 발표 / 실기 최종 발표 "1차 · 2차". `exam-info` 표는 이 자료를 읽게 바꿈(모양 같음) → **다음 해에는 `exam-schedule.ts` 만 고침**. 자료 형식(`ExamRow`)·첫 화면 표는 그대로.
- D-day 시험(2026-12-31 → 2027-01-01, 회차 넘어감): D-day 계산 코드가 없어 더할 시험이 없음 → 하지 않음(필요하면 D-day 표시와 시험을 함께 새로 만들어야 함).
- 2D 시뮬레이터 지움: `src/app/silgi/page.tsx`·`src/app/api/silgi/simulator/[id]/route.ts`·`src/private/silgi/`(simulator1.html 860KB·elemaster-bridge.js), 머리 띠 "실기" 메뉴,
  첫 화면 02 의 "실기 시뮬레이터 (2D)" 카드(02 는 두 칸으로), `/simulator` 아래 2D 안내 줄, sitemap `/silgi`. `next.config.ts` 에 `/silgi` → `/simulator` 영구 이동(308).
  **DB 표 `simulator_progress`(2D 진행 저장)는 그대로 둠**(지우려면 따로 SELECT·되돌리기 SQL 뒤). `/electrician/silgi`·`/sobang/silgi`(다른 종목 안내 쪽)는 그대로.
- 확인: `tsc` 0·`next build` 통과·바꾼 파일 새 lint 없음, 로컬 `next start`: 첫 화면·시험정보 "2027년", 81·82회 날짜 위와 같음·79·80회 0, 모든 쪽 `href="/silgi"` 0,
  `/silgi` 308 → `/simulator`, `/api/silgi/simulator/phase1-main` 404, sitemap 에 silgi 없음, `/`·`/exam-info`·`/simulator`·`/cbt`·`/electrician/silgi`·`/sobang/silgi` 200.
- 운영(`535c1f6`, 22:44 푸시·22:45 반영): 첫 화면·시험정보 2027·제81·82회(79·80회 0)·`href="/silgi"` 0, `/silgi` 308 → https://elemaster.kr/simulator, 옛 API 404, sitemap silgi 0,
  페이지 11개 200, ai-analysis·admin/op 401, 데모 wasm `br`.

## 관리자 쓰기 확인 순서표 (사용자, 운영에서 관리자로)
1. 문제 설정: 한 문제 중요도 바꾸기 → 저장 ✓ → 새로고침해도 그대로 → 원래 값으로. 출제기준변경 체크 → 해제.
2. 문제 편집([📝 문제]): 보기 하나 고쳐 저장 → 새로고침 확인 → 원래대로. 정답 바꿔 저장 → 원래 정답으로.
3. 그림 올리기: 문제 편집기 [파일 업로드]에 작은 그림 → 주소 칸이 채워지면 성공 → 저장하지 않고 × (올린 파일은 저장소 exam-images 에 남음).
4. AI 풀이([🤖 풀이]): "미등록" 문제에 글 쓰고 저장 → 새로고침 뒤 "저장된 풀이 있음" → [삭제] → "미등록".
5. 신고 처리: 대기 신고가 0건이라 회원 계정으로 CBT 에서 신고 하나 → 관리자 신고 관리 대기 1 → [반려] 또는 [✓ 처리완료] → 대기 0.
   (신고 카드의 보기를 누르면 그 문제 정답이 바뀜: 시험했으면 원래 정답으로)
6. 글 삭제: 커뮤니티에 시험 글 + 댓글 하나 → 게시판 관리 [삭제] → 글·댓글이 커뮤니티에서 사라짐(실제 회원 글은 지우지 않음).
7. 세트 삭제·재생성(**되돌릴 수 없음**: 지금 16세트 960문제가 재생성 뒤 10세트 600문제로 바뀜): 하려면 마지막 세트 삭제 → [전체 재생성] → 10세트·세트당 60.
- 실패하면: 화면의 오류 글(빨간 글)을 그대로 알려 주기.
- **되돌리기**(관리자 화면을 `acff5e3` 으로, DB 는 바꾼 것 없음). 가장 빠른 길 = Vercel → Deployments → `acff5e3` 배포 → ⋯ → Instant Rollback(몇 초, git 그대로).
  git 으로(PowerShell): `Set-Location C:\Users\leewj\elemaster; git switch main; git pull --ff-only; git revert --no-edit eb56e51 14669ac; git push origin main`
  (redesign 에는 admin-fix 가 들어 있으니 되돌렸다면 redesign 을 main 에 합치기 전에 같이 정리).

## 결정 (2026-12-18 사용자)
- 디자인 **B 안 "배관판 작업장"**: 베이지 바탕 #EEE4D2·카드 #FBF7EF·머리 띠 진한 갈색 #3B2616·글 #2B1D10·주황 단추 #F0A04B·링크 #9A4A0C,
  머리 띠 아래 3상 전선색 띠(갈·흑·회), Pretendard. 이모지 아이콘 대신 번호·표, 없는 문제(기사·산업기사·기능사 0문제)는 "준비 중".
  기능·데이터는 건드리지 않는다.
- 영상·자료: 보이는 자리 셋 다(자료실 페이지 · CBT 문제 화면 "관련 영상"(주제·문제 연결) · 실기 공개문제 번호), Instagram 도 공식 embed.
  → 2026-12-21 사용자: 실기 공개문제 번호는 이번에 뺌, 2019년 이후 문제 자료는 관리자만, 배포 두 번(아래 "필기 자료 연동").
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
- 저장소가 GitHub 에 **공개**라 코드의 관리자 이메일도 누구나 볼 수 있음(보안 경계는 서버·RLS 로 둬야 함). `src/private/`(2D 시뮬레이터)는 2026-12-18 지움(git 기록에는 남음).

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

## 관리자 화면 멈춤 (2026-12-18, 가지 `admin-fix` → 운영 `eb56e51`)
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
- [x] DB ② 실행·⑤ 확인 (2026-12-18)
- [x] 보안만 운영 배포 `acff5e3` + 로그인 없이 확인 (2026-12-18)
- [x] 관리자 화면 서버 경로 운영 배포 `eb56e51` + 로그인 없이 확인 (2026-12-18 16:47)
- [ ] 운영에서 관리자 쓰기 확인 (사용자, 위 순서표) · 회원 CBT(AI 풀이·신고) 확인
- [ ] 2차: posts·comments 에 관리자 정책(`is_admin()`)을 같은 방식(백업 → 변경 → 확인, 되돌리기)으로 더함 — 관리자 화면은 이제 서버 경로라 화면에는 필요 없음, 필요한지 다시 판단 (2026-12-18 사용자 결정)
- [x] 1차 데모·디자인 운영 배포 `ce2c9eb` + 운영 `/simulator?diag=1` 세 줄 "맞음"·헤드리스 Unity 준비 신호 (2026-12-18 19:59)
- [ ] 운영 `/simulator` [시뮬레이터 열기]를 PC 브라우저에서 눌러 실제 화면·조작 확인 (사용자)
- [x] DB: `sim_feedback` 표 만들기 (SQL ④, 2026-12-21 09:02) · 저장 경로 시험 1건(id 1)
- [ ] 로그인 화면(CBT 문제 풀기·결과·나의 학습·관리자) 새 색 확인 — 운영에서 사용자
- [x] Vercel 요금제: **당분간 Hobby(무료)** (2026-12-18 사용자 결정). Hobby 한 달 빠른 전송 100GB(데모 처음 열기 약 13.9MB → 다른 화면 빼고 약 7,000번, 같은 브라우저 다시 열기는 1년 캐시라 거의 0). 넘으면 청구가 아니라 프로젝트가 멈추고 저절로 다시 켜지지 않음. 약관상 개인·비상업 용도만(지금 광고·결제 코드 없음) → 광고·유료 강의·결제를 붙이거나 전송량이 100GB 가까우면 Pro 다시 판단. 사용량은 Vercel 대시보드 Usage(사용자)
- [x] 시험 일정 2027 + 2D 시뮬레이터 지움 운영 배포 `535c1f6` (2026-12-18 22:45)
- [ ] 2027 일정을 큐넷 원본 공고로 확인 (`src/lib/exam-schedule.ts` 의 "큐넷 확인 필요" 지우기)
- [ ] DB 표 `simulator_progress`(지운 2D 시뮬레이터 진행 저장) 정리할지 결정
- [x] DB ⑥ 공개 범위(2018까지) 실행 (2026-12-21 09:02) · 확인 anon 1505·2019 이후 0 (사용자 SQL ③ + Claude 공개 키)
- [x] `media_links` 표·정책·함수 (DB, 2026-12-21 11:56) · 공개 키 확인
- [x] 자료 연동 1차: 관리자 "자료 관리" 탭 + 여러 줄 넣기 (가지 `media-links`, 2026-12-21) · 확인·운영 DB 시험
- [x] 자료 연동 1차 운영 배포 (`media-links` → main 빨리감기 `c40fb23`, 2026-12-21 13:50, 사용자 직접 푸시)
- [ ] 로그인한 관리자 화면에서 "🎬 자료 관리" 탭 열어 보기 (사용자)
- [ ] 주제 175개 후보 영상 표 → 사용자 좋다/빼라 → 여러 줄 넣기(비공개) → 공개
- [x] 자료 연동 2차: 문제 화면 "관련 영상"(가지 `media-links-2` `4e163e2`, 2026-12-21)
- [x] 자료 연동 2차 운영 배포 `f1fb7a4`(2026-12-21, 사용자 직접 푸시·화면 확인)
- [x] 상단 메뉴 "영상 강의" `/videos`(가지 `media-videos` `d003884`, 2026-12-21)
- [x] `/videos` 운영 배포 `36d6731`(2026-12-21 15:22, 사용자 직접 푸시)
- [ ] `/videos` 회원 전용 여부 결정(제안: 공개 유지)
- [ ] `YOUTUBE_API_KEY` 만들어 Vercel 에 넣기(사용자, 방법 = "새 영상 찾기" 절 끝) → 관리자 자료 관리에서 [새 영상 찾기] 한 번
- [ ] (나중) 실기 공개문제 번호 연결 칸 (2026-12-21 이번에 뺌)
- [ ] (발견) `/electrician/silgi` 유튜브 iframe 을 누를 때 불러오기로 · 모든 화면이 첫 화면 그림 129KB 를 받는 원인 확인
- [ ] 2차: 나머지 페이지 디자인 + posts·comments 관리자 정책
- [x] 실기 시뮬레이터 회원 전용(proxy·안내·로그인 돌아오기, 가지 `sim-members-only` `ba2e735`, 2026-12-21)
- [x] 회원 전용 운영 배포 `7455132`(2026-12-21 14:15) · 로그인 없이 파일 401 확인
- [ ] 회원 전용: 운영에서 로그인한 채 [시뮬레이터 열기] · 카카오·구글 로그인 뒤 /simulator 로 돌아오는지 (사용자)
- [ ] 공개문제 도면(빌드의 `problems/`)을 공개 데모에 넣어도 되는지 확인 — **2026-12-18 19:59 부터 운영에 공개됨**(`/simulator/build124/problems/01/` 4장). 안 되면 그 폴더를 빼고 다시 배포

## 작업 환경
- **임시 폴더를 지울 때 연결(심볼릭 링크·junction)을 따라가지 않는다**(2026-12-18: 비교용 worktree 의 `node_modules` junction 을 `git worktree remove --force` 로 지우다
  본 저장소 `node_modules` 가 비어 `npm ci` 로 다시 설치). 링크를 먼저 링크만 지우고(`cmd /c rmdir 링크`), 남은 링크가 없음을 확인한 뒤 폴더를 지운다.
  임시 작업 폴더에는 되도록 링크 대신 따로 `npm ci`.
- 저장소 `C:\Users\leewj\elemaster` (바탕 화면 `elemaster` 는 옛 복사본, 쓰지 않음). `.env.local` 은 git 제외(옛 복사본에서 복사).
- `npm ci` → `npx tsc --noEmit` → `npx next build`. 로컬 확인 `npx next start -p 3123`(확인 뒤 끔).
- Supabase CLI·Vercel CLI 없음. RLS 정책 원문은 PostgREST 로 못 읽어서 사용자가 SQL 편집기에서 SELECT 를 돌려 준다.
