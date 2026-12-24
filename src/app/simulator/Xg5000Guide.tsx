// XG5000 연동 (시뮬레이터 build126~, ElecMasterSim Docs/design/xg5000.md): 회원 PC 의 중계 프로그램 XgtBridge.exe 가
// 시뮬레이터(브라우저, ws://127.0.0.1:47004) ⇄ XG5000 시뮬레이터(127.0.0.1:4840 입력·2004 출력) 를 잇는다. 내려받기 파일은 public/simulator/xgtbridge/ (회원 검사 밖, 작은 도구).
// [PLC 연결] 버튼(⑦ 단계 탭 오른쪽)과 가려져도 연결 유지는 build127~. 버튼 글·색 = 앱 Game/PlcLinkButton.cs (바뀌면 아래 XGT_BUTTON 도).
// 0.2.0~ 스위치 입력 = P0000~ (실물 단자와 같은 자리, M 은 래더 몫). 0.1.0 은 M0100~ 이었다. 새 판은 새 이름의 zip 으로 더한다(같은 주소에 덮어쓰지 않음).
// 중계는 Origin 이 글자 그대로 https://elemaster.kr 인 페이지만 받는다(미리보기 주소에서는 XgtBridge.json 에 더해야 연결됨).
const XGT_VERSION = "0.2.0"
const XGT_ZIP = `/simulator/xgtbridge/XgtBridge-${XGT_VERSION}.zip`
const XGT_ZIP_KB = 54
const XGT_IO: [string, string, string][] = [
  ["PB_A", "P00", "P0000"], ["PB_B", "P01", "P0001"], ["PB_C", "P02", "P0002"],
  ["SS_A", "P03", "P0003"], ["SS_B", "P04", "P0004"], ["SS_C", "P05", "P0005"],
  ["PL_A", "P40", "P0040"], ["PL_B", "P41", "P0041"], ["PL_C", "P42", "P0042"], ["PL_D", "P43", "P0043"], ["PL_E", "P44", "P0044"],
]
// 버튼 바탕색은 앱과 같은 값(흰 글)
const XGT_BUTTON: [string, string, string][] = [
  ["PLC 연결", "#24364F", "꺼져 있음. 누르면 연결합니다."],
  ["연결 중...", "#24364F", "중계 프로그램에 붙는 중입니다."],
  ["PLC 연결됨", "#2C7642", "XG5000 래더로 동작합니다. 누르면 끕니다."],
  ["XgtBridge 확인", "#C8372D", "XgtBridge.exe 가 꺼져 있습니다. 켜면 저절로 연결됩니다."],
  ["XG5000 확인", "#C8372D", "XG5000 시뮬레이터가 꺼져 있거나 RUN 이 아닙니다."],
  ["다시 연결", "#C8372D", "다른 탭이 연결을 가져갔습니다. 누르면 이 탭으로 가져옵니다."],
]
const XGT_LADDER = [
  "P0000 ─┤ ├────────────────( P0040 )   PB_A 를 누르는 동안 PL_A",
  "P0001 ─┤ ├─┬─ P0002 ─┤/├──( P0041 )   PB_B 로 PL_B 켜고(자기유지) PB_C 로 끔",
  "P0041 ─┤ ├─┘",
  "P0003 ─┤ ├────────────────( P0043 )   SS_A 를 켜면 PL_D",
].join("\n")

