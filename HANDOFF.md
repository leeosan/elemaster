# HANDOFF — elemaster.kr 사이트

Next.js 16.2.3 (App Router, Turbopack) · React 19 · Tailwind v4 · Supabase (`@supabase/ssr`) · Vercel(Git 연동).
코드를 쓰기 전에 `AGENTS.md` 대로 `node_modules/next/dist/docs/` 의 해당 글을 읽는다.
시뮬레이터(Unity) 쪽 기록은 `D:\Unity\ElecMasterSim\HANDOFF.md`.

## 지금 상태 (2027-01-02)
- **운영(main) = `b64086b` = 시뮬레이터 build134: 저장 이름 직접 쓰기·한글 이름 칸·창이 위쪽 단추를 덮지 않게**(2027-01-02 19:31 운영 배포, 사용자 "build134 를 직접 눌러 확인했다. elemaster.kr 운영 배포를 승인한다", Claude 가 `git push origin b64086b:main`, 빨리감기 `5cb8c36..b64086b`, 커밋 하나, 강제 아님). 최신 main(3분 원리·위쪽 메뉴·공학용계산기 `5cb8c36`) 위에서 만든 가지 `sim-build134`. 글·DB·다른 세션 파일 안 바꿈.
  바꾼 것: Unity 파일 넷을 새 `public/simulator/build134/Build/` 에(빌드 폴더·집용 zip 과 sha256 4/4) · **build133 폴더는 되돌리기용으로 남김**(build131·132 도 그대로) · 틀 `build124/index.html` 번호 다섯 곳(주소 그대로) · `BUILD`(BUILD_DATE 같은 날) · 첫 화면 "데모 build134" · `/simulator` 7단계 첫 문단에 "[저장]을 누르면 저장할 이름을 직접 적을 수 있고(한글도 됩니다) [불러오기] 목록에 그 이름으로 남습니다." 한 문장.
  확인: tsc 0·바꾼 파일 eslint 0·`next build` 통과 · 이 PC 로그인 없이 build134·133·132·131 파일·도면·연동 zip 401, 틀 주소 307 · 틀로 열어 버전 글 "build134 · 8ebfce1", build134 파일만 받음 · 19:23 미리보기 성공 · 올리기 직전 fetch = main 그대로 · 19:32:50 Production 성공 · 운영 앞뒤 262 항목 비교 = 번호 두 곳과 새 문장만 다름, /principles·/calculator·카르노맵·위쪽 메뉴 그대로, 콘솔 오류 0 · 운영 main 의 build134 파일 git 해시 = 빌드 폴더 4/4.
  되돌리기 = 사이트에서 `git revert b64086b` 후 `git push origin <그 커밋>:main`(build133 폴더가 main 에 있어 틀이 곧바로 build133 을 가리킴) 또는 Vercel Instant Rollback 으로 `5cb8c36` 배포(사용자, 대시보드). 가지 `sim-build134` 는 main 에 다 들어 있음(가지 정리 안 함). 시뮬레이터 쪽 기록 = 218절.
- 그 전 운영: **`05ef275` = 시뮬레이터 build133: [이 단계 완성] 단추**(2027-01-02 13:03 운영 배포, 사용자 "build133 을 직접 눌러 확인했다. elemaster.kr 운영 배포를 승인한다", Claude 가 `git push origin 05ef275…:main`, 빨리감기 `a30f549..05ef275`, 커밋 하나, 강제 아님). 글·DB·다른 세션 파일 안 바꿈.
  바꾼 것: Unity 파일 넷을 새 `public/simulator/build133/Build/` 에(빌드 폴더·집용 zip 과 sha256 4/4 같음) · **build132 폴더는 되돌리기용으로 남김** · 틀 `build124/index.html` 번호 다섯 곳(주소 그대로) · `BUILD`(BUILD_DATE 는 같은 날 2027-01-02) · 첫 화면 "데모 build133" · `/simulator` 7단계 설명 첫 문단에 [이 단계 완성] 한 문장(`SilgiSteps.tsx`). 도면 40장은 빌드와 sha256 같아 그대로.
  확인: tsc 0·바꾼 파일 eslint 0(저장소 전체 eslint 오류 84개는 손대지 않은 예전 파일 12개: 관리자·CBT·나의 학습·커뮤니티·scripts)·`next build` 통과 · 이 PC(127.0.0.1) 로그인 없이 build133·132·131 파일·도면·연동 zip 401, 틀 주소 307 · 틀로 열어 버전 글 "build133 · 7e8b5c2", build133 파일만 받음, 도면 네 장 200, 콘솔 오류 0 · 미리보기 13:02:59 성공(가지 `sim-build133`) · 올리기 직전 fetch = main 그대로(`a30f549`, 다른 세션 가지 `claude/project-thread-3dylke` 만 움직임 = 안 건드림) · 13:05:07 운영 반영 · 운영 로그인 없이 앞뒤 137개 항목 = 번호(두 화면)·[이 단계 완성] 한 줄만 다름, 파일 모두 401, 헤드리스 엣지 8가지 창 콘솔 오류 0·가로 넘침 0.
  되돌리기 = 사이트에서 `git revert 05ef275` 후 `git push origin <그 커밋>:main`(build132 폴더가 main 에 있어 틀이 곧바로 build132 를 가리킴) 또는 Vercel Instant Rollback 으로 `a30f549` 배포(사용자, 대시보드). 가지 `sim-build133` 은 main 에 다 들어 있음(마무리 때 지움, 이번에는 가지 정리 안 함). 시뮬레이터 쪽 기록 = 215절.
- 그 전 운영: **`a30f549` = 시뮬레이터 build132: [벨테스터] 단추 동작**(2027-01-02 01:38 운영 배포, 사용자 "build132 를 직접 눌러 확인했다. elemaster.kr 운영 배포를 승인한다", Claude 가 `git push origin a30f549…:main`, 빨리감기 `1c28877..a30f549`, 커밋 하나, 강제 아님). 글·DB·다른 세션 파일 안 바꿈.
  바꾼 것: Unity 파일 넷을 새 `public/simulator/build132/Build/` 에(빌드 폴더·집용 zip 과 sha256 같음) · **build131 폴더는 되돌리기용으로 남김** · 틀 `build124/index.html` 번호 다섯 곳(주소 그대로) · `BUILD`·`BUILD_DATE`(2027-01-02) · 첫 화면 "데모 build132" · `/simulator` 7단계 ⑦ 설명에 벨테스터 한 문장(`SilgiSteps.tsx`, 벨테스터 설명 자리는 거기뿐). 도면 40장은 사이트 것과 같아 그대로.
  확인: tsc·eslint 0·`next build` 통과 · 이 PC(127.0.0.1) 로그인 없이 build132·build131 파일·도면·연동 zip 401, 틀 주소 307 · 틀로 열어 버전 글 "build132 · 21bf538", build132 파일만 받음, 도면 네 장 200, 콘솔 오류 0 · 미리보기 01:37:37 성공(가지 `sim-build132`) · 올리기 직전 fetch = main 그대로 · 01:39:46 운영 반영 · 운영 로그인 없이 앞뒤 114개 항목 비교 = 번호·날짜·⑦ 한 줄만 다름, 창 8가지 콘솔 오류 0·가로 넘침 0·[로그인] 첫 화면 안(1280x593).
  되돌리기 = 사이트에서 `git revert a30f549` 후 `git push origin <그 커밋>:main`(build131 폴더가 main 에 있어 틀이 곧바로 build131 을 가리킴) 또는 Vercel Instant Rollback 으로 `1c28877` 배포(사용자, 대시보드). 가지 `sim-build132` 는 main 에 다 들어 있음(마무리 때 지움, 이번에는 가지 정리 안 함). 시뮬레이터 쪽 기록 = 213절.
- 그 전 운영: **`1c28877` = 유튜브 영상 주소: 원작 표기를 뺀 새 영상으로**(2026-12-30 14:54 운영 배포, 사용자 "확인했다. 네 편 새로 올리기, 사이트 운영 배포, 옛 영상 비공개까지 진행해줘", Claude 가 `git push origin 1c28877…:main`, 빨리감기 `6244254..1c28877`, 커밋 하나, `src/app/components/SimVideoLink.tsx` 만). 글·시뮬레이터·DB 안 바꿈.
  희채의 전기교실 표기는 사이트 전기기능사 부분에만 둔다(2026-12-30 사용자 지시) → 표기가 들어 있던 유튜브 네 편을 표기 없이 다시 올리고 주소 셋을 바꿈: `SIM_VIDEO` = tV3c9IdyqQE, `SWITCH_VIDEO` = SSimk5kNX_U(0:51·1:29 그대로), `INTRO_SHORT` = shorts/LdHlyMLZihY. `STUDY_VIDEO`(OjVp5xYwSJQ) 그대로. 옛 네 편은 비공개(지우지 않음).
  사이트 안 원작 표기 = 첫 화면 전기기능사 카드·`/electrician`·`/electrician/silgi` 와 이 파일에만 있어 뺄 곳 없었음(그대로 둠).
  확인: tsc·eslint 0·`next build` 통과, 미리보기 elemaster-r8diglekv 에서 링크 확인, 14:55:55 Production 성공, 운영 `/`·`/silgi-guide`·`/cbt`·`/pildap`·`/simulator` 의 영상 링크 모두 새 주소·옛 주소 0. 되돌리기 = `git revert 1c28877` 후 푸시(옛 영상도 다시 공개해야 함). 가지 `video-relink` 는 main 에 다 들어 있음(마무리 때 지움). 시뮬레이터 쪽 기록 = 211절.
- 그 전 운영: **`6244254` = 나의 학습: 학습 기록 전체 초기화**(2026-12-30 13:28 운영 배포, "운영 DB 에 학습 기록·AI 모의고사 점수 지우기 권한을 더하는 SQL 을 실행한 뒤, 이 초기화 기능(커밋 6244254)을 elemaster.kr 운영에 배포할까요?" → 사용자 "배포", Claude 가 `git push origin 6244254…:main`, 빨리감기 `33bcbb7..6244254`, 커밋 하나). 시뮬레이터 안 바꿈.
  `/mypage` 맨 아래 "학습 기록 초기화" 칸 [전체 초기화] → 과년도 오답 `wrong_answers`·북마크 `bookmarks`·학습 기록 `study_logs`(스트릭·합격 예측)·AI 모의고사 `ai_mock_results`·`ai_mock_wrong` 을 개수와 함께 고르고(처음 모두) "초기화" 입력 뒤 지움 → 다시 세어 남으면 알림, 위 숫자·목록·약한 주제·AI 모의고사 칸 다시 읽음.
  지우기는 브라우저 로그인 세션(RLS, 자기 줄만)으로만(`src/lib/learning-reset.ts`, service role 안 씀). 게시글·댓글·메모·필답 표시·필수개념 복습은 안 지움. 화면 `src/app/mypage/ResetCard.tsx`, 붙임 `src/app/mypage/page.tsx`.
  **DB 바꿈**(13:27:25, Supabase 마이그레이션 `20261230042725 learning_reset_delete_own` = `docs/db/2026-12-30-learning-reset.sql` ①): 정책 `study_logs_delete_own`·`ai_mock_results_delete_own`(delete, authenticated, `user_id = (select auth.uid())`) + `grant delete on ai_mock_results to authenticated`. 확인 ② = 두 정책·권한 DELETE,INSERT,SELECT·RLS 켜짐. 오답·북마크·AI 모의고사 오답은 전부터 자기 줄 지우기 정책 있음.
  확인: tsc 0·eslint 새 파일 0·`next build` 통과, 지우기 논리 가짜 DB 시험 15/15, 화면(이 PC, 브라우저 안 가짜 Supabase) 33/33, 12:33 미리보기 성공, 13:29:43 운영 JS 에 새 칸. 진짜 계정으로 지워 보기는 아직(사용자, 시험 계정 권함).
  되돌리기 = `git revert 6244254` 후 푸시 + DB 는 SQL ③. 가지 `mypage-reset` 은 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: **`33bcbb7` = 첫 화면 필기 표: 휴대폰에서 풀기 단추가 종목 아래에 보이게**(2026-12-30 12:05 운영 배포, "이 고침(`33bcbb7`)을 elemaster.kr 운영에 배포할까요?" → 사용자 "고", Claude 가 `git push origin 33bcbb7…:main`, 빨리감기 `34f59d8..33bcbb7`, 커밋 하나, `src/app/page.tsx` 만). 글·시뮬레이터·DB 안 바꿈.
  폭 640 밑(`sm` 밑)은 풀기 칸·머리 칸을 숨기고 같은 단추(없는 종목은 "준비 중")를 종목 아래 줄(`colSpan={3}`)에 둠, 폭 359 이하는 칸 옆 여백 `px-2`. 전에는 폭 412 이하에서 단추가 표 상자 밖에 숨었다. 머리 칸 "풀기" 는 `sr-only sm:not-sr-only` → `hidden sm:table-cell`(PC 에서 `not-sr-only` 가 여백을 0 으로 만들어 16px 어긋나 있던 것도 맞음).
  확인: tsc·eslint 0·`next build` 통과, 09:58 미리보기 성공, 12:06:44 Production 배포 만들어짐 → 12:07:04 운영에서 새 페이지. 이 PC 와 운영에서 폭 17가지(1536~320) 모두 화면·표 상자 밀림 0·단추 넷 모두 상자 안·콘솔 오류 0, PC 폭 앞뒤 그림 차이 = 머리 글자 "풀기" 한 곳.
  되돌리기 = `git revert 33bcbb7` 후 푸시. 가지 `home-mobile-buttons` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: **`34f59d8` = 첫 화면에 소개 쇼츠 링크**(2026-12-30 08:25 운영 배포, "elemaster.kr 첫 화면에 이 쇼츠 링크를 넣어 운영에 배포할까요?" → 사용자 "좋아", Claude 가 `git push origin 34f59d8…:main`, 빨리감기 `ba0d6e8..34f59d8`, 커밋 하나). 시뮬레이터·DB 안 바꿈.
  첫 화면 두 단추 아래 "실기·PLC·필답·필기를 한눈에: 유튜브 47초 영상"(새 탭). 주소는 `src/app/components/SimVideoLink.tsx` 의 `INTRO_SHORT`.
  확인: tsc·eslint 0·`next build` 통과, 08:26:38 Vercel Production 성공(elemaster-lpjw0pc59-leeosans-projects.vercel.app), 다섯 폭(1536~320)에서 넘침 0·콘솔 오류 0, 누르면 쇼츠가 열림, 로그인 없이 앞뒤 비교 = 첫 화면 글만 다름.
  되돌리기 = `git revert 34f59d8` 후 푸시. 가지 `intro-short-link` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `ba0d6e8`·`c6c3d52` = 다른 세션이 올린 것(영상 강의 재구성, PLC 기출 회차별 문제).
