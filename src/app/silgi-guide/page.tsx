import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import SimVideoLink, { SwitchVideoLink } from "@/app/components/SimVideoLink"

// 전기기능장 실기 안내 (2026-12-24, 글은 lee 검토). 시험 정보는 아래 SOURCES 의 큐넷 페이지에서 확인한 것만 적는다.
// 필답형·작업형의 시간 나눔과 배점, 실격 기준은 큐넷 페이지에서 확인하지 못해 적지 않았다. 고치면 CHECKED 날짜도 바꾼다.
const CHECKED = "2026년 12월 24일"

export const metadata = pageMeta({
  path: "/silgi-guide",
  title: "전기기능장 실기 안내: 시험 구성·준비물·시뮬레이션 연습법 | EleMaster",
  description: "전기기능장 실기는 PLC 프로그램과 전기공사 과제로 치릅니다. 큐넷에서 확인한 시험 구성과 준비물, 공개문제를 시뮬레이션으로 연습하는 7단계, 자주 하는 결선 실수를 정리했습니다.",
  type: "article",
})

const SOURCES = [
  { href: "https://q-net.or.kr/crf005.do?gId=&gSite=Q&id=crf00503s02&jmCd=3380&jmInfoDivCcd=B0", label: "큐넷 전기기능장 종목별 상세정보", what: "시험 과목, 검정방법, 시간, 합격기준, 보호구, 과제 공개 범위" },
  { href: "https://www.q-net.or.kr/cst006.do?id=cst00602&gSite=Q&gId=&brdId=Q006&code=1204&artlSeq=5208378", label: "큐넷 자료실 [공개문제] 전기기능장(제2과제)", what: "공개문제 파일과 적용 회차" },
  { href: "https://www.q-net.or.kr/rcv013.do?id=rcv01314&gSite=Q&gId=&JM_CD=3380&JM_FLD_NM=%EC%A0%84%EA%B8%B0%EA%B8%B0%EB%8A%A5%EC%9E%A5&SELFLD_CD=00&SERIES_CD=02&IMPL_ID=PL2025569008&sel_yy=2025&hh=77&gyul=02", label: "큐넷 전기기능장 수험자 지참 준비물", what: "PLC·노트북 규격, 쓸 수 없는 공구" },
]

const FACTS: [string, string][] = [
  ["실기 과목", "전기에 관한 실무"],
  ["검정방법", "복합형, 6시간 30분 정도"],
  ["합격기준", "100점 만점에 60점 이상"],
  ["제1과제", "PLC 프로그램 (문제를 공개하지 않음)"],
  ["제2과제", "전기공사 (공개문제 있음, 일부 바뀔 수 있음)"],
  ["보호구", "면장갑, 운동화"],
]

const PRACTICE: { t: string; d: string }[] = [
  { t: "제어판 스케치", d: "도면의 기구 배치를 보고 기준선을 먼저 긋습니다. 소켓의 핀 수와 좌우 차례를 소리 내어 확인하고 붙이면 뒤에서 다시 떼는 일이 줄어듭니다." },
  { t: "넘버링", d: "배선 전에 단자대 칸마다 들어올 선을 적습니다. 외부 기구로 나가는 선과 주회로를 묶음으로 나누면 관마다 필요한 가닥 수도 같이 셀 수 있습니다." },
  { t: "소켓 배선", d: "시퀀스도에 접점의 핀 번호를 모두 적은 뒤 시작합니다. 한 줄을 이을 때마다 도면에 표시하고, 주회로와 제어회로를 섞지 않고 나눠서 끝냅니다." },
  { t: "배관", d: "제어판 가운데를 기준으로 치수를 잡습니다. 관 종류를 먼저 확인하고 긴 관부터 놓은 다음 새들과 박스를 답니다." },
  { t: "외부 기구 결선", d: "박스 하나를 끝내고 다음 박스로 갑니다. 박스 안 점퍼를 먼저 잇고 단자대로 가는 선을 나중에 이으면 빠진 공통선을 찾기 쉽습니다." },
  { t: "본체 결합", d: "본체를 꽂기 전에 소켓 상태에서 벨테스터로 회로를 확인합니다. 타이머의 설정 시간도 이때 맞춥니다." },
  { t: "시운전", d: "문제지의 동작 사항을 위에서부터 한 줄씩 눌러 봅니다. 틀린 동작이 나오면 그 줄의 코일부터 전원 쪽으로 거슬러 올라가며 찾습니다." },
]

