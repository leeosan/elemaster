import type { ReactNode } from "react"
import Link from "next/link"
import { withNext } from "@/lib/next-path"

// XG5000 연동 (시뮬레이터 build126~, ElecMasterSim Docs/design/xg5000.md): 회원 PC 의 중계 프로그램 XgtBridge.exe 가
// 시뮬레이터(브라우저, ws://127.0.0.1:47004) ⇄ XG5000 시뮬레이터(127.0.0.1:4840 입력·2004 출력) 를 잇는다. 내려받기 파일은 public/simulator/xgtbridge/ (로그인한 회원만, src/proxy.ts).
// 자리 = 소개 화면의 "PC 크롬·엣지 권장" 줄 아래(2026-12-24 사용자). 비회원에게도 보이고 내려받기만 로그인해야 한다. 한 줄씩만 차지하게 해 [시뮬레이터 열기] 가 첫 화면 밖으로 밀리지 않게 한다.
// [PLC 연결] 버튼(⑦ 단계 탭 오른쪽)과 가려져도 연결 유지는 build128~(127 은 올리지 않음). 버튼 글·색 = 앱 Game/PlcLinkButton.cs (바뀌면 아래 XGT_BUTTON 도).
// 0.2.0~ 스위치 입력 = P0000~ (실물 단자와 같은 자리, M 은 래더 몫). 0.1.0 은 M0100~ 이었다. 새 판은 새 이름의 zip 으로 더한다(같은 주소에 덮어쓰지 않음).
// 중계는 Origin 이 글자 그대로 https://elemaster.kr 인 페이지만 받는다(미리보기 주소에서는 XgtBridge.json 에 더해야 연결됨).
const XGT_VERSION = "0.2.0"
const XGT_ZIP = `/simulator/xgtbridge/XgtBridge-${XGT_VERSION}.zip`
const XGT_ZIP_KB = 54
// XG5000 은 LS ELECTRIC 프로그램(무료)이라 파일을 올리지 않고 공식 내려받기 화면으로 보낸다(2026-12-24 사용자). 회원이 아니어도 보인다.
// 주소에 /kr/ko/ 가 꼭 있어야 한다: 검색에 나오는 /product/document/2201 은 404. 그 화면은 가장 새 판을 먼저 보이고 [버전] 칸에서 다른 판을 고른다(그날 4.83, 4.82 를 고르면 4.82.1).
// 판 조건: 시뮬레이터의 이더넷 통신은 4.76 에서 들어갔다(LS ELECTRIC 판 기록) → 4.75 이하는 연결 안 됨. 연결을 확인한 판이 바뀌면 아래 두 값을 고친다.
const XG5000_URL = "https://sol.ls-electric.com/kr/ko/dlcenter/document/2201"
const XG5000_OK = "4.82.1"
const XG5000_PICK = "4.82"
const XGT_IO: [string, string, string][] = [
  ["PB_A", "P00", "P0000"], ["PB_B", "P01", "P0001"], ["PB_C", "P02", "P0002"],
  ["SS_A", "P03", "P0003"], ["SS_B", "P04", "P0004"], ["SS_C", "P05", "P0005"],
  ["PL_A", "P40", "P0040"], ["PL_B", "P41", "P0041"], ["PL_C", "P42", "P0042"], ["PL_D", "P43", "P0043"], ["PL_E", "P44", "P0044"],
]
// 버튼 바탕색은 앱과 같은 값(흰 글)
const XGT_BUTTON: [string, string, string][] = [
  ["PLC 연결", "#24364F", "꺼져 있음. 누르면 연결합니다."],
  ["연결 중...", "#24364F", "XgtBridge 에 붙는 중입니다. 브라우저가 \"이 기기의 다른 앱 및 서비스에 액세스\"를 물으면 [허용] 을 누릅니다."],
  ["PLC 연결됨", "#2C7642", "XG5000 래더로 동작합니다. 차단기를 올리고 스위치를 누르면 래더대로 램프가 켜집니다. 버튼을 다시 누르면 끕니다."],
  ["XgtBridge 확인", "#C8372D", "XgtBridge.exe 가 꺼져 있습니다. 켜면 저절로 연결됩니다."],
  ["XG5000 확인", "#C8372D", "XG5000 시뮬레이터가 꺼져 있거나 RUN 이 아닙니다. XG5000 이 4.75 이하여도 이렇게 나옵니다."],
  ["다시 연결", "#C8372D", "다른 탭이 연결을 가져갔습니다. 누르면 이 탭으로 가져옵니다."],
]
const XGT_LADDER = [
  "P0000 ─┤ ├────────────────( P0040 )   PB_A 를 누르는 동안 PL_A",
  "P0001 ─┤ ├─┬─ P0002 ─┤/├──( P0041 )   PB_B 로 PL_B 켜고(자기유지) PB_C 로 끔",
  "P0041 ─┤ ├─┘",
  "P0003 ─┤ ├────────────────( P0043 )   SS_A 를 켜면 PL_D",
].join("\n")

