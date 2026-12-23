@AGENTS.md

# elemaster.kr 규칙
- **시뮬레이터 틀 주소 `/simulator/build124/`(`public/simulator/build124/index.html`)는 바꾸지 않는다** (2026-12-23 사용자, HANDOFF "시뮬레이터 build125 + 저장 주소 고정"):
  Unity WebGL 브라우저 저장(연습 칸·자동 저장·실전 기록·설정)이 페이지 폴더 주소마다 따로(IndexedDB `/idbfs/<md5(폴더 주소)>`)라 회원들의 저장이 이 주소에 묶여 있다.
- **새 빌드는 Unity 파일만 새 `public/simulator/buildNNN/Build/` 폴더에** 넣고, 틀의 `buildUrl`(`../buildNNN/Build`)·번호 글과 `src/app/simulator/page.tsx` 의 `BUILD`·`BUILD_DATE` 를 바꿔 틀이 그 폴더를 가리키게 한다. `PAGE_DIR` 은 그대로.
  같은 주소에 파일을 덮어쓰지 않는다(`Build/*.br` 은 1년 immutable 캐시라 새로고침해도 옛 파일과 섞임). 도면이 바뀌면 `build124/problems/` 를 바꾼다.
- **운영 배포는 코드 커밋만**: 운영 커밋에서 가지를 만들어 코드만 커밋 → 미리보기 → 승인 뒤 `git push origin <코드 커밋>:main`(강제 푸시 금지). HANDOFF·CLAUDE.md 같은 기록 커밋은 운영 코드와 섞지 않고 그 가지(또는 기록 가지)에 따로 둔다(main 에 올리면 같은 내용으로 다시 배포됨).