- 그 전 운영: **`a6d804a` = 첫 화면이 좁은 휴대폰에서 옆으로 밀리던 것 고침**(2026-12-26 22:10 운영 배포, "좁은 휴대폰에서 첫 화면이 옆으로 밀리는 문제를 고쳐 elemaster.kr 운영에 배포할까요?" → 사용자 "진행", Claude 가 `git push origin a6d804a…:main`, 빨리감기 `93aedff..a6d804a`, 커밋 하나). 글·시뮬레이터·DB 안 바꿈.
  `src/app/page.tsx` 필기 표 상자(`overflow-x-auto`)에 `relative`: 안 보이는 머리 칸(`sr-only` = absolute)이 상자 밖으로 나가 폭 372 보다 좁으면 화면이 밀렸다. **옆으로 미는 표에 `sr-only` 를 넣을 때는 상자에 `relative` 를 같이 준다.**
  확인: tsc·eslint 0·`next build` 통과, 22:11:51 Vercel Production 성공(elemaster-77k19bt2s-leeosans-projects.vercel.app), 폭 아홉(1536~320)에서 밀림 0, 로그인 없이 앞뒤 66개 항목 비교 다른 곳 0, 다른 화면 19개도 폭 360 에서 밀림 없음.
  되돌리기 = `git revert a6d804a` 후 푸시. 가지 `home-narrow` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `93aedff` = 다른 세션이 올린 것(PLC 기출을 63회까지).
- 그 전 운영: **`d501933` = 첫 화면 CraftsMan 카드 글**(2026-12-26 21:34 운영 배포, "첫 화면의 새 감사 문구를 elemaster.kr 운영에 배포할까요?" → 사용자 "진행", Claude 가 `git push origin d501933…:main`, 빨리감기 `eda980a..d501933`, 커밋 하나, 한 줄). 시뮬레이터는 build131 그대로, DB 안 바꿈.
  `src/app/page.tsx`: "이 사이트의 3D 시뮬레이터는 CraftsMan 을 허락받아 …" 를 빼고 "후학을 위해 허락해 주신 정희채 선생님께 감사드립니다."(사용자가 정한 글).
  확인: tsc·eslint 0·`next build` 통과, 21:35:47 Vercel Production 성공(elemaster-1yxf67a85-leeosans-projects.vercel.app), 로그인 없이 앞뒤 전체 비교 = 첫 화면 글만 다름, 콘솔 오류 0.
  되돌리기 = `git revert d501933` 후 푸시. 가지 `craftsman-thanks` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `eda980a`·`9339868`·`a4b276b`·`cc50596`·`827555f`·`34b82e9` = 다른 세션이 올린 것(메뉴 PLC: 기본개념·유튜브 강의·PLC 기출, 과년도 기출과 최신 AI 복원문제에 필수개념 바로가기, 빈출 유형 다듬기).
- 그 전 운영: **`565af6d` = 실기 안내 "자주 하는 결선 실수" 두 줄에 도움 영상 링크**(2026-12-26 14:06 운영 배포, "실기 안내의 그 두 줄에 영상 링크를 넣고 elemaster.kr 운영에 배포할까요?" → 사용자 "배포운영(다른세션 작업확인)", Claude 가 `git push origin 565af6d…:main`, 빨리감기 `6e97f7f..565af6d`, 커밋 하나). 글만 두 파일, 시뮬레이터는 build131 그대로, DB 안 바꿈.
  `/silgi-guide`: "a접점과 b접점을 바꿔 이음" → 유튜브 영상 0:51, "공통선 한 가닥이 빠짐" → 1:29(새 탭, 그 장면부터). **영상 주소는 다른 영상처럼 `src/app/components/SimVideoLink.tsx` 한 곳**(`SWITCH_VIDEO`), 장면 시각은 `silgi-guide/page.tsx` `MISTAKES` 의 `see.at`.
  확인: tsc·eslint 0·`next build` 통과, 14:07:08 Vercel Production 성공(elemaster-3sd072nbx-leeosans-projects.vercel.app), 로그인 없이 앞뒤 66개 항목 비교 = 새 링크 둘만 다름, PC·휴대폰 크기에서 소개·도움 영상 링크 아홉 개를 눌러 제 영상이 열림, 콘솔 오류 0, 가로 넘침 0.
  되돌리기 = `git revert 565af6d` 후 푸시(Vercel Instant Rollback 으로 `6e97f7f` 를 띄우면 `34b82e9` 도 같이 빠짐). 가지 `help-video-link` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `6e97f7f`·`61629df`·`6475e68`·`3e1d68e` = 다른 세션이 올린 것(AI 모의고사 풀이에 빈출·필수개념 바로가기, 필수개념 그림 22개, 기출 유형 34개, 비밀번호 찾기 페이지).
- 그 전 운영: **`06ec310` = 시뮬레이터 build131**(2026-12-26 06:47 운영 배포, 사용자 "사이트에 올려", Claude 가 `git push origin 06ec310…:main`, 빨리감기 `502ef50..06ec310`, 코드 커밋 하나).
  앱의 작은 수정 네 가지: ⑦ 안내 줄 "PLC 연결 가능", 단자 말풍선에 기기 이름, [자동 동작 시험] [다음 ▶] 자리 고정, 채점 글 겹침(`D:\Unity\ElecMasterSim` 196·197절).
  바꾼 것: Unity 파일 넷을 새 `public/simulator/build131/Build/` 에(build130 폴더는 뺌), 틀 `build124/index.html` 의 번호 다섯 곳(**틀 주소·`PAGE_DIR` 그대로**), `BUILD`·`BUILD_DATE`, 첫 화면 번호. 도면 40장·글·DB 는 그대로.
  확인: tsc·eslint·`next build` 오류 0, 이 PC 에서 틀로 열어 "build131 · 8831766"·콘솔 오류 0, 미리보기 성공 → 06:48:56 Vercel Production 성공(elemaster-l7llquxla-leeosans-projects.vercel.app), 로그인 없이 앞뒤 60개 항목 비교 = 번호·날짜만 다름, [로그인] 이 여덟 창 크기 첫 화면 안. 로그인한 화면은 사용자가 볼 것.
  되돌리기 = Vercel Instant Rollback 으로 `502ef50` 배포(대시보드, 사용자. 그 뒤 새 푸시는 운영 주소에 자동으로 붙지 않으니 되돌림을 풀어야 함) 또는 `git revert 06ec310` 후 푸시(build130 파일도 돌아옴). 가지 `sim-build131` 은 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `502ef50`·`6145b60`·`b95aed1` = 다른 세션이 올린 것(필기 빈출 표시·최다출제 유형별, 필답 섞어 풀기, 랜덤 모의고사 겹침 없앰).
- 그 전 운영: **`9687c10` = 필기·필답 안내 글에 유튜브 소개 영상 링크**(2026-12-25 22:54 운영 배포, 영상을 유튜브에 올린 뒤 "필기·필답 안내 글에도 이 영상 링크를 넣어 운영에 배포할까요?" → 사용자 "진행", Claude 가 `git push origin 9687c10…:main`, 빨리감기 `cf65971..9687c10`). 글만 네 파일, 시뮬레이터는 build130 그대로, DB 안 바꿈.
  넣은 곳(새 탭): 첫 화면 필기 CBT 칸 아래, `/cbt` 첫 줄, `/pildap` 첫 문단. **영상 주소는 둘 다 `src/app/components/SimVideoLink.tsx` 한 곳**(실기 = `SimVideoLink`, 필기·필답 = `StudyVideoLink`).
  확인: tsc 0·`next build` 통과(eslint 는 `/cbt` 에 전부터 있던 any 3건뿐), 22:55:27 Vercel Production 성공(elemaster-v810rjk5b-leeosans-projects.vercel.app), 로그인 없이 앞뒤 57개 항목 비교 = 새 문장만 다름, PC·휴대폰 크기에서 새 링크 셋과 실기 링크 넷을 눌러 제 영상이 열림, 콘솔 오류 0, 가로 넘침 0.
  되돌리기 = Vercel Instant Rollback 으로 `cf65971` 배포(대시보드, 사용자) 또는 `git revert 9687c10` 후 푸시. 가지 `youtube-link-study` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `cf65971`·`acc1d09`·`27a1118`·`36df727` = 다른 세션이 올린 것(필답 회차별 문제·빈출순·문제용 그림).
- 그 전 운영: **`51164b8` = 관리자 전용 "이미지 → PLC" 페이지 `/admin/plc-image`**(2026-12-25 16:06 운영 배포, 미리보기 → 사용자 "배포", Claude 가 `git push origin 51164b8:main`, 빨리감기 `6138569..51164b8`, 코드 커밋 넷). 시뮬레이터는 build130 그대로, DB 구조·데이터 안 바꿈.
  확인: 16:06:10 Vercel Production 성공(elemaster-n49il7a30-leeosans-projects.vercel.app), 로그인 없이 `/api/admin/plc-image` 401·POST 405, 페이지를 열면 `/admin` 처럼 첫 화면으로 돌아감(PC·휴대폰 크기), 다른 주소 그대로, 내려받는 스크립트에 AI 주소·회로 자료 없음. 관리자로 로그인한 운영 화면은 사용자가 볼 것.
  되돌리기 = Vercel Instant Rollback 으로 `6138569` 배포(대시보드, 사용자) 또는 `git revert 51164b8 bcb4037 b287a54 d78941a` 후 푸시. 가지 `plc-image` 는 main 에 다 들어 있음(마무리 때 지움).
  DB 에 쓰지 않고 그림도 저장하지 않음(작업은 그 브라우저의 IndexedDB 에만).
  파일: 계산 `src/lib/plc/`, 화면 `src/app/admin/plc-image/`, 서버 `src/app/api/admin/plc-image/route.ts`(GET 하나, `checkAdmin`, 그림은 받지 않음), 관리자 화면에 링크 한 줄(`src/app/admin/page.tsx`). 고친 뒤 `npx tsx scripts/plc-image-test.ts`(AI·DB 안 씀, 1초).
  **비용 드는 AI(API) 호출 없음**(2026-12-25 사용자: 사이트에 AI 비용이 드는 기능은 넣지 않는다). 읽기는 그림·안내 글을 복사해 쓰고 있는 Claude 채팅에 붙이고, 답을 가져와 붙이는 방식.
  `exam-steps.json`·`exam-circuits.json` 은 `D:\Unity\ElecMasterSim` 의 공개문제 자료에서 뽑은 것(그쪽 기록 190절). 문제별 AI 풀이(`src/app/api/ai-analysis`)는 건드리지 않음(다른 세션 몫).