export default function Xg5000Guide() {
  return (
    <details id="xg5000" className="mt-8 border border-line bg-paper rounded px-5 py-4">
      <summary className="cursor-pointer select-none">
        <span className="text-[18px] font-bold">XG5000 연동 (베타)</span>
        <span className="ml-2 text-[14px] text-muted">PLC 를 내 PC 의 XG5000 시뮬레이터 래더로 돌리기</span>
      </summary>
      <div className="mt-3 text-[15px] leading-relaxed">
        <p>
          시뮬레이터의 PLC(XBC-DR20SU)를 내장 니모닉 대신 <b>이 PC 의 XG5000 시뮬레이터</b>에서 도는 래더로 움직입니다.
          Windows 10·11 PC, 크롬 또는 엣지, LS ELECTRIC XG5000(4.82.1 에서 확인)이 필요합니다.
        </p>
        <ol className="mt-3 list-decimal pl-5 space-y-1.5">
          <li>
            <a href={XGT_ZIP} download className="text-rust font-semibold underline underline-offset-2">XgtBridge {XGT_VERSION} 내려받기</a>
            <span className="text-muted tabular"> (zip {XGT_ZIP_KB}KB, 설치 없음)</span> → 압축을 풀고 <b>XgtBridge.exe</b>{" "}실행.
            처음에 &quot;Windows의 PC 보호&quot; 창이 뜨면 [추가 정보] → [실행] (아직 코드 서명이 없어 뜹니다).
          </li>
          <li>
            XG5000 에서 래더를 씁니다(CPU 는 XBC-DR20SU 권장). <b>스위치 입력은 P0000 부터</b>: 시뮬레이터 P00 = P0000, P01 = P0001 … P0B = P000B.
            입력이 12개인 기종(XBC-DR20SU 등)은 P0000~P000B 까지만 됩니다.
            출력은 P0040 … P0047 = 시뮬레이터 P40 … P47. M 영역은 건드리지 않으니 래더에서 자유롭게 씁니다.
          </li>
          <li>XG5000 에서 시뮬레이터를 켜고 RUN.</li>
          <li>
            위 시뮬레이터의 <b>⑦ 시운전 탭 오른쪽의 [PLC 연결]</b> 을 누릅니다(판에 PLC 가 있을 때 보입니다).
            브라우저가 &quot;이 기기의 다른 앱 및 서비스에 액세스&quot;를 물으면 [허용]. 버튼이 초록 [PLC 연결됨] 이 되면 준비 끝입니다.
          </li>
          <li>차단기를 올리고 스위치를 누르면 XG5000 래더대로 램프가 켜집니다.</li>
        </ol>

        <p className="mt-4 font-semibold">버튼 색과 글</p>
        <ul className="mt-1.5 space-y-1.5 text-[14px]">
          {XGT_BUTTON.map(b => (
            <li key={b[0]} className="flex items-baseline gap-2.5">
              <span className="w-[116px] shrink-0 rounded px-2 py-0.5 text-center text-[13px] font-semibold text-white" style={{ background: b[1] }}>{b[0]}</span>
              <span>{b[2]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[14px]">
          <b>XgtBridge 0.1.0 을 받은 분</b>: 위에서 0.2.0 을 새로 받아 주세요. 0.1.0 은 스위치를 M0100~ 으로 보냈고 0.2.0 은 P0000~ 으로 바로 보냅니다.
          래더의 입력을 P 로 고치고, <b>MOV M0010 P0000</b>{" "}줄을 넣었다면 지웁니다(남겨 두면 스위치 입력을 덮어씁니다).
        </p>

        <p className="mt-4 font-semibold">주소 표 · 공개문제 1번 기준 결선</p>
        <p className="text-[14px] text-muted">입출력 칸은 내 배선대로 바뀝니다. ⑦ 오른쪽 &quot;PLC 입출력 할당&quot; 표와 내 배선을 보고 같은 규칙(P0n → P000n, P4n → P004n)으로 바꿔 씁니다.</p>
        <div className="mt-2 overflow-x-auto">
          <table className="text-[14px] border-collapse tabular whitespace-nowrap">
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

        <p className="mt-4 font-semibold">예제 래더 (연동 확인용, 문제의 답이 아님)</p>
        <pre className="mt-1 overflow-x-auto bg-white border border-line rounded px-3 py-2 text-[13px] leading-snug" style={{ fontFamily: 'Consolas, "Malgun Gothic", monospace' }}>{XGT_LADDER}</pre>

        <p className="mt-4 font-semibold">안 될 때</p>
        <ul className="mt-1 list-disc pl-5 space-y-1 text-[14px]">
          <li>[XgtBridge 확인]: XgtBridge.exe 가 켜져 있는지 보고, 켜져 있으면 주소창 왼쪽 사이트 정보 → 사이트 설정에서 &quot;기기에 있는 앱&quot;(엣지는 &quot;디바이스의 앱&quot;)을 허용으로 바꾼 뒤 새로 고칩니다(&quot;로컬 네트워크&quot; 항목은 다른 것이라 허용해도 풀리지 않습니다).</li>
          <li>[XG5000 확인]: XG5000 에서 시뮬레이터를 켜고 RUN 합니다. 켜져 있으면 XgtBridge 창의 XG-SIM 줄에 나온 이유를 봅니다. OPC-UA 포트 이야기면 XG5000 프로젝트 창에서 프로젝트를 오른쪽 클릭 → [시뮬레이터] - [옵션] 의 OPC-UA 포트와 XgtBridge.json 의 opcuaPort 를 같게 맞춥니다.</li>
          <li>스위치를 눌러도 래더의 P0000 이 안 바뀜: XgtBridge 창의 &quot;입력 %PW0&quot; 줄이 바뀌는지 봅니다. 바뀌는데 래더만 그대로면 래더에 P0000~ 을 덮어쓰는 줄이 없는지, 안 바뀌면 차단기를 올렸는지와 스위치 배선을 봅니다.</li>
          <li>[다시 연결]: 중계는 탭 하나만 받습니다. 쓸 탭에서 [다시 연결] 을 누릅니다.</li>
          <li>램프가 안 켜지고 PLC 의 ERR 등이 켜짐: XG5000 시뮬레이터 출력을 1초 넘게 받지 못한 것입니다. XgtBridge 창의 상태를 봅니다.</li>
        </ul>

        <p className="mt-4 text-[14px]">
          <b>창이 가려져도 됩니다</b>: XG5000 창이 시뮬레이터를 다 덮거나 브라우저를 최소화해도 연결과 스위치 상태는 그대로이고, 다시 보이면 램프가 그때의 출력으로 바로 맞춰집니다.
          가려진 동안 시뮬레이터 화면 자체는 1초에 한 번쯤(5분 뒤에는 1분에 한 번) 느리게 돕니다. 램프와 래더 모니터를 같이 보려면 두 창을 나란히 놓습니다.
        </p>

        <p className="mt-4 text-[14px] text-muted">
          안전: 중계는 이 PC(127.0.0.1) 안에서만 열리고 elemaster.kr 페이지와 이 PC 의 시험 주소(localhost:8765)만 받습니다. XG5000 시뮬레이터에는 입력 단자 P0000~P000F 쓰기와 P0040~P004F 읽기만 하고,
          실물 PLC·다른 PC 에는 접속하지 않습니다. 탭을 닫거나 새로 고치거나 연결을 끄거나 중계 창을 닫으면 입력을 0 으로 돌립니다.
          연동은 저장되지 않아 시뮬레이터를 다시 열면 꺼져 있습니다.
        </p>
      </div>
    </details>
  )
}