// see = 도움 영상에서 그 증상이 나오는 장면
const MISTAKES: { t: string; d: string; see?: { what: string; at: string } }[] = [
  { t: "a접점과 b접점을 바꿔 이음", d: "정지 버튼, 인터록, EOCR 트립 접점을 특히 살펴봅니다. 핀 번호를 시퀀스도에 적어 두고 대조합니다.",
    see: { what: "셀렉터 스위치에서 둘이 바뀌면 어떻게 되는지는", at: "0:51" } },
  { t: "타이머의 한시 접점과 순시 접점을 헷갈림", d: "시간이 지나기 전에 바로 동작하면 순시 접점에 물렸는지 봅니다." },
  { t: "공통선 한 가닥이 빠짐", d: "램프나 버튼 여러 개가 한꺼번에 동작하지 않으면 각각의 선보다 공통선을 먼저 봅니다.",
    see: { what: "셀렉터 스위치의 공통선이 빠졌을 때 나오는 증상은", at: "1:29" } },
  { t: "PLC 출력 공통(COM)을 일부만 이음", d: "출력 단자가 여러 COM 으로 나뉜 기종은 쓰는 출력이 속한 COM 마다 전원이 필요합니다." },
  { t: "단자대 칸이 한 칸씩 밀림", d: "넘버링과 외부 결선의 칸 번호가 어긋난 경우입니다. 박스 하나를 끝낼 때마다 양 끝 번호를 맞춰 봅니다." },
  { t: "주회로 상 순서가 바뀜", d: "세 가닥이 모두 이어져 있어도 순서가 바뀌면 전동기가 반대로 돕니다. 색과 단자 기호를 함께 확인합니다." },
]

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mt-12 border-b-2 border-wood pb-2 text-[22px] font-bold">{children}</h2>
const A = "text-rust font-semibold underline underline-offset-2"