- 그 전 운영: `6138569`·`d13ac69`·`675d011` = 다른 세션이 올린 것(필답 `/pildap`, 메뉴에서 소방기사 뺌, 오답 다시 채점).
- 그 전 운영: **`49ffcc6` = 실기 안내 글에 유튜브 소개 영상 링크**(2026-12-25 10:39 운영 배포, 사용자 "실기 안내문구에 유투브링크 걸자" → 미리보기 → "좋다", Claude 가 `git push origin 49ffcc6…:main`, 빨리감기 `44d17a8..49ffcc6`). 글만 네 파일, 시뮬레이터는 build130 그대로.
  넣은 곳(새 탭): 첫 화면 실기 칸 아래 안내 글, `/silgi-guide` 첫 문단·"시뮬레이션으로 먼저 연습하기", `/simulator` "휴대폰·태블릿은 지원하지 않습니다" 뒤. **영상 주소는 `src/app/components/SimVideoLink.tsx` 한 곳**(영상을 새로 올리면 거기만 바꿈).
  확인: tsc 0·eslint 0·`next build` 통과, 10:40:15 Vercel Production 성공(elemaster-nkflfddwe-leeosans-projects.vercel.app), 로그인 없이 앞뒤 50개 항목 비교 = 링크만 다름, 네 링크를 눌러 영상이 열림, [로그인] 이 여덟 창 크기 첫 화면 안, 콘솔 오류 0.
  되돌리기 = Vercel Instant Rollback 으로 `44d17a8` 배포(대시보드, 사용자) 또는 `git revert 49ffcc6` 후 푸시. 가지 `youtube-link` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `44d17a8` = 다른 세션이 올린 것(빈출 퀴즈에 주제 연습 묶음).
- 그 전 운영: `d11e079` = 안내 글에 "PLC 연결 가능"(XG5000 시뮬레이터) 넣음(2026-12-25 05:43 운영 배포, 사용자 "안내문구에 plc연결가능이라는 내용이 없다" → "진행", Claude 가 `git push origin d11e079…:main`, 빨리감기 `ea718b9..d11e079`). 글만 다섯 파일(`7644bb2`), 시뮬레이터는 build130 그대로.
  넣은 곳: `/simulator` 첫 문단·XG5000 칸 제목("PLC 연결 가능 · XG5000 시뮬레이터 (선택)")·아래 글(실물 PLC 에는 연결하지 않음), 첫 화면 실기 카드, `/silgi-guide`(그 칸으로 가는 링크), `SilgiLinks`(시험정보·필기).
  `/simulator` 첫 문단은 PC 창에서 두 줄까지: 한 줄 늘면 1280x593 창에서 [시뮬레이터 열기] 가 17px 밖으로 나감(잰 값).
  확인: tsc 0·eslint 0·`next build` 통과, 05:44:18 Vercel Production 성공(elemaster-nmzcv6ayw-leeosans-projects.vercel.app), 로그인 없이 앞뒤 49개 항목 비교 = 글만 다름, [로그인] 이 여덟 창 크기 첫 화면 안, 콘솔 오류 0.
  되돌리기 = Vercel Instant Rollback 으로 `ea718b9` 배포(대시보드, 사용자) 또는 `git revert 7644bb2` 후 푸시. 가지 `plc-link-text` 는 main 에 다 들어 있음(마무리 때 지움).
- 그 전 운영: `ea718b9`·`338a087` = 다른 세션이 올린 것(AI 모의고사 점수·오답 저장, AI 분석 없앰, 내 약한 주제, 키르히호프 법칙).
- 그 전 운영: **`c220a4b` = 시뮬레이터 build130(공개문제 2~10번 + 어느 단계에서나 [문제 선택] 버튼)**(2026-12-25 04:55 운영 배포, 사용자 "진행" → Claude 가 `git push origin c220a4b…:main`, 빨리감기 `19809f2..c220a4b`). 아래 "시뮬레이터 build130" 절.
  되돌리기 = Vercel Instant Rollback 으로 `19809f2` 배포(대시보드, 사용자. 그 뒤 새 푸시는 운영 주소에 자동으로 붙지 않으니 되돌림을 풀어야 함) 또는 `git revert c220a4b 71fe1be` 후 푸시(build128 파일도 돌아옴).
  이 기록은 가지 `sim-build130` 에만(main 에 올리면 같은 내용으로 다시 배포됨) → 사용자 확인 뒤 main 에 합침. 가지 `sim-build129`·`xg5000-download` 는 이 가지 안에 다 들어 있음(그때 지움).
- 그 전 운영: `19809f2` = 다른 세션이 올린 것(랜덤 모의고사 고침·AI 모의고사·필수개념 화면과 그림·전기설비 규정 대조·오답 다시 풀기·영상 강의 연동).
- 그 전 운영: **`7d09298` = `/simulator` XG5000 칸에 [XG5000 내려받기 · LS ELECTRIC 공식 사이트] 버튼 + 판 조건(4.82.1 권함, 4.75 이하는 연결 안 됨)**(2026-12-24 20:51 운영 배포, 사용자 "고" → Claude 가 `git push origin 7d09298:main`, 빨리감기 `9b6c441..7d09298`, 코드 커밋 하나).
  XG5000 파일은 올리지 않고 `https://sol.ls-electric.com/kr/ko/dlcenter/document/2201`(무료, [버전] 에서 4.82)로 보냄. 주소에 `/kr/ko/` 가 없으면 404. 확인한 판이 바뀌면 `Xg5000Guide.tsx` 의 `XG5000_OK`·`XG5000_PICK` 만 고침.
  한 줄이 늘어난 만큼 위쪽 여백을 줄여 [시뮬레이터 열기]·[로그인] 이 여덟 창 크기(가장 작은 PC 1280x593)에서 첫 화면 안. 이 칸에 줄을 더 넣으면 다시 재야 함(남은 여유 7px).
  되돌리기 = Vercel Instant Rollback 으로 `9b6c441` 배포(대시보드, 사용자) 또는 `git revert 7d09298` 후 푸시. 이 기록은 가지 `xg5000-download` 에만(main 에 올리면 같은 내용으로 다시 배포됨) → 다음 사이트 작업 때 합침. 시뮬레이터 쪽 기록 = `D:\Unity\ElecMasterSim` [[2026-12]] 175절.
- 그 전 운영: **`b190464`(기록까지 `9b6c441`) = 시뮬레이터 build128(⑦ [PLC 연결] 버튼, 창이 가려져도 XG5000 연결 유지) + `/simulator` 소개 화면(PC 사양 표, XG5000 칸 옮김, 연동 프로그램은 회원만)**(2026-12-24 18:58 운영 배포, 사용자 "좋다 진행" → Claude 가 `git push origin b190464…:main`, 빨리감기 `098d072..b190464`). 아래 "시뮬레이터 build128 + 소개 화면" 절.
  되돌리기 = Vercel Instant Rollback 으로 `098d072` 배포(대시보드, 사용자. 그 뒤 새 푸시는 운영 주소에 자동으로 붙지 않으니 되돌림을 풀어야 함) 또는 `git revert b190464 8090e91 eb2a4de` 후 푸시(build126 파일도 돌아옴).
  기록 커밋은 main 에 합치고(사용자 "좋아 마무리", 문서 하나라 같은 화면으로 다시 배포됨) 가지 `sim-build126`·`sim-build127`·`sim-xgt020` 은 로컬·원격 지움. **실제 XG5000 연결 확인은 사용자 몫으로 열려 있음**(`D:\Unity\ElecMasterSim` NOW.md B128).
- 그 전 운영: `098d072`(검색 노출 수정·`/silgi-guide`·네이버 소유 확인 태그, 시뮬레이터 build126).
- 그 전 운영: `0069591` = 시뮬레이터 build126 + XG5000 중계 0.2.0(스위치 입력 = P0000~)(2026-12-24 10:14 운영 배포, 사용자 승인 → Claude 가 `git push origin 0069591…:main`, 빨리감기 `d6d33ae..0069591`, 코드 커밋 둘만). 아래 "XG5000 중계 0.2.0" 절.
  되돌리기 = Vercel Instant Rollback 으로 `d6d33ae` 배포(대시보드, 사용자. 그 뒤 새 푸시는 운영 주소에 자동으로 붙지 않으니 되돌림을 풀어야 함) 또는 `git revert 0069591 39f9311` 후 푸시(안내가 0.1.0·M0100~ 으로 돌아감).
- 그 전 운영: `d6d33ae` = 시뮬레이터 build126(XG5000 연동 베타)(2026-12-24 06:22 운영 배포, 사용자 승인 → Claude 가 `git push origin d6d33ae:main`, 빨리감기 `41642b8..d6d33ae`, 코드 커밋 둘만). 아래 "시뮬레이터 build126 + XG5000 연동" 절.
  되돌리기 = Vercel Instant Rollback 으로 `41642b8` 배포(대시보드, 사용자. 그 뒤 새 푸시는 운영 주소에 자동으로 붙지 않으니 되돌림을 풀어야 함) 또는 두 커밋 `git revert` 후 푸시.
- 그 전 운영: `41642b8` = 코드 `e4b22d9`(시뮬레이터 build125) + 기록 커밋(2026-12-23 09:21 배포). 사용자가 운영에서 로그인해 build125 표시·예전 저장·새 저장·커넥터·diag·콘솔을 확인함. 가지 `sim-build125` 는 로컬·원격 지움.
- 그 전 줄: **운영(main) = `e4b22d9` = 시뮬레이터 build125**(2026-12-23 09:13 운영 배포, 사용자 "운영 배치 승인" → Claude 가 `git push origin e4b22d9:main`, 빨리감기 `cc5095e..e4b22d9`, 코드 커밋 하나만). 아래 "시뮬레이터 build125 + 저장 주소 고정" 절.
  되돌리기 = Vercel Instant Rollback 으로 `cc5095e` 배포(대시보드, 사용자. 그 뒤 새 푸시는 운영 주소에 자동으로 붙지 않으니 되돌림을 풀어야 함) 또는 `git revert e4b22d9` 후 푸시.
  기록 커밋(`quiz` 기록 3개 포함)은 사용자 확인 뒤 main 에 합침(`41642b8`). main 에 올리면 같은 내용으로 다시 배포됨.
- **운영(main) = `1703f21`**(2026-12-22 작업 2 빠진 것 채움: 원본 그림 비공개·"그림 확인 필요"·개념 태그, 아래 "작업 2 빠진 것 채움") = `f5ab431`(새 자료 찾기 넓힘) + 기록 3. 그 아래 줄들은 그 전 기록.
- **빈출 퀴즈(작업 3) = 가지 `quiz` → main 빨리감기로 운영 배포(2026-12-22, 사용자 "니가하면 안되나?" → Claude 푸시)**. 같이 올라간 것: 그림 확인 기록 방식 고침(아래 "작업 2 빠진 것 채움"). 회원 기록 표 SQL 은 사용자가 운영 DB 에 실행함(2026-12-22, 확인 쿼리 rls true·정책 4·authenticated 4권한·anon 0). 아래 "빈출 퀴즈" 절. 되돌리기 = Vercel Instant Rollback 으로 `1703f21`.
- **운영(main) = `b21f48f`**(2026-12-21 회원 화면 "최신 AI 복원문제" `/ai-cbt`) = `a08f643`(2026-12-21 17:2x 관리자 "🆕 새 문제 검토" 탭, lee 승인 → Claude 푸시) = `01642ef`(자료 관리 새 영상 찾기·끊긴 영상 점검) + `36d6731`(15:22 상단 메뉴 "영상 강의" `/videos`, 아래 절) = `f1fb7a4`(문제 화면 "관련 영상") + `7455132`(14:15 실기 시뮬레이터 회원 전용) + `c40fb23`(13:50 관리자 "🎬 자료 관리" 탭) + 보안(`952ad2c`·`acff5e3`, 13:18 배포) + 관리자 화면 서버 경로(`14669ac`·`eb56e51`, 16:47 배포) + **1차 데모·디자인 B(`477de10`, 19:59 배포, 사용자 "배포까지해줘")** + **공개 범위 코드(`af7be57`, 21:41 배포)** + **시험 일정 2027·2D 시뮬레이터 지움(`535c1f6`, 22:45 배포)** + **관리자 시뮬레이터 의견 탭·`/simulator` 문구·상단 메뉴 문구(`75d2480`·`7c9d47a`, 2026-12-21 10:57 배포, 사용자 승인)**.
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

## 시뮬레이터 build130: 공개문제 2~10번 + [문제 선택] 버튼 (2026-12-25, 운영 `c220a4b`)
- 사용자: "최초 공개문제선택으로 가는 버튼이 없다", 공개문제 PDF 10개와 "공개문제 처리해줘". 시뮬레이터 쪽 기록 = `D:\Unity\ElecMasterSim` [[2026-12]] 176~178절.
- 커밋: `71fe1be` build129([문제 선택] 버튼, 운영에는 따로 올리지 않음) → `534fb07`·`e8aef65` 새 main(`db5876e`·`19809f2`) 합침(충돌 없음) → `c220a4b` build130.
- `c220a4b`: Unity 파일만 `public/simulator/build130/Build/`(빌드와 바이트 같음), 틀 주소 `/simulator/build124/` 그대로(회원 저장), `build128`·`build129` 의 `Build` 지움. 도면 2~10번 36장을 틀 폴더 `build124/problems/02`~`10` 에(회원만, `src/proxy.ts` matcher 가 이미 덮음).
  글: `/simulator` 아래 "공개문제 1~10번을 모두 연습할 수 있습니다. PLC 는 입출력 결선까지 채점…", `/silgi-guide` "1번 … 나머지는 준비" → "1~10번", XG5000 기준 결선 표 제목 "(1~10번 같음)"(열 문제의 신호·주소가 같음).