/** member: undefined = 로그인 확인 중, false = 비회원 */
export default function Xg5000Guide({ member }: { member: boolean | undefined }) {
  return (
    <section id="xg5000" aria-labelledby="xg5000-title" className="mt-3 text-[14px]">
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <h2 id="xg5000-title" className="text-[15px] font-bold">PLC 연결 가능 · XG5000 시뮬레이터 (선택)</h2>
        <p className="text-muted">직접 짠 래더로 PLC 를 돌려 볼 수 있습니다. 배선 연습만 하면 받지 않아도 됩니다.</p>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {member ? (
          <a href={XGT_ZIP} download className="px-3 py-1 rounded border border-wood text-ink bg-paper font-semibold tabular">
            연동 프로그램 내려받기 · XgtBridge {XGT_VERSION} · {XGT_ZIP_KB}KB
          </a>
        ) : (
          <span className="px-3 py-1 rounded border border-line text-muted">
            {member === undefined ? "로그인 확인 중…" : (
              <><Link href={withNext("/login", "/simulator")} className="text-rust font-semibold underline underline-offset-2">로그인</Link>하면 받을 수 있습니다</>
            )}
          </span>
        )}
        <p>압축 풀기(설치 없음) → XgtBridge.exe 켜기 → XG5000 시뮬레이터 RUN → ⑦ 시운전 탭의 [PLC 연결]</p>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <a href={XG5000_URL} target="_blank" rel="noopener noreferrer" title="LS ELECTRIC 공식 사이트가 새 탭에서 열립니다"
          className="px-3 py-1 rounded border border-wood text-ink bg-paper font-semibold tabular">
          XG5000 내려받기 · LS ELECTRIC 공식 사이트 <span aria-hidden="true">↗</span>
        </a>
        <p>무료 · 약 870MB · 열린 화면의 [버전] 에서 <b>{XG5000_PICK}</b> 를 고릅니다(연결을 확인한 {XG5000_OK}). 4.75 이하는 연결되지 않습니다.</p>
      </div>

      <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
        <Fold title="Windows 경고창이 뜰 때">
          <p>
            아직 코드 서명이 없는 프로그램이라 처음 켤 때 &quot;Windows의 PC 보호&quot; 창이 뜰 수 있습니다.
            이 페이지에서 받은 XgtBridge.exe 가 맞으면 [추가 정보] → [실행] 을 누릅니다.
          </p>
          <p className="mt-1.5">
            <b>백신이나 Windows 보안은 끄지 마세요.</b>{" "}그래도 막히면 실행하지 말고 아래 [의견 보내기] 로 알려 주세요.
          </p>
          <p className="mt-1.5 text-muted">
            XgtBridge 가 하는 일: 이 PC(127.0.0.1) 안에서만 열리고 elemaster.kr 페이지와 이 PC 의 시험 주소(localhost:8765)만 받습니다.
            XG5000 시뮬레이터에는 입력 단자 P0000~P000F 쓰기와 P0040~P004F 읽기만 하고, 실물 PLC·다른 PC 에는 접속하지 않습니다.
            탭을 닫거나 새로 고치거나 연결을 끄거나 XgtBridge 를 닫으면 입력을 모두 끕니다.
          </p>
        </Fold>

        <Fold title="버튼 색의 뜻">
          <p>⑦ 시운전 탭 오른쪽에 있고, 판에 PLC 가 있을 때 보입니다.</p>
          <ul className="mt-2 space-y-1.5">
            {XGT_BUTTON.map(b => (
              <li key={b[0]} className="flex items-baseline gap-2.5">
                <span className="w-[116px] shrink-0 rounded px-2 py-0.5 text-center text-[13px] font-semibold text-white" style={{ background: b[1] }}>{b[0]}</span>
                <span>{b[2]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-muted">연결은 저장되지 않아 시뮬레이터를 다시 열면 꺼져 있습니다.</p>
        </Fold>

        <Fold title="연결이 안 될 때">
          <ul className="list-disc pl-5 space-y-1">
            <li>[XgtBridge 확인]: XgtBridge.exe 가 켜져 있는지 보고, 켜져 있으면 주소창 왼쪽 사이트 정보 → 사이트 설정에서 &quot;기기에 있는 앱&quot;(엣지는 &quot;디바이스의 앱&quot;)을 허용으로 바꾼 뒤 새로 고칩니다(&quot;로컬 네트워크&quot; 항목은 다른 것이라 허용해도 풀리지 않습니다).</li>
            <li>[XG5000 확인]: XG5000 에서 시뮬레이터를 켜고 RUN 합니다. 켰는데도 XgtBridge 창에 &quot;포트 2004 를 연 프로그램이 없음&quot; 이 남으면 XG5000 정보 창에서 판을 봅니다. 4.75 이하는 시뮬레이터에 통신 기능이 없어 연결되지 않으니 위에서 {XG5000_OK} 을 받아 바꿉니다. 다른 글이 나오면 그 이유를 봅니다. OPC-UA 포트 이야기면 XG5000 프로젝트 창에서 프로젝트를 오른쪽 클릭 → [시뮬레이터] - [옵션] 의 OPC-UA 포트와 XgtBridge.json 의 opcuaPort 를 같게 맞춥니다.</li>
            <li>스위치를 눌러도 래더의 P0000 이 안 바뀜: XgtBridge 창의 &quot;입력 %PW0&quot; 줄이 바뀌는지 봅니다. 바뀌는데 래더만 그대로면 래더에 P0000~ 을 덮어쓰는 줄이 없는지, 안 바뀌면 차단기를 올렸는지와 스위치 배선을 봅니다.</li>
            <li>[다시 연결]: 탭 하나만 연결됩니다. 쓸 탭에서 [다시 연결] 을 누릅니다.</li>
            <li>램프가 안 켜지고 PLC 의 ERR 등이 켜짐: XG5000 시뮬레이터 출력을 1초 넘게 받지 못한 것입니다. XgtBridge 창의 상태를 봅니다.</li>
            <li>창이 가려지거나 최소화돼도 연결과 스위치 상태는 그대로이고, 다시 보이면 램프가 그때의 출력으로 바로 맞춰집니다. 가려진 동안 시뮬레이터 화면은 1초에 한 번쯤 느리게 도니, 램프와 래더 모니터를 같이 보려면 두 창을 나란히 놓습니다.</li>
            <li>가려진 동안 탭에 스피커 표시가 보이는 것은 정상입니다. 브라우저가 가려진 탭을 뒤로 미루지 않게 들리지 않는 소리를 내는 것이고, 다시 보이면 그칩니다.</li>
          </ul>
        </Fold>

        <Fold title="입력·출력 주소">
          <p>
            <b>스위치 입력은 P0000 부터</b>: 시뮬레이터 P00 = P0000, P01 = P0001 … P0B = P000B. 출력은 P0040 … P0047 = 시뮬레이터 P40 … P47.
            M 영역은 건드리지 않으니 래더에서 자유롭게 씁니다.
          </p>
          <p className="mt-1.5">
            XG5000 {XG5000_OK} 에서 확인했고, CPU 는 XBC-DR20SU 를 권합니다. 입력이 12개인 기종(XBC-DR20SU 등)은 P0000~P000B 까지만 됩니다.
          </p>
          <p className="mt-3 font-semibold">공개문제 기준 결선 (1~10번 같음)</p>
          <p className="text-muted">입출력 칸은 내 배선대로 바뀝니다. ⑦ 오른쪽 &quot;PLC 입출력 할당&quot; 표와 내 배선을 보고 같은 규칙(P0n → P000n, P4n → P004n)으로 바꿔 씁니다.</p>
          <div className="mt-2 overflow-x-auto">
            <table className="border-collapse tabular whitespace-nowrap">
              <thead>
                <tr className="text-muted">
                  <th className="border border-line px-2 py-1 text-left font-semibold">신호</th>
                  {XGT_IO.map(r => <th key={r[0]} className="border border-line px-2 py-1 font-semibold">{r[0]}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-line px-2 py-1 text-muted">시뮬레이터 단자</td>
                  {XGT_IO.map(r => <td key={r[0]} className="border border-line px-2 py-1 text-center">{r[1]}</td>)}
                </tr>
                <tr>
                  <td className="border border-line px-2 py-1 text-muted">래더 주소</td>
                  {XGT_IO.map(r => <td key={r[0]} className="border border-line px-2 py-1 text-center font-semibold">{r[2]}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-semibold">예제 래더 (연동 확인용, 문제의 답이 아님)</p>
          <pre className="mt-1 overflow-x-auto bg-white border border-line rounded px-3 py-2 text-[13px] leading-snug" style={{ fontFamily: 'Consolas, "Malgun Gothic", monospace' }}>{XGT_LADDER}</pre>
        </Fold>

        <Fold title="0.1.0 쓰던 분">
          <p>
            위에서 {XGT_VERSION} 을 새로 받아 주세요. 0.1.0 은 스위치를 M0100~ 으로 보냈고 0.2.0 은 P0000~ 으로 바로 보냅니다.
            래더의 입력을 P 로 고치고, <b>MOV M0010 P0000</b>{" "}줄을 넣었다면 지웁니다(남겨 두면 스위치 입력을 덮어씁니다).
          </p>
        </Fold>
      </div>
    </section>
  )
}

/** 닫혀 있으면 제목만 옆으로 나란히, 열면 한 줄 전체를 쓴다. */
function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="min-w-0 open:basis-full">
      <summary className="cursor-pointer select-none font-semibold">{title}</summary>
      <div className="mt-1.5 mb-1 border border-line bg-paper rounded px-4 py-3 leading-relaxed">{children}</div>
    </details>
  )
}