export default function SilgiGuidePage() {
  return (
    <main className="min-h-screen bg-board text-ink">
      <article className="mx-auto max-w-3xl px-4 py-10 text-[16px] leading-[1.75]">
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-tight">전기기능장 실기 안내</h1>
        <p className="mt-4">
          전기기능장 실기는 PLC 프로그램을 짜는 제1과제와, 도면대로 제어판과 배관을 완성하는 제2과제 전기공사로 나뉩니다.
          제2과제는 큐넷에 문제가 공개돼 있어 미리 연습할 수 있습니다. 이 글은 시험 구성과 준비물, 공개문제를 연습하는 순서를 정리한 것입니다.
          공개문제를 시뮬레이터로 연습하는 모습은 <SimVideoLink />에서 볼 수 있습니다.
        </p>
        <p className="mt-2 text-[14px] text-muted">시험 정보 확인: {CHECKED}, 큐넷. 접수 전에 해당 회차 공고를 꼭 다시 확인하세요.</p>

        <H2>시험 구성</H2>
        <div className="mt-4 overflow-x-auto rounded border border-line bg-paper">
          <table className="w-full text-[15px]">
            <tbody>
              {FACTS.map(([k, v]) => (
                <tr key={k} className="border-b border-line last:border-0">
                  <th scope="row" className="w-28 whitespace-nowrap px-4 py-2.5 text-left font-semibold">{k}</th>
                  <td className="px-4 py-2.5">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4">
          큐넷은 보호구 착용과 정리정돈 상태, 안전사항도 채점 대상이 될 수 있다고 안내합니다.
          출제기준은 2026년 12월 31일까지 쓰는 것과 2027년 1월 1일부터 2029년 12월 31일까지 쓰는 것이 따로 올라와 있으니, 2027년에 응시한다면 새 출제기준을 받아 보세요.
        </p>
        <p className="mt-3">
          필답형과 작업형의 시간 배분, 배점, 실격 기준은 위 페이지에서 확인하지 못해 적지 않았습니다. 수험표와 시험 당일 유의사항을 따르면 됩니다.
          원서접수와 시험 날짜는 <Link href="/exam-info" className={A}>시험정보</Link>에 있습니다.
        </p>

        <H2>준비물에서 놓치기 쉬운 것</H2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li><b>PLC</b>는 직접 가져갑니다. 규격은 입력 8점, 출력 6점 이상이고 입출력 각 10점 이상인 제품을 권장합니다.</li>
          <li><b>노트북</b>에 PLC 프로그램을 미리 설치하고 가져갈 PLC 기종과 맞는지 확인합니다. 무선마우스와 무선키보드는 쓸 수 없습니다.</li>
          <li><b>충전드라이버</b>는 쓸 수 있지만 임팩트 드릴, 해머 기능, 유선 드릴은 쓸 수 없습니다.</li>
          <li><b>회로시험기</b>는 벨테스터나 멀티테스터를 가져갑니다. 동작시험 기기는 쓸 수 없고 10V 이하 제품이어야 합니다.</li>
          <li><b>지그</b>처럼 시험에 맞춰 만든 공구는 쓸 수 없습니다.</li>
        </ul>
        <p className="mt-3 text-[14px] text-muted">2025년 제77회로 조회한 목록입니다. 전체 목록과 규격은 큐넷 준비물 페이지에서 응시하는 회차로 확인하세요.</p>

        <H2>제2과제 연습 순서</H2>
        <p className="mt-4">
          아래 순서는 <Link href="/simulator" className={A}>전기기능장 실기 시뮬레이터</Link>의 단계와 같습니다. 시험장에서 꼭 이 순서로 해야 하는 것은 아니고, 연습할 때 나눠서 익히기 좋은 순서입니다.
        </p>
        <ol className="mt-5 space-y-5">
          {PRACTICE.map((p, i) => (
            <li key={p.t}>
              <h3 className="text-[17px] font-bold"><span className="mr-1.5 text-rust">{"①②③④⑤⑥⑦"[i]}</span>{p.t}</h3>
              <p className="mt-1">{p.d}</p>
            </li>
          ))}
        </ol>
        <figure className="mt-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/home/sim_test.webp" width={1200} height={625} loading="lazy" className="block h-auto w-full rounded border border-line"
            alt="전기기능장 실기 시뮬레이터에서 공개문제 1번을 시운전하는 화면" />
          <figcaption className="mt-1.5 text-[13px] text-muted">시뮬레이터에서 공개문제 1번을 시운전하는 화면</figcaption>
        </figure>

        <H2>자주 하는 결선 실수</H2>
        <p className="mt-4">시뮬레이터가 결선과 동작에서 검사하는 항목을 바탕으로 골랐습니다. 공단의 채점기준은 아닙니다.</p>
        <dl className="mt-5 space-y-4">
          {MISTAKES.map((m) => (
            <div key={m.t}>
              <dt className="font-bold">{m.t}</dt>
              <dd className="mt-0.5">{m.d}{m.see && <> {m.see.what} <SwitchVideoLink at={m.see.at} />부터 볼 수 있습니다.</>}</dd>
            </div>
          ))}
        </dl>

        <H2>시뮬레이션으로 먼저 연습하기</H2>
        <p className="mt-4">
          실물 재료로 여러 번 반복하기 어렵다면 순서와 회로는 화면에서 먼저 익힐 수 있습니다.
          <Link href="/simulator" className={A}> 전기기능장 실기 시뮬레이션</Link> 화면에서 공개문제 1~10번을 스케치부터 시운전까지 해 볼 수 있습니다. 어떤 화면인지는 <SimVideoLink />으로 먼저 보세요.
          시운전 단계에서는 <Link href="/simulator#xg5000" className={A}>PLC 연결</Link>도 됩니다. XG5000 시뮬레이터와 이어, 직접 짠 래더를 결선한 판에서 돌려 볼 수 있습니다.
          관을 굽히고 전선 피복을 벗기는 손작업은 시뮬레이터로 익힐 수 없으니 실물 연습을 함께 하세요.
        </p>
        <p className="mt-3">필기가 남았다면 <Link href="/cbt" className={A}>전기기능장 필기 CBT</Link>와 <Link href="/quiz" className={A}>빈출 퀴즈</Link>로 준비할 수 있습니다.</p>

        <H2>확인한 자료</H2>
        <ul className="mt-4 space-y-2 text-[15px]">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className={A}>{s.label}</a>
              <span className="block text-[14px] text-muted">{s.what} ({CHECKED} 확인)</span>
            </li>
          ))}
        </ul>
      </article>
    </main>
  )
}