- 확인(올리기 전): tsc 0·eslint 0·`next build` 통과, 로컬에서 로그인 없이 도면·빌드 파일·연동 프로그램 zip 401, 틀로 열어 7번과 도면 네 장, 콘솔 오류 0.
- **운영 배포(2026-12-25)**: 올리기 전 origin/main = `19809f2`(가지 안에 이미 들어 있음) → 04:55 푸시(강제 아님) → 04:56:28 Vercel Production 성공(배포 주소 elemaster-9m7eqbsn1-leeosans-projects.vercel.app).
  로그인 없이 올리기 전과 같은 항목 46개를 다시 봄 = 달라진 것은 번호 build130 과 위의 글뿐. 페이지 13개·robots.txt·sitemap.xml 200, `/silgi` 308, 빌드 파일·도면(01·02·05·10)·zip 401, 틀 307, `/api/admin/users` 403, `/simulator` 제목·설명문·canonical·단계별 설명 그대로.
  창 크기 여덟 가지로 봄: [로그인] 이 첫 화면 안, 가로 넘침 0, 콘솔 오류 0. **남은 것 = 사용자가 로그인해 build130·예전 저장·2~10번 확인**(`D:\Unity\ElecMasterSim` NOW.md B130).

## 시뮬레이터 build128 + 소개 화면 (2026-12-24, 운영 `b190464`)
- 사용자(11:35·13:29): 브라우저가 가려져도 XG5000 연결 유지 + [PLC 연결] 버튼을 담은 새 빌드, 소개 화면에 PC 사양 표와 XG5000 칸, 미리보기까지만. 시뮬레이터 쪽 기록 = `D:\Unity\ElecMasterSim` [[2026-12]] 173절.
- 커밋: `eb2a4de` 안내 글([PLC 연결]·버튼 색과 글의 뜻) → `f948517` main `098d072` 합침(충돌 없음) → `8090e91` 소개 화면 → `b190464` build128. build127 은 시험에서 한 번 끊겨 올리지 않음(가지 이름만 남음).
- `8090e91`: "PC 크롬·엣지 권장" 줄 아래 = PC 사양 표(권장·최소) + [XG5000 과 연결하려면 (선택)](전에는 화면 아래쪽에 있던 칸을 옮김, 한 군데만). 접는 칸 다섯(Windows 경고창·버튼 색·연결이 안 될 때·주소·0.1.0 쓰던 분).
  연동 프로그램 zip 은 로그인한 회원만: `src/proxy.ts` matcher 에 `/simulator/xgtbridge/:path*` 더함(비회원 화면 = "로그인하면 받을 수 있습니다", 주소로 직접 받아도 401). 열기 전 시뮬레이터 칸을 낮게 해 [시뮬레이터 열기]·[로그인] 이 창 크기 여덟 가지 모두 첫 화면 안.
  `/simulator` 의 제목·설명문·canonical·단계별 설명은 운영과 글자까지 같음(확인함).
- `b190464`: Unity 파일만 `public/simulator/build128/Build/`(빌드와 해시 같음), 틀 주소 `/simulator/build124/` 그대로(회원 저장), `build126/Build` 지움, 번호 세 곳(`page.tsx` 둘·틀 `index.html`), 안내에 "가려진 동안 탭의 스피커 표시는 정상".
- 확인: tsc 0·eslint 0·`next build` 통과·로컬에서 zip 과 wasm 401(로그인 없이)·사이트 파일로 앱을 열어 가짜 PLC 왕복 통과·[PLC 연결] 버튼으로 끊기와 다시 연결.
- **미리보기** https://elemaster-nmke5q14l-leeosans-projects.vercel.app (18:26 성공, Vercel 로그인 보호). 미리보기 주소에서는 XG5000 연결이 안 됨(중계가 https://elemaster.kr·http://localhost:8765 만 받음).
- **운영 배포(2026-12-24)**: 올리기 전 origin/main = `098d072` 그대로, 운영과 다른 파일 12개(위 것뿐, 문서 0). 18:57:37 푸시(강제 아님) → 18:58:48 Vercel Production 성공(배포 주소 elemaster-62dkrdr03-leeosans-projects.vercel.app).
  로그인 없이 올리기 전과 같은 항목을 다시 봄 = 달라진 것은 번호 build128·소개 화면의 두 칸·연동 프로그램 zip 200 → 401 뿐. 페이지 9개·robots.txt·sitemap.xml 200, `/silgi` 308, 빌드 파일·도면 401, 틀 307, `/api/admin/users` 403, `/simulator` 제목·설명문·canonical·단계별 설명 그대로.
  창 크기 세 가지로 봄: [로그인] 이 첫 화면 안, 가로 넘침 0, 콘솔 오류 0. **남은 것 = 사용자가 로그인해 build128·예전 저장·실제 XG5000 연결 확인**(`D:\Unity\ElecMasterSim` NOW.md B128).

## XG5000 중계 0.2.0: 스위치 입력을 P0000~ 으로 바로 (2026-12-24, 운영 `0069591`)
- 사용자: "스위치(일레마스터)입력이 P0~PF이다. M영역은 보조고 스위치 입력을 우선해야한다." → 0.1.0 은 스위치를 M0100~ 으로 보내 래더의 P 접점이 안 움직였음. 0.2.0 은 XG-SIM 의 입력 단자(OPC-UA 127.0.0.1:4840)에 써서 P0000~P000B 로 바로 들어감.
  시뮬레이터 쪽 기록 = `D:\Unity\ElecMasterSim` [[2026-12]] 170절.
- 바꾼 것 `39f9311`: `src/app/simulator/Xg5000Guide.tsx`(버전 0.2.0·54KB, 래더 입력 P0000~, 주소 표·예제 래더, "0.1.0 을 받은 분", 안 될 때 두 줄, 안전 글) · 새 파일 `public/simulator/xgtbridge/XgtBridge-0.2.0.zip`(54,055 B, sha256 `1f5c52ff…`). 0.1.0 zip 은 남김(같은 주소에 덮어쓰지 않음).
  `0069591`: 안내 글 보충(사용자 지시) = 0.1.0 을 받은 분은 0.2.0 을 새로 받고 `MOV M0010 P0000` 줄을 넣었다면 지움 · PLC 창의 입력 주소는 연결 전 M0100~, 연결되면 P0000~ · 입력이 12개인 기종은 P0000~P000B 까지만.
  Unity 빌드·틀·환경변수·DB·헤더 변경 없음. 앱 build126 과 메시지 형식이 같아 그대로 맞음(이 저장소의 틀 + build126 을 헤드리스 엣지로 열어 새 중계와 왕복 통과).
- 확인: `tsc` 0 · lint 0 · `next build` 통과 · 로컬 `next start`(127.0.0.1:3110): 페이지 5개 200·`build126/Build/*`·도면 401·틀 307·두 zip 200(새 zip 해시 = 만든 것)·로그인 없이 안내 칸 안 보임 · 안내 칸을 1140·390px 폭으로 찍어 봄(임시 페이지는 지움).
- **미리보기** https://elemaster-o01ax4jek-leeosans-projects.vercel.app (09:41 성공, Vercel 로그인 보호) → 글 보충 뒤 https://elemaster-f5i1kr5v1-leeosans-projects.vercel.app (10:13 성공).
- **운영 배포(2026-12-24)**: 올리기 전 origin/main = `d6d33ae` 그대로(합칠 것 없음)·운영과 다른 파일 둘뿐(안내 글, 0.2.0 zip) 확인. 운영에 있는 build126 파일 ↔ 중계 0.2.0 ↔ 실제 XG-SIM: 앱 PB_A → P0000, elemaster.kr 페이지에서 보낸 입력 12개 → P0000~P000B 하나씩 확인(시뮬레이터 저장소 [[2026-12]] 171절).
  10:14:14 `git push origin 0069591…:main`(강제 아님) → 10:14:59 새 zip 이 운영에서 받아짐, Vercel Production 성공(배포 주소 elemaster-k6hvl5x4e-leeosans-projects.vercel.app).
  로그인 없이 올리기 전과 같은 항목을 다시 봄 = 달라진 것은 새 zip 과 안내 글뿐: 페이지 6개 200·`/silgi` 308·`build126/Build` 4개·도면 401·틀 307 → /simulator·`/api/admin/users` 403·안내 칸은 로그인 없이 안 보임.
  받은 `XgtBridge-0.2.0.zip` 54,055 B·sha256 `1f5c52ff…` = 바탕 화면 것, 안의 파일 셋도 같음(exe 버전 0.2.0.0). 운영이 주는 안내 글 31조각 = 커밋한 글과 같음(M0100 은 0.1.0 설명·PLC 창 설명 두 군데만). 로그인한 화면의 안내 칸은 Claude 가 못 봄(로그인 안 함).
- **다음 시뮬레이터 빌드(build127)를 올릴 때** 안내의 "PLC 창의 입력 주소는 연결 전에는 M0100~ 으로 보이고, 연결되면 P0000~ 으로 바뀝니다." 문장을 지운다(그 빌드부터 처음부터 P0000~ 으로 보임).
- 기록 커밋은 build128 배포 뒤 main 에 합침(2026-12-24, 가지 지움).

## 시뮬레이터 build126 + XG5000 연동 안내·중계 프로그램 내려받기 (2026-12-24, 운영 `d6d33ae`, 다른 계정 세션)
- 시뮬레이터 쪽 기록 = `D:\Unity\ElecMasterSim` [[2026-12]] 168절, 설계 `Docs/design/xg5000.md`, 중계 `Tools/XgtBridge/README.md`.
- 바꾼 것 `cdb9a2c`: 틀 `build124/index.html` 이 `../build126/Build` 를 가리킴(틀 자리 그대로 = 회원 저장 그대로) · `build126/Build` 4개 더함, `build125/Build` 4개 지움 · BUILD build126·2026-12-24 · 첫 화면 띠 "데모 build126" ·
  새 `src/app/simulator/Xg5000Guide.tsx`(XG5000 칸: 준비·순서·주소 표·예제 래더·안 될 때·안전) · `public/simulator/xgtbridge/XgtBridge-0.1.0.zip`.
  `d6d33ae`: 고친 중계 묶음(39,965 B, sha256 `d4d9119b…`) + 안내의 브라우저 설정 이름. 새 환경변수·DB·헤더 변경 없음.
- 회원 흐름: 중계 프로그램(Windows, 설치 없음)이 `ws://127.0.0.1:47004` 를 열고, 시뮬레이터(브라우저)가 거기에 붙는다. 우리 서버는 거치지 않음. zip 은 로그인 없이도 받아짐(비밀 없음).
  크롬·엣지가 처음 한 번 "이 기기의 다른 앱 및 서비스에 액세스" 를 물음 → [허용]. 막은 뒤 되돌리는 설정 = 크롬 "기기에 있는 앱", 엣지 "디바이스의 앱"("로컬 네트워크" 는 다른 항목).
  **앞으로 `Permissions-Policy`·`Content-Security-Policy` 헤더를 넣게 되면** `connect-src` 에 `ws://127.0.0.1:47004`, 권한에 `loopback-network`(예전 이름 `local-network-access`)를 막지 않아야 연동이 됨. 지금은 두 헤더 모두 없음.
- 중계를 고치면: 시뮬레이터 저장소 `Tools/XgtBridge/build.ps1` → `pack.py` → 새 zip 을 새 버전 이름으로 여기에 → `XGT_VERSION`·`XGT_ZIP_KB`.
- 확인: `tsc` 0 · lint 0 · `next build` 통과 · 로컬 `next start`(127.0.0.1:3110): `/`·`/simulator` 200 = build126(build125 글 없음), `/login`·`/quiz`·`/cbt/past` 200, 로그인 없이 `build126/Build/*`·도면 401, 틀 307 → /simulator, 중계 zip 200.
  이 저장소 `public/` 의 틀 + build126 을 iframe 에 넣어 헤드리스 엣지로 실제 XG-SIM 까지 왕복 통과(새 프로필의 첫 방문은 장면이 멈춰 시험 제한을 넘고 두 번째 방문에 통과).
  안내 화면은 1280·390px 폭으로 찍어 띄어쓰기·표 줄바꿈을 고침.
- **미리보기** https://elemaster-l1zup3e5r-leeosans-projects.vercel.app (2026-12-24 02:31 성공, 가지 주소 https://elemaster-git-sim-build126-leeosans-projects.vercel.app) = Vercel 로그인 보호라 Claude 는 못 엶.
  미리보기 주소에서 XG5000 연동까지 보려면 `XgtBridge.json` 의 `allowedOrigins` 에 그 주소를 더해야 함(기본은 `https://elemaster.kr`·`http://localhost:8765` 만).
- **운영 배포(2026-12-24)**: 올리기 전 origin/main = `41642b8`·바뀐 파일 12개 그대로 확인 → 06:22:08 `git push origin d6d33ae:main`(강제 아님) → Vercel Production 성공 06:22:50(배포 주소 elemaster-1bas2vkg2-leeosans-projects.vercel.app).
  로그인 없이 확인: 첫 화면 "데모 build126"·"build124 때 찍은 그림", `/simulator` "데모 · build126 · 2026-12-24", build125 글 0, `build126/Build` 4개·`build125/Build`·`build124/Build`·도면 401, 틀 307 → /simulator,
  중계 zip 200·39,965 B·sha256 이 만든 것과 같음, 다른 페이지들 200·`/silgi` 308·`/api/admin/users` 403·관리자/의견 POST 401. `/api/quiz/pool` 은 첫 두 번 6.5·5.2초 뒤 0.7초(예전 기록과 같은 모양). CSP·Permissions-Policy 헤더 없음.
  **운영 주소의 진짜 페이지에서 이 PC 의 중계까지 연결 확인**(임시 프로필 헤드리스 크롬 158·엣지 158, 가짜 PLC): 차단 → 1006, 허용 → 연결·10번 누름(왕복 중앙값 1.8·1.6ms).
  XG5000 안내 칸은 로그인한 회원에게만 보임(`page.tsx` 의 `userId &&`) → 화면은 사용자가 확인.
- **남은 확인(사용자, 로그인)**: [시뮬레이터 열기] 버전 글 build126 · 예전 저장 칸·실전 기록 · XG5000 칸과 중계 내려받기 · 크롬·엣지 허용 창 [허용] → "시뮬레이터 연결됨" · 콘솔 오류.
- 알려진 것: 중계 코드 서명 없음(SmartScreen "추가 정보 → 실행" 안내로 대신). build126 앱 안의 못 찾음 글은 설정 이름이 틀림("로컬 네트워크", 맞는 것은 크롬 "기기에 있는 앱"·엣지 "디바이스의 앱") → 이 안내 칸에 바르게 적음, 다음 빌드에서 고침.

## 시뮬레이터 build125 + 저장 주소 고정 (2026-12-23, 가지 `sim-build125` = 운영 `cc5095e` + `e4b22d9`, 다른 계정 세션)
- 사용자: build125(관 끝 커넥터) 승인 → 미리보기까지 준비·시험, 운영은 바꾸지 않음. 시뮬레이터 쪽 기록 = `D:\Unity\ElecMasterSim` [[2026-12]] 157절.
- **찾은 것: Unity WebGL 브라우저 저장(PlayerPrefs = 연습 칸 1~5·자동 저장·실전 제출 기록·설정)은 "페이지 폴더 주소"마다 따로**: IndexedDB `/idbfs/<md5("http://127.0.0.1:8765/simulator/build124")>/PlayerPrefs`(로컬에서 해시를 계산해 맞춤).
  그래서 지금까지 방식대로 `/simulator/build125/index.html` 로 옮기면 build124 때 저장이 안 보임(지워지지는 않음).
- **바꾼 것(`e4b22d9`)**: 틀 `public/simulator/build124/index.html` 은 그 자리에 두고 `buildUrl = "../build125/Build"`·글 번호 build125(머리 주석에 이유) · Unity 파일만 `public/simulator/build125/Build/` 4개(파일 주소가 빌드마다 달라 1년 immutable 캐시와 안 섞임) ·
  안 쓰는 `build124/Build` 4개 지움 · `/simulator` = BUILD build125·2026-12-22, `PAGE_DIR = "build124"`(바꾸지 말 것) · 첫 화면 띠 "데모 build125", 위 그림 설명 "(시뮬레이터 build124 때 찍은 그림)"(그림 2장은 build124 화면 그대로).
  **다음 빌드부터**: `public/simulator/buildNNN/Build/` 를 더하고 틀의 buildUrl·글 번호와 page.tsx 의 BUILD·BUILD_DATE 만 바꾼다. 틀 폴더(build124)는 옮기지 않는다. 도면이 바뀌면 `build124/problems/` 를 바꾼다.
- 로컬 시험(사이트 `public/` 을 127.0.0.1:8765 에서 운영과 같은 헤더로, 헤드리스 Edge 임시 프로필, 실행마다 한 명령 안에서 켜고 끔, 8번, 콘솔 오류 0):
  build124 에서 연습 ③·③·③·④·⑤·⑤ 저장 + 실전 제출 1건 →
  (B, 이번 방식) 틀만 새것으로 바꾸고 일반 새로고침 1번 = build125(버전 글 `build125 · aedf094`), 저장 키 11개 바이트까지 같음(다른 것은 Unity 접속 횟수·번호 2개뿐), 목록 ③④⑤·실전 기록 보임, ④ 칸 불러와 ④ 배관 화면 열림. 받은 파일 = 새 index.html + `build125/Build` 4개(build124 파일 0).
  (A) 같은 주소에서 파일만 교체 = 일반 새로고침 2번 모두 build124 그대로(틀만 build125, .br 3개는 1년 캐시) → 강력 새로고침해야 build125 → **섞임**.
  (C) 새 폴더 `/simulator/build125/` = build125 지만 저장 칸 모두 빈 칸·"브라우저 저장 0 KB"(저장 자리가 다른 해시).
- 확인: `tsc` 0 · 바꾼 두 페이지 lint 0 · `next build` 통과 · 로컬 `next start`(127.0.0.1): `/`·`/simulator`·`/login`·`/quiz`·`/cbt/past` 200, 로그인 없이 `build125/Build/*`·`build124/problems/*` 401, 틀 307 → /simulator(회원 잠금 그대로), 글 build125.
- **미리보기** https://elemaster-7idjrzap5-leeosans-projects.vercel.app (가지 주소 https://elemaster-git-sim-build125-leeosans-projects.vercel.app) = Vercel 로그인 보호(302 → vercel.com)라 Claude 는 못 엶(Chrome 확장도 미연결).
  미리보기 안 회원 로그인·`?diag=1` 의 br 세 줄·콘솔은 **사용자 확인**: Vercel 에 로그인한 브라우저로 미리보기 → `/login?next=/simulator` 이메일·비밀번호 로그인 → [시뮬레이터 열기] → 버전 글 build125 → `/simulator?diag=1` "맞음" 세 줄.
  카카오·구글은 Supabase 허용 목록에 미리보기 주소가 없으면 로그인 뒤 elemaster.kr 로 돌아감(Claude 가 응답으로는 판정 못 함). 미리보기 저장은 주소가 달라 운영 저장과 따로.
- 사용자가 미리보기에 로그인해 build125 확인 → "운영 배치 승인".
- **운영 배포(2026-12-23)**: 올리기 전 origin/main = `cc5095e`·`e4b22d9` 부모 = `cc5095e`·바뀐 파일 10개 그대로 확인 → 09:12:57 `git push origin e4b22d9:main`(강제 아님) → Vercel Production 성공 09:13:47(배포 주소 elemaster-bhio14c60-leeosans-projects.vercel.app).
  로그인 없이 확인: 첫 화면 "데모 build125"·"build124 때 찍은 그림", `/simulator` "데모 · build125 · 2026-12-22", 운영 JS `BUILD="build125"`·iframe `/simulator/build124/index.html` ·
  `build125/Build` 4개·`build124/problems`·favicon·옛 `build124/Build` 401, 틀 307 → /simulator ·
  `/`·`/videos`·`/cbt`·`/cbt/past`·`/cbt/popular`·`/cbt/start`·`/quiz`·`/ai-cbt`·`/exam-info`·`/community`·`/login`·`/signup`·`/mypage`·`/admin`·`/electrician`·`/electrician/silgi`·`/tools/karnaugh`·`/sitemap.xml`·`/robots.txt`·`/api/quiz/pool` 200, `/silgi` 308, `/api/admin/op`·`/api/sim-feedback` 401, `/api/admin/users` 403.
  `/api/quiz/pool` 은 새 배포 직후 첫 두 번 7.1·5.6초 → 그 뒤 0.8~1.4초(예전 기록과 같음). 되돌리지 않음.
  사용자 확인(2026-12-23, 운영에 로그인): build125 표시 · 예전 저장 · 새 저장 · 커넥터 · diag · 콘솔 맞음. 카카오·구글 로그인 뒤 /simulator 로 돌아오는지는 말 없음.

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

## 2019년 이후 기출 → 새로 쓴 문제 (2026-12-21, 14회차 836문제 모두 저장, 가지 `media-finder`)
- 사용자 승인: 원본(`questions` 2019~2025, 836문제)은 손대지 않음(관리자 전용 그대로) · 원본마다 묻는 개념만 뽑아 문장·상황·수치·보기·오답을 새로 쓴 문제 1개 + 새 풀이 · 원본과 겹침 자동 비교 · 비공개 저장 · 관리자에서 검토·공개 · 한 회차씩.
- 저장: 비어 있고 안 쓰던 표 **`ai_exams_v2`** 를 씀(정책 없음 = 공개 키로 401, 서버 키만. 새 표를 만들려면 SQL 편집기가 필요해서). `generated_by = 'claude-rewrite'` · `set_number` = 연도×100+회차(202578) · `question_order` = 원본 문제 번호 · `verified` = 공개(false = 비공개) · `similarity_score` = 원본과 겹침(0~1).
  모두 지우기(되돌리기) = `delete from public.ai_exams_v2 where generated_by = 'claude-rewrite';`
- 도구: `scripts/rewrite_round.mjs`(dump·check·save·status, AI 호출 없음). 문제는 Claude Code 가 이 대화에서 직접 씀(API 비용 없음). **저장소가 공개라 문제 글은 git 에 넣지 않음**(원본은 DB 에만, 새 문제도 DB 에만).
  검사 = 문장 겹침(숫자를 # 로 바꾼 뒤 세 글자 묶음) 0.5 넘으면·16글자 이상 이어 같으면·같은 보기 2개 이상이면 다시 씀, 다른 기출 2341·다른 새 문제와도 견줌, 계산 문제는 검산식으로 정답 확인·오답이 정답과 같은지 확인.
- 회차를 다시 `save` 하면 그 회차 줄을 통째로 바꾼다(**관리자 화면에서 고친 글도 없어짐**). 공개 표시한 문제가 하나라도 있으면 저장을 거절함.
- **관리자 "🆕 새 문제 검토" 탭** = `src/app/admin/RewriteTab.tsx` + `src/app/api/admin/op/rewrites.ts`(rewrites.rounds·list·save·publish, checkAdmin 뒤 서버 키). 회차 고르기 · 과목·공개 거르기 · 겹침 높은 순 · 원본 나란히 보기 · 고치기(문장을 고치면 겹침 다시 잼) · 한 문제/한 회차 공개 표시.
  보기 그림 칸 `OptCell` 은 `page.tsx` 에서 `OptCell.tsx` 로 옮겨 같이 씀. 탭이 9개라 PC 에서는 두 줄로.
  **공개(`verified`)로 바꾸면 바로 회원 화면 "최신 AI 복원문제" 에 나옴**, 비공개로 되돌리면 바로 빠짐.
- **회원 화면 "최신 AI 복원문제" = `/ai-cbt`** (2026-12-21 사용자가 이름·따로 메뉴로 결정): `src/app/ai-cbt/AiCbt.tsx`(회차 목록·풀기·채점) + `src/app/api/ai-cbt/route.ts`(로그인한 회원만, 서버 키) + `src/lib/ai-cbt.ts`(공개한 것만 읽음). 상단 메뉴·`/cbt/past` 단추·sitemap 에 더함. 머리 띠 폭 6xl→7xl(메뉴 11개).
  화면 글에 "AI 가 새로 쓴 연습 문제, 실제 시험 문제를 그대로 옮긴 것이 아님" 을 적음(회차 이름도 "2025년 제78회 개념").
  `/cbt/start` 를 같이 쓰지 않음: 북마크·오답·신고·풀이가 `questions` 의 id 로 저장되는데 `ai_exams_v2` 의 id 가 겹쳐 엉뚱한 문제에 붙음 → 여기서는 **점수·오답·북마크·신고 저장 없음**(붙이려면 새 표가 필요).
  확인: tsc·lint 0·build 통과 · 운영 DB 에서 3개 공개 → 그 3개만 나옴 → 되돌림(공개 0) · 로컬 화면 PC 1280·모바일 375 두 모드·제출·채점·빈 목록·오류·로그인 풀림(콘솔 오류 0) · 관리자 로그인 흉내로 머리 띠 1280~1920 한 줄. 실제 로그인 세션으로는 안 해 봄.
- 확인: `tsc` 0·lint 오류 0·`next build` 통과 · 실제 서버 코드로 836문제 모두 원본과 이어짐·잘못된 값 막힘·겹침 셈이 도구와 같음(28/28)·한 문제 고치기/공개 → 되돌림(표 앞뒤 같음) · 로컬 next start + 헤드리스 Edge PC 1280·모바일 375(콘솔 오류 0). 새 문제의 내용은 Claude 가 쓰고 검산식·겹침 검사만 거침 → **사람 검토 전**.
- **운영 배포 `a08f643`**(2026-12-21): 로그인 없이 확인 = `/admin` JS 에 새 탭 있음 · `rewrites.*` 네 작업 모두 401 · 주요 화면 6곳 200 · 공개 키로 `ai_exams_v2` 401·2019 이후 원본 0건. 로그인한 관리자 화면은 사용자가 확인. 되돌리기 = Vercel Instant Rollback 으로 `01642ef`(새 문제 검토 탭만 빠짐, DB 그대로).
- **운영 배포 `b21f48f`**(2026-12-21): 로그인 없이 확인 = `/ai-cbt` 200·상단 메뉴·sitemap 에 있음 · `/api/ai-cbt` 401 · 다른 화면 7곳 200. 공개한 문제 0. 되돌리기 = Vercel Instant Rollback 으로 `a08f643`(회원 화면만 빠짐).
- **원본 기출에서 찾은 오류**(관리자 전용이라 회원에겐 안 보임). **2026-12-21 사용자 승인으로 3개 고침**: 2020-68 51번(id 2209)·2019-66 49번(id 2090) = 식 전체에 부정 `( )'` 표시와 설명 한 줄, 2024-75 17번(id 2534) = 단위 [kHz]→[Hz] 와 해설 끝 단위 문장. 정답 번호·보기는 그대로. 2209·2090 의 저장된 AI 풀이(`ai_explanations`)도 고친 식에 맞게 새로 씀(사용자 승인). 고치기 전 글 = `C:\Users\leewj\elemaster-backup\2026-12-21-*.json`(저장소 밖). **나머지 4개도 2026-12-21 사용자 승인으로 고침**(고치기 전 = 같은 폴더 `2026-12-21-four-originals-before.json`):
  2020-67 51번(id 2150, 식의 윗줄 + 보기 ①③)·2023-74 20번(id 2477, 식·맵·해설) = 보기가 같은 옛 문제 2012-52 49번·2015-59 51번의 그림(네 모퉁이 묶음)대로 · 2023-73 20번(id 2597, 보기 ② NAND→AND·해설) = 타임차트와 원래 해설대로 · 2022-71 28번(id 2370, 정답 ②→③) = 전기설비기술기준 제27조 제3항 1/2,000(2018-64 38번도 같은 정답).
  2150·2370 의 저장된 AI 풀이도 새로 씀. **해당 회차의 실제 시험지는 못 봄**(특히 2020-67 51번 보기 순서는 옛 문제 기준). 같은 잘못이던 2024-76 18번(id 2655)도 사용자 승인으로 같은 식·맵·해설로 고침(고치기 전 = `2026-12-21-2024-76-18-before.json`). 찾았을 때의 목록:
  2023-74 20번(정답 C̄D̄ 가 보기에 없음) · 2023-73 20번(타임차트는 AND 인데 보기에 없음) · 2020-68 51번·2019-66 49번(식 전체에 걸린 윗줄이 빠진 듯, 그대로면 ĀB̄ 라 보기에 없음) · 2020-67 51번(네 항이 똑같음 = 윗줄 빠짐) · 2024-75 17번(단위가 [kHz] 가 아니라 [Hz]) · 2022-71 28번(누설전류 한도 기록 정답 1/1000, 규정은 1/2000).
- **그림 문제 84개**(2026-12-21, 사용자 "전체 진행"): 원본이 그림·표를 쓰던 자리의 새 문제를 그림을 읽고 푸는 문제로 바꿈(문제 수 836 그대로, 모두 비공개). 디지털공학 37 · 전기이론 22 · 송배전 9 · 공업경영 8 · 전력전자 7 · 전기기기 1.
  그림은 모두 새로 그린 SVG(시험지 그림을 베끼지 않음) → 저장소 `exam-images/ai-cbt/<짐작 못 할 이름>.svg`. `ai_exams_v2` 에 그림 칸이 없어 **문제 글 마지막 줄에 `![설명](주소)`** 로 붙이고 `src/lib/question-image.ts` 가 나눠 보여 줌(검토 화면에서 문장을 고쳐도 그림은 남음, 겹침 셈에서는 뺌).
  바꾸는 법 = `node scripts/rewrite_round.mjs patch 글파일 [save]`(고른 문제만, **이미 공개한 문제가 있으면 저장 거절**). 그림 만드는 코드·글·SVG = `C:\Users\leewj\elemaster-backup\2026-12-21-figures\`, 바꾸기 전 836줄 = `2026-12-21-ai_exams_v2-before-figures.json`(둘 다 저장소 밖).
  안 바꾼 것: 2019-65 40번(회차가 이미 공개 중) · 2023-73 16번(그림이 필요 없는 문제).
  확인: 논리회로·카르노맵·공정표 등 29개는 그림과 같은 자료로 정답을 계산해 맞춤, 계산 문제는 검산식, 그림 84개는 눈으로 봄 · 저장 뒤 DB 836줄(84 바뀜·752 그대로·공개 60 그대로)·그림 파일 84개 200 · 화면 PC 1280·모바일 375·검토 탭(콘솔 오류 0, 로그인과 서버 응답은 흉내).
- **운영 배포 `b66c787`**(2026-12-21, 그림 문제): 로그인 없이 확인 = `/ai-cbt` 새 JS 에 그림 코드 있음 · 화면 9곳 200 · `/api/ai-cbt`·`rewrites.rounds` 401. 되돌리기 = Vercel Instant Rollback 으로 `b21f48f`(그러면 그림 주소가 글로 보이므로 DB 도 백업으로 되돌려야 함).
- **윗줄 글자**(Ā, B̄): 화면 글꼴에 없어 줄이 옆으로 밀려 보임 → `src/app/components/Bars.tsx` 가 직접 그음(`/ai-cbt`·검토 탭 + 2026-12-21 사용자 승인으로 `/cbt/start`·`/cbt/popular`·`/mypage` 의 문제·보기·해설·AI 풀이·회원 풀이). 문제 글은 그대로, 보이는 것만 바꿈.
  글자마다 따로 긋고(ĀB̄ ≠ AB 전체), 닫는 괄호 뒤 윗줄은 괄호 묶음 전체(두 겹까지), 윗줄 둘은 이중 부정. 확인: DB 의 윗줄 든 칸(문제 215·새 문제 87·AI 풀이 73)에서 글자가 달라진 칸 0, 못 그은 것은 AI 풀이 3칸(r̂·p̂ 같은 다른 부호와 윗줄 설명 글)뿐 · 화면 PC 1280·모바일 375(콘솔 오류 0, 로그인은 흉내·쓰기는 막음).
### 작업 2 완료 확인 (2026-12-22 00:2x, DB·코드·운영을 직접 조회, 고친 것 없음) → **미완료**
- 원본 836 = 완료 836 · 보류 0 · 안 함 0(짝 없는 원본·새 문제 0, 빈 칸 0). 운영 main = `f5ab431`.
- 그림 문제 86 = A(그림 없이 글로) 2 · B(새 SVG) 84 · C 0. A = 2019-65 40번, 2021-70 52번(보기가 기호이던 문제, 그림 후보 목록에서 빠졌음).
  회차별 B: 66회 1 · 67회 7 · 68회 3 · 69회 2 · 70회 2 · 71회 3 · 72회 2 · 73회 10 · 74회 12 · 75회 10 · 76회 9 · 77회 11 · 78회 12. 14회차 모두 글을 다 쓴 뒤에 그림 문제를 다시 훑음.
- 새 문제 836·SVG 84 에 원본 그림 주소·파일 이름·같은 파일·끼워 넣은 그림 0.
- B 84: SVG 없음 0 · 그림 데이터 없음 0(올린 그림 = 데이터로 만든 그림) · 눈으로 안 본 것 0(모아 찍은 판에서 봄, 회원 화면 틀에서 본 것은 몇 개뿐) · **코드 검산 없음 22**(그림 자료로 계산 29 + 검산식 37 − 둘 다 4 = 62 는 다시 돌려 모두 맞음).
  22개 = 67회 17·49·53 · 68회 53 · 66회 52 · 70회 40 · 71회 42 · 73회 15·19 · 74회 13·14·19·36·44 · 75회 2 · 76회 16 · 77회 7·19·24 · 78회 15·17·31. 2026-12-22 에 그림을 보고 하나씩 풀어 정답이 맞음을 확인(코드 검산은 아님).
- **새 문제 836개가 모두 공개 상태**(2026-12-21 18:13 에는 60). Claude 가 켠 기록 없음 → 관리자 화면에서 켠 것으로 보임(사용자 확인 필요).
  2026-12-22 다시 봄: 표에 바뀐 때 칸이 없어 누가·언제는 DB 로 알 수 없음. Claude 의 도구(`scripts/rewrite_round.mjs`)는 비공개(false)로만 넣고 공개된 회차는 건드리지 않음 → 켤 수 있는 길은 관리자 계정의 검토 탭(`rewrites.publish`)이나 Supabase 대시보드뿐.
- 비로그인 실제 요청: 표·뷰 30개 가운데 2019 이후 원본 글·풀이 0, `ai_exams_v2` 401, `/api/ai-cbt`·`rewrites.list` 401. **일반 회원 로그인으로는 안 해 봄**(시험 회원이 없음. DB 정책은 비로그인·회원이 같은 규칙).
- **새는 것 1**: 원본 2025-78 15번 그림 파일이 공개 저장소 `exam-images` 에 있어 로그인 없이 열림. 이 저장소는 파일 목록도 비로그인에 보임.
- 관리자 검토 화면: 원본·새 그림 나란히 있음(운영 배포됨). **"그림 확인 필요" 표시는 없음**.
- 작업서 2부 4번(개념 태그)·3부(빈출 퀴즈)는 **시작 안 함**. 쓸 수 있는 것: `topic_tags` 175(과목 > 단원 > 주제)에 2017 이후 원본 1,018문제가 모두 이어져 있음(2017~2025, 17회차, 2018년은 64회만, 2026년 없음). 새 문제의 `concept_tag` 는 자유 글(812가지)이라 목록 하나로 안 묶임.

### 작업 2 빠진 것 채움 (2026-12-22, 사용자 "알아서 최적으로 진행", **운영 배포 `1703f21`**) → 1부 다시 셈: **완료**(사용자 SQL 하나 남음)
- **새던 원본 그림 막음**(먼저 함): 2019 이후 원본 가운데 그림 파일이 있는 것은 2025-78 15번(id 2832) 하나. 새 비공개 저장소 `exam-images-admin`(공개 주소 없음)으로 옮기고 공개 저장소에서 지움(원본 글·`image_url` 은 그대로).
  백업 `C:\Users\leewj\elemaster-backup\2026-12-22-q2832.PNG`. 비로그인·회원 모두 400, 관리자만 `/api/admin/image?f=q2832.PNG`(회원 403·비로그인 401).
  화면 `src/app/components/OrigImg.tsx` = 공개 주소가 안 열리면 관리자 경로로 다시 엶(검토 탭·관리자 문제 편집·신고·`/cbt/start`). `src/lib/private-image.ts`. 2019 이후 문제에 새로 올리는 그림은 처음부터 비공개(`/api/admin/upload`).
- **찾은 것(새로)**: 그림 저장소 `exam-images` 는 **비로그인이 올리기·덮어쓰기·지우기**가 됨(시험 파일 하나로 확인 → 지움). 12월 이후 바뀐 파일 = Claude 가 올린 ai-cbt 84개뿐(손댄 흔적 없음).
  한 것: 파일 381개 백업(`elemaster-backup\2026-12-22-exam-images\`) · 올릴 수 있는 종류를 PNG·JPG·GIF·WebP 5MB 로 제한(HTML 등 막힘, 서버 키로). **덮어쓰기·지우기를 막는 것은 SQL = `docs/db/2026-12-22-storage-exam-images.sql`(사용자가 SQL 편집기에서 실행함 2026-12-22: 1단계 미리 보기 → 2단계 "Run and enable RLS"(백업 표에도 RLS) → 3단계 0줄)**.
  실행 뒤 운영 시험(Claude, 기존 그림은 읽기만 — 서버 키로 올린 시험 파일에만 덮어쓰기·지우기 시도) 16가지 모두 맞음: 비로그인·임시 회원 모두 새 파일 올리기 400·덮어쓰기 400·목록 0개·지우기 0개·시험 파일 내용 그대로 · 공개 주소로 새 문제 그림·원본 그림 200 · 서버 키 올리기·지우기 됨(관리자 올리기 경로). 시험 파일 0·임시 회원 지움·ai-cbt 그림 84 그대로. 스크립트 = scratchpad `stor_after.mjs`(저장소 밖).
  문제 저장 도구(`scripts/rewrite_round.mjs patch`)는 SVG 를 올리는 동안만 SVG 를 허용했다가 되돌림.
- **그림 문제 22개 코드 검산**: `elemaster-backup\2026-12-21-figures\check22.mjs` = 실제로 올라간 SVG 를 읽어 회로 연결(접점·다이오드·CMOS·4단자)·표·곡선·기호를 뽑고 정답만 맞고 오답 셋은 틀림을 계산 + DB 정답 글·올린 파일이 그림 자료와 같음. **22/22 맞음**.
  검산이 제대로 잡는지: 그림을 일부러 틀리게 바꾼 13가지(접점 a↔b·선 끊기·표 값·다이오드 뒤집기 등) 모두 잡음(`MUT=1`).
- **"그림 확인 필요" 표시**(검토 탭): 그림이 붙은 문제에 표시·"그림 확인 필요만" 거르기·[그림 확인함]/[그림 다시 확인]·회차 칸과 머리에 남은 수. 기록 = 비공개 저장소 `review/fig-ok/<문제 id>-<그림 주소 해시>.json`(문제마다 파일 하나, 그림이 바뀌면 다시 필요).
  **고친 것(2026-12-22)**: 처음에는 JSON 한 개(`review/figure-checks.json`)를 읽고 고쳐 썼는데, 저장소 CDN 이 읽기를 옛것으로 돌려줘(cf-cache-status HIT, `?t=` 붙여도 같음) 잇달아 누르면 앞의 확인이 지워짐(84개를 잇달아 표시 → 5개만 남음). 파일 목록(list)은 DB 에서 바로 읽으므로 문제마다 파일로 바꿈. 운영 저장소 시험: 84개 잇달아 → 확인 필요 0·파일 84 · 끄고 켜기 · 예전 그림 기록은 무시되고 켤 때 지워짐. 검토 화면 시험(모바일·PC) 앞과 같음, 콘솔 오류 0.
  **84개 확인함(Claude, 2026-12-22, 사용자가 맡김)**: 원본(글·보기·정답, 원본 그림이 있는 것은 2025-78 15번 하나 = 로컬 백업)과 새 문제(올라간 그림·보기·정답·풀이)를 4개씩 21장에 나란히 찍어 하나씩 봄. 84개 모두 그림이 새 문제 글·정답과 맞고, 글자 읽힘·잘림 없음, 원본과 같은 개념. 브리지 정류(2024-76 27번)는 SVG 를 직접 읽어 다이오드 방향·교류 입력 자리까지 확인. 검토 탭에서 [그림 다시 확인]으로 되돌릴 수 있음.
  참고: 개념 태그가 원본 연결을 따라 대충 맞는 것 몇 개(예: 블록선도 2020-67 12번 = "테브난·노턴 정리", 콘덴서 2020-67 1번 = "저항의 직렬·병렬 연결") — 목록에 제어공학 단원이 없음.
- **개념 태그**: 태그 목록 하나 = `topic_tags`(과목 > 단원 > 주제, 175). 새 문제 836개의 `concept_tag` 를 그 원본에 이어진 주제(question_topics) 가운데 새 문제 글과 맞는 말이 가장 많은 것(같으면 관련도 높은 것)으로 바꿈 → 836/836 목록 안, 쓴 주제 126.
  예전 자유 글 = `elemaster-backup\2026-12-22-concept_tag-before.json`. 검토 탭 개념 칸은 목록에서 고르기, 서버·도구가 목록 밖 글은 거절. 회원 화면은 "단원 > 주제".
  주의: 원본의 주제 연결은 예전에 AI 가 붙인 것이라 몇몇은 대충 맞음(예: 측정 오차율 → 안전관리). 원본 연결은 고치지 않음.
- **일반 회원 실제 요청**(운영, 임시 회원 만들고 → 시험 → 지움, 남은 줄 0): 표·뷰 30개에서 2019 이후 원본 0줄·`ai_exams_v2` 403·인기 함수 0줄 · `/api/ai-cbt` = 공개한 새 문제 836만, 비공개 0, 원본 문장 0, 칸은 문제·보기·정답·풀이·개념뿐 · 관리자 작업·그림·올리기 403.
  참고: 2018 이전 공개 문제 134개가 2019 이후 문제 112개와 문장이 같음(같은 문제가 다시 나온 기출) — 새는 것이 아니라 공개 범위의 성질.
- 확인: `tsc` 0·바꾼 파일 lint 오류 0·`next build` 통과 · 실제 서버 코드로 개념·그림 확인 작업(막힘 5가지, 표 앞뒤 같음) · 화면 PC 1280·모바일 375(콘솔 오류 0, 로그인·저장은 흉내) · 운영 = 화면 10곳 200·관리자 JS 에 새 코드·비로그인 401.
  되돌리기 = Vercel Instant Rollback 으로 `f5ab431`(그러면 2025-78 15번 원본 그림은 관리자에게도 안 보임, DB·저장소 그대로).
- **1부 다시 셈(채운 뒤)**: 원본 836 = 완료 836·보류 0·안 함 0 · 그림 86 = A 2·B 84·C 0 · 원본 그림 주소·파일 0 · B 84 의 SVG 없음 0·그림 자료 없음 0·**코드 검산 안 함 0**(검산식 37 + 그림 자료 29 − 둘 다 4 + 새 검산 22)·눈으로 안 본 것 0 · 비공개 새 문제 0(836 모두 공개, 사용자가 검토 탭에서 켠 것으로 봄) · 검토 화면 "그림 확인 필요" 있음·운영 배포.

- 저작권(2026-12-21 사용자 질문): 시험문제도 표현에 창작성이 있으면 저작물(대법원 97도2227). 원본 2341문제의 출처는 기록에 없음. 사용자 판단 = 다른 CBT 도 하므로 문제없다고 봄, 공개 범위(2018년까지)는 그대로.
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

## 빈출 퀴즈 (작업 3, 2026-12-22, 가지 `quiz` `8f59283` = `39bf25e` + 이 일, **운영 배포함(사용자 맡김)·회원 기록 표 SQL 실행함(사용자)**)
- 화면 `/quiz`(`src/app/quiz/Quiz.tsx`): 과목(전체/7과목, 고른 것 기억) → 한 문제씩 문제·보기 → 보기 고르기 또는 [답 보기] → 정답·풀이 → [모름 다음 묶음][애매 1일 뒤][알았음 3·7·14·30일 뒤] → 5문제 뒤 맞은 수·틀린 문제(답 보기만 한 것 포함) → [다음 5문제].
  문제마다 "단원 > 주제 · 2017~2025년 n회 출제"(빠진 해가 없으면 "최근 10년 n회 출제"), 복습·새 문제·다시 보기 표시. 공개 문제가 없으면 "준비하고 있습니다", 5개보다 적으면 있는 만큼. AI 호출 없음.
  연결: 과년도 기출 탭 줄 [빈출 퀴즈] · `/ai-cbt` 안내 글 · 사이트맵. 상단 메뉴에는 안 넣음(11개라 꽉 참).
- 고르기·복습 규칙 `src/lib/quiz.ts`(순수 함수): 때가 된 복습 먼저 많아야 3(모름 먼저, 오래 기다린 것) → 새 문제는 개념을 (출제 수+1) 무게로 뽑고 그 개념에서 한 문제 → 모자라면 복습 → 그래도 모자라면 푼 지 오래된 문제. 묶음 안 개념은 될 수 있으면 겹치지 않게(개념이 5개보다 적을 때만 겹침).
- 자료 `src/lib/quiz-server.ts` + `/api/quiz/pool`(번호·과목·개념 번호와 개념별 출제 수만, 문제 글 없음) · `/api/quiz/questions?ids=`(많아야 5, 공개한 claude-rewrite 만, 칸 = 문제·보기·정답·풀이·과목·개념) · `?preview=1` 은 관리자만(아니면 403).
  원본(questions)은 출제 수 셀 때 번호·연도·회차만 읽고 글·그림은 읽지도 돌려주지도 않음.
- 빈도: 2017년 이후 원본 1,018문제(기능장 필기, 안 쓰는 문제 뺌)에 이어진 태그(`question_topics`, 원본과 다른 표 — 원본은 안 고침)를 개념마다 셈(10분 기억). 합 2,332 · 175개 가운데 0회 31 · 새 문제가 쓰는 개념 126개는 모두 1회 이상.
  **센 해 = 2017~2025**(DB 에 2026년 없음). DB 의 연도 표시: 2016년 = 60·61회, 2017년 = 62·63회, 2018년 = 64회, 2019년부터 해마다 2회. 한 해 2회 규칙이면 61회는 2017년·63회는 2018년이어야 해서 2016~2018 연도 표시가 한 칸씩 밀렸을 수 있음 → DB 연도대로 셈(61회 빠짐), 원본은 안 고침.
  상위 20: 저압 배선방법 75 · 선로정수 69 · RLC 회로 해석 57 · 동기발전기의 원리 55 · 3상 유도전동기의 원리 50 · 불 대수 기본 정리 48 · 저압 전로의 절연저항 46 · 변압기의 원리와 권수비 45 · 송전선로의 특성 45 · 직류전동기의 종류와 특성 42 · 고압 가공전선로 42 · 기본 논리게이트 42 · 사이리스터(SCR) 특성 41 · GTO/IGBT/MOSFET 비교 41 · 옴의 법칙과 전력 38 · 저항의 직렬·병렬 연결 38 · 간선·분기회로 설계 38 · 인덕턴스와 자기에너지 37 · 유도전동기의 토크 특성 34 · 전자유도(패러데이 법칙) 33.
- 기록: 회원 = 표 `quiz_reviews`(`docs/db/2026-12-22-quiz-reviews.sql`, **운영에 아직 없음**) · 서버는 세션에서 꺼낸 사용자만 씀(본문의 user_id 무시) + RLS 자기 줄만 · 표가 없거나 저장 실패면 브라우저(localStorage)에 적고 알림. 비회원 = 브라우저.
  `src/lib/quiz-records.ts`(읽기·쓰기), `/api/quiz/records`(로그인만, 아니면 401).
- **비로그인에게도 엶**(2026-12-22 사용자가 맡김 → 작업서대로): 공개한 새 문제 836개가 로그인 없이 5개씩 열림(`/ai-cbt` 는 회원 전용). 회원 전용으로 바꾸려면 `/api/quiz/pool`·`questions` 에 로그인 검사 한 줄씩.
- 시험(모두 맞음):
  - 규칙(`npx tsx`): 복습 간격 3→7→14→30→30, 모름·애매 뒤 알았음은 다시 3일 · 가중치 4만 번 = 첫 문제 개념 비율이 (출제 수+1) 비율과 표준편차 2.5배 안 · 무작위 기록 3,000 묶음에서 같은 문제 0·개념 겹침 0·모자람 0 · 묶음 구성(복습 3+새 2, 새 문제 없으면 복습 5, 다 없으면 오래된 것 5, 모름은 바로 다음 묶음 맨 앞, 애매는 1일 뒤).
  - 거름(가짜 DB, 공개·비공개·다른 출처 섞음): 비로그인 = 공개만, 미리 보기 = 비공개 포함, 다른 출처는 언제나 빠짐 · 원본 번호·겹침 값 칸 안 읽음 · 잘못된 번호 거절.
  - SQL(로컬 Postgres PGlite 에 ① 을 그대로): 남의 줄 읽기·넣기·고치기·옮기기·지우기 막힘 · 비로그인 모두 막힘 · TRUNCATE 막힘(Supabase 기본 권한까지 거둠) · 문제·회원 지우면 기록도 지움 · ② 확인 쿼리 기대대로. 기록 코드도 이 DB 로: 표 없을 때 available:false, 남의 uid 를 넘겨도 RLS 가 막음.
    이 시험에서 찾아 고친 것: "표 없음" 판단이 표 이름만 보고 RLS 거절·외래 키 오류까지 "표 없음"으로 봄 → 코드(PGRST205·42P01)로만.
  - 실제 서버(로컬 next start + 운영 DB 읽기, 비로그인 + 임시 회원 → 지움·남은 줄 0): 목록 = 공개 836·문제 글 없음 · 내용 836/836 비공개 0·원본(2017 이후) 문장 0·원본 그림 주소 0 · 미리 보기 403(비로그인·회원) · 기록 401(비로그인), 회원은 available:false(표 없음) · 잘못된 번호 400. 목록 처음 1.5초·그다음 0.1초.
  - **표 실행 뒤 운영 시험(2026-12-22, elemaster.kr, 임시 회원 A·B → 둘 다 지움·남은 줄 0·quiz_reviews 0줄)** 21가지 모두 맞음: 비로그인 = 사이트 401·DB 직접 읽기·넣기(공개 키) 401 · 회원 = available:true·계정 저장, 알았음 3일→7일·모름 바로·애매 1일, 다시 읽어도 그대로, 잘못된 표시·없는 문제 400 · B 는 A 의 기록을 사이트로도 DB 직접(B 토큰)으로도 못 읽고(0개) 못 넣고(403) 못 고치고(0개) 못 지움(0개), 자기 줄을 A 이름으로 바꾸기 403, 서버 키로 본 A 3줄 그대로. 시험 스크립트 = scratchpad `rec_prod.mjs`(저장소 밖).
  - 화면(헤드리스 Edge, 모바일 375·PC 1280, 각 30가지, 콘솔 오류 0): 풀기·답 보기·결과·다음 묶음(모름 문제가 맨 앞 복습)·과목·빈 목록·3문제·관리자 미리 보기(응답만 흉내)·계정 기록(응답만 흉내, 보내는 값에 user_id 없음)·저장 실패 알림·가로 넘침 없음.
    어두운 화면: 사이트에 어두운 테마가 없어 시스템 어두운 설정에서도 밝은 종이색 그대로(글·카드 색 같음) · 휴대폰 브라우저의 "웹 페이지도 어둡게"(강제)에서 글·보기·풀이·그림 문제 모두 읽힘(그림은 흰 바탕 유지).
  - `tsc` 0 · 새 파일 lint 0 · `next build` 통과 · 미리보기 배포됨(로그인 보호 302) · 운영 `/quiz` 404(안 올라감).
- **운영 확인(2026-12-22 08:27 배포 `cc5095e`)**: 화면 8곳·`/api/quiz/pool` 200 · 사이트맵에 `/quiz` · 관리자 작업 비로그인 401 · 운영에 실제 요청(비로그인 + 임시 회원 → 지움·남은 줄 0) 23가지 모두 맞음(공개 836만·비공개 0·원본 문장 0·원본 그림 0·미리 보기 403·기록 401/표 없음). 응답 = 목록 0.7~1.5초(처음 한 번 6.3초), 내용 1.1초. 옛 그림 확인 JSON 지움(Claude 가 만든 것, 5줄), 새 기록 파일 84.
- **운영에 올린 방법(2026-12-22)**: ① Supabase SQL Editor 에 `docs/db/2026-12-22-quiz-reviews.sql` 의 ① 실행 → ② 로 확인(rls true·정책 4·authenticated = DELETE,INSERT,SELECT,UPDATE·anon 없음). ② `git push origin quiz:main`(빨리감기: main `1703f21` ← `39bf25e` ← `8f59283` ← 기록). 순서는 바꿔도 됨(표가 없으면 회원도 브라우저에 적음).
  되돌리기 = Vercel Instant Rollback 으로 `1703f21` · 표는 `drop table public.quiz_reviews;`(기록 지워짐).

## 자료 관리: 새 영상 찾기·끊긴 영상 점검 (2026-12-21, 가지 `media-finder` = `media-videos` + 이 일)
- 사용자 승인(운영 배포까지): YouTube Data API 로 주제별 최근 후보 → 퍼가기 되는 것만 `media_links` 에 비공개로 + "새로 n개" · 지워졌거나 퍼가기 막힌 영상 숨김 · AI 호출 없음 · 키는 서버 환경변수.
- 파일: `src/app/api/admin/op/media-find.ts`(media.findNew·media.checkLinks) · `src/app/admin/MediaFind.tsx`(두 칸) · `MediaTab.tsx` 단추 두 개·"이번에 찾은 것만 보기" · `media.ts` 도우미 내보내기. DB 모양은 그대로.
- **찾기**: 주제 하나씩 부름(화면이 차례로, 멈추기·이어서). 주제 하나 = search.list 1번(**기본 하루 100번**, 태평양 자정 = 한국 오후 4~5시에 다시 채워짐) + videos.list 1번(따로 하루 10,000). 주제 175개라 "영상 없는 주제"(지금 49) 또는 과목(25씩)으로 고름.
  거르기 = 퍼가기·공개·한국 차단·나이 제한·생방송·3분 이하(쇼츠)·제목/설명에 주제 말 없음. 주제마다 많아야 3개. 목록에 이미 있는 영상(비공개도)은 다시 안 넣음 → **버릴 영상은 지우지 말고 비공개로**.
- **점검**: 키 있으면 videos.list(50개씩), 없으면 유튜브 oEmbed. 끊긴 것은 두 번 확인 → 공개 끔 + 설명 앞 `[끊김 날짜: 까닭]`, 살아나면 표시만 지움(공개는 사람이). 절반 넘게 끊겼다고 나오면 아무것도 안 바꾸고 멈춤.
- 확인: `tsc` 0·새 lint 0·`next build` 통과. 실제 서버 코드로 가짜 유튜브 응답 시험(거르기·키 없음·키 틀림·할당량·모두 끊김) · 실제 영상 183개 oEmbed 점검 2.8초 = 끊긴 것 0 ·
  운영 DB 에 시험 한 줄 넣기 → 숨김 → 살아남 → 지움(앞뒤 219줄 같음). 화면 = 로컬 next start + 헤드리스 Edge(두 칸, 콘솔 오류 0). **진짜 키 넣음(2026-12-21, 사용자가 로그인 승인)**: 구글 클라우드에 새 프로젝트 `elemaster-youtube`, 키는 YouTube Data API v3 전용, Vercel 운영 환경에 비밀 값으로 저장 → 같은 버전 `179963f` 재배포.
  진짜 키 시험(DB 저장은 막음): 주제 3개에서 후보 8개, 짧은 영상·주제 밖 거름, 끊긴 영상 점검 183개 중 0개. 관리자 화면에서 누르는 것은 사용자가 확인.
- **키 넣기(사용자)**: ① console.cloud.google.com 에서 프로젝트 고르기(없으면 만들기) ② "API 및 서비스 → 라이브러리" 에서 **YouTube Data API v3** 사용 설정 ③ "사용자 인증 정보 → 사용자 인증 정보 만들기 → API 키" ④ 만든 키 → "API 제한사항" 을 YouTube Data API v3 하나로(애플리케이션 제한은 없음으로: Vercel 서버는 주소가 바뀜)
  ⑤ Vercel → 프로젝트 elemaster → Settings → Environment Variables → 이름 `YOUTUBE_API_KEY`, 값 = 키, Production 체크 → Save ⑥ Deployments → 맨 위 배포 ⋯ → Redeploy(환경변수는 새 배포부터). 키를 채팅·git 에 붙이지 않기.

### 새 자료 찾기 넓힘: 쇼츠·영어·그림·인스타, 자동 주제 배치 (2026-12-21 사용자 요청, **운영 배포 `f5ab431`**: 새 JS·화면 9곳 200·로그인 없이 401 확인, 되돌리기 = Instant Rollback 으로 `179963f`)
- **유튜브 쇼츠·영어**: `media.findNew` 에 kind(video·short)·lang(ko·en). 세로인지는 쇼츠 주소의 oEmbed 비율로 봄. 영어 검색말·맞는 말 = `src/lib/topic-english.ts`(158주제). **국내 규정(KEC) 주제 17개는 영어로 안 찾음**(외국 숫자가 시험과 다름).
- **그림**: 위키미디어 공용. 관리자 브라우저가 찾고(`src/app/admin/commons.ts`, 키 없음) 서버 `media.addImages` 가 거름: CC BY·BY-SA·CC0·퍼블릭 도메인만, 다른 나라 말 판·거의 같은 그림 빼고, 사진은 주제마다 한 장까지.
  provider = `image`, 만든 이·라이선스 = source(비울 수 없음), 원본 쪽 = url, 그림은 위키미디어 주소 그대로. **DB 에 허용 값 하나를 더해야 함** = `docs/db/2026-12-21-media-links-image.sql`(2026-12-21 사용자가 실행함).
- **인스타그램**: 자동 검색 못 함(공식 해시태그 검색 = 비즈니스 계정 + 메타 앱 심사 + 7일에 해시태그 30개, 작성자도 안 줌. 긁어 오기는 안 함). 주제마다 인스타 검색을 열어 주고 링크를 붙이면 그 주제에 비공개로.
- **자동 주제 배치**: `src/lib/topic-match.ts`(AI 없음, 낱말 세기). 찾던 주제보다 2배 넘게 잘 맞는 주제가 있으면 옮기고 설명에 적음. 여러 줄 넣기도 대상을 비우면 자동. 사람이 배치한 219개와 견줌(제목만) = 그대로 161·옮김 28·안 맞음 30, 글만 보고 고른 157 가운데 같은 주제 120(나머지는 대개 옆 주제).
- 회원 화면: 해설 아래·`/videos` 에 그림 카드(누르면 크게, 출처·"원본·저작권 보기").
- 확인: tsc 0·바꾼 파일 lint 0·build 통과 · 가짜 유튜브 응답으로 서버 작업 · 진짜 위키미디어 6주제 → 13개 · 화면 PC 1280·모바일 375(콘솔 오류 0, 로그인 흉내·저장 막음) · DB 219줄 그대로. **쇼츠·영어는 진짜 키로 안 해 봄**.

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
- [x] `YOUTUBE_API_KEY` 만들어 Vercel 에 넣고 재배포 (2026-12-21) · [ ] 관리자 자료 관리에서 [새 영상 찾기] 한 번 (사용자)
- [x] 새 자료 찾기 넓힘(쇼츠·영어·그림·인스타·자동 배치) 운영 배포 `f5ab431` (2026-12-21) · [x] `docs/db/2026-12-21-media-links-image.sql` 실행(사용자, 22:40쯤. 그림 줄 넣고 지우기로 확인) · 유튜브 찾기는 진짜 키로 됨(2026-12-21 밤 자료 219 → 336개, 그 가운데 공개 294·비공개 42) · [ ] 그림 찾기는 아직 넣은 것 없음(사용자)
- [x] 2019년 이후 기출 → 새로 쓴 문제 836개 비공개 저장 + 관리자 "🆕 새 문제 검토" 탭 (2026-12-21)
- [x] 회원 화면 "최신 AI 복원문제" `/ai-cbt` (2026-12-21)
- [x] 그림 문제 84개로 바꿈 + 검토·회원 화면에 그림 (2026-12-21)
- [x] 작업 2 빠진 것 채움: 원본 그림 1장 막음·22개 코드 검산·"그림 확인 필요"·개념 태그·회원 시험 (2026-12-22, 운영 `1703f21`)
- [x] `docs/db/2026-12-22-storage-exam-images.sql` 실행 (사용자, 2026-12-22) → 운영 시험 맞음(Claude): 비로그인·회원 올리기·덮어쓰기·지우기·목록 막힘, 그림 보기·관리자 올리기 그대로
- [x] 검토 탭 그림 문제 84개 확인함 (Claude, 2026-12-22, 사용자가 맡김) · 그림 확인 기록이 지워지던 것 고침
- [x] 빈출 퀴즈 `/quiz` (가지 `quiz` `8f59283`, 2026-12-22) · 시험·미리보기까지
- [x] 빈출 퀴즈 운영 배포 (2026-12-22, 비로그인에게도 엶 = 작업서대로) · [x] `docs/db/2026-12-22-quiz-reviews.sql` 실행 (사용자, 2026-12-22) → 회원 기록 계정 저장 운영 시험 맞음(Claude). 실행 전에 회원이 브라우저에 쌓은 기록은 계정으로 안 옮김
- [ ] (발견) DB 연도·회차 표시가 2006~2017년에서 한 칸 밀림: DB 는 2006 = 40·41회 … 2016 = 60·61회, 2017 = 62·63회, 2018 = 64회만, 2019 = 65·66회부터 맞음. 밖의 자료로는 61회 = 2017년 3~4월, 62회 = 2017년 7월, 63회 = 2018년 3월 31일(기능장은 종목 공통 회차) → 2006~2017 의 연도나 회차 가운데 하나가 틀림(DB 만으로는 어느 쪽인지 모름, 원래 시험지와 견줘야 함). 원본은 안 고침. 공개 범위(2018년까지)에는 영향 없음. 고칠지 결정 (사용자)
- [ ] 새 문제 검토 → 공개 (사용자, 2019-65회 60문제는 공개됨). 공개한 것이 없으면 `/ai-cbt` 는 "아직 올린 문제가 없습니다"
- [x] 원본 기출 오류 3문제 고침 (2026-12-21) · [x] 나머지 4문제도 고침 (2026-12-21)
- [x] 2024-76 18번(id 2655) = 2023-74 20번과 같은 잘못 고침 (2026-12-21)
- [x] 2020-68 51번·2019-66 49번의 저장된 AI 풀이 새로 씀 (2026-12-21)
- [x] 기존 문제 화면의 윗줄 글자 밀림(공개 문제 25개) 고침 (2026-12-21) · 운영 배포 `179963f` 확인(네 화면 새 코드·화면 9곳 200), 되돌리기 = Instant Rollback 으로 `b66c787`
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
