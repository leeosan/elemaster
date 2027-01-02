import Link from "next/link"

// 비회원·검색 로봇에게도 보이는 실기 7단계 설명 (2026-12-24). 내용은 시뮬레이터가 실제로 하는 것만 적는다
// (ElecMasterSim Docs/design/practice-flow.md·grading.md, steps.json).
type Shot = { src: string; w: number; h: number; alt: string; caption: string }
type Step = { title: string; body: string; check: string; shot?: Shot }

const STEPS: Step[] = [
  {
    title: "제어판 스케치",
    body: "빈 제어판에 기준선을 긋고 소켓, 퓨즈홀더, PLC, 단자대를 도면 위치에 붙입니다. 이 단계에서는 본체가 아니라 본체를 꽂을 소켓을 붙입니다.",
    check: "소켓 종류와 줄마다 놓인 차례가 도면과 같은지",
  },
  {
    title: "넘버링",
    body: "제어판 위아래 단자대에 어떤 선이 들어올지 연결 기호를 적습니다. 여기서 정한 칸이 뒤의 소켓 배선과 외부 결선의 기준이 됩니다.",
    check: "주회로 묶음의 상 순서, 빈 칸과 잘못 적은 칸",
  },
  {
    title: "소켓 배선",
    body: "시퀀스도를 보며 소켓, PLC, 단자대 사이를 전선으로 잇습니다. 주회로와 제어회로의 전선 색을 골라 쓰고, PLC 는 전원과 입출력, 공통선까지 잇습니다.",
    check: "빠진 선, 다른 회로로 간 선, PLC 공통선",
    shot: { src: "/images/silgi/panel_wired.webp", w: 675, h: 615, alt: "배선이 끝난 전기기능장 실기 제어판: 위아래 단자대, EOCR, 타이머, PLC, 전자접촉기 4개, 릴레이 4개", caption: "③ 배선과 ⑥ 본체 결합까지 끝난 제어판" },
  },
  {
    title: "배관",
    body: "제어판 바깥 배관판에 PE 전선관, 플렉시블 전선관, 덕트를 치수에 맞춰 놓고 새들로 고정한 뒤 박스와 램프, 버튼, 셀렉터를 답니다.",
    check: "관 종류와 치수, 박스 안 기구의 차례",
    shot: { src: "/images/home/sim_conduit.webp", w: 800, h: 417, alt: "전기기능장 실기 배관 단계 화면: 제어판에서 나가는 전선관 자리와 치수, 박스 자리 표시", caption: "④ 배관 자리와 치수 표시" },
  },
  {
    title: "외부 기구 결선",
    body: "박스 뚜껑을 열어 기구끼리 점퍼를 잇고, 기구의 핀과 제어판 단자대 칸을 연결합니다.",
    check: "단자대 칸 번호, a접점과 b접점, 빠진 점퍼",
    shot: { src: "/images/silgi/field_boxes.webp", w: 285, h: 285, alt: "셀렉터 3개가 달린 박스와 셀렉터·램프가 달린 박스", caption: "⑤ 결선 뒤 뚜껑을 닫은 박스" },
  },
  {
    title: "본체 결합",
    body: "EOCR, 타이머, 전자접촉기, 릴레이 본체를 소켓에 꽂습니다.",
    check: "빠진 본체와 다른 종류를 꽂은 자리",
  },
  {
    title: "시운전·채점",
    body: "전원을 넣기 전에 [기타]의 [벨테스터]로 단자 두 곳을 찍으면 이어졌을 때만 삐 소리를 내며 도통을 알려 줍니다(③·⑤ 배선 중에도 씁니다). 그다음 차단기를 올리고 버튼과 셀렉터를 눌러 동작을 봅니다. 자동 동작 시험은 동작 사항을 한 단계씩 진행하며 기대한 결과와 실제 결과를 나란히 보여 줍니다.",
    check: "켜져야 할 때 꺼진 기기, 꺼져야 할 때 켜진 기기",
    shot: { src: "/images/home/sim_test.webp", w: 1200, h: 625, alt: "전기기능장 실기 시운전 단계의 자동 동작 시험 화면: 기대 결과와 실제 결과 비교", caption: "⑦ 자동 동작 시험" },
  },
]

export default function SilgiSteps() {
  return (
    <section className="bg-board text-ink" aria-labelledby="silgi-steps">
      <div className="max-w-6xl mx-auto px-4 pb-14">
        <h2 id="silgi-steps" className="border-b-2 border-wood pb-2 text-[22px] font-bold">전기기능장 실기 시뮬레이션 7단계</h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed">
          이 시뮬레이터는 실기의 전기공사 과제를 작업 순서대로 나눠, 재료 없이 화면에서 배선하고 동작까지 시험해 보게 합니다. 단계마다 무엇을 하고 무엇을 확인하는지 미리 볼 수 있습니다.
          ①~⑥ 에서 막히면 [이 단계 완성]으로 지금 단계만 기준 결선대로 채울 수 있습니다(직접 한 것은 그대로 두고 틀린 것은 물어본 뒤 바로잡으며, 되돌리기 한 번으로 돌아가고, 채점 결과에 자동 완성 사용으로 남습니다).
          [저장]을 누르면 저장할 이름을 직접 적을 수 있고(한글도 됩니다) [불러오기] 목록에 그 이름으로 남습니다.
          시험 구성과 준비물은 <Link href="/silgi-guide" className="text-rust font-semibold underline underline-offset-2">전기기능장 실기 안내</Link>에 정리했습니다.
          아래 화면은 개발 중에 찍은 것이라 지금 판과 조금 다를 수 있습니다.
        </p>
        <ol className="mt-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid gap-x-8 gap-y-4 border-b border-line py-6 last:border-0 md:grid-cols-2">
              <div className={s.shot ? "" : "md:col-span-2 max-w-3xl"}>
                <h3 className="text-[18px] font-bold"><span className="mr-1.5 text-rust">{"①②③④⑤⑥⑦"[i]}</span>{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed">{s.body}</p>
                <p className="mt-2 text-[14px] text-muted"><b className="font-semibold text-ink">확인할 것</b> {s.check}</p>
              </div>
              {s.shot && (
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.shot.src} width={s.shot.w} height={s.shot.h} alt={s.shot.alt} loading="lazy"
                    className="block h-auto max-h-[320px] w-auto max-w-full rounded border border-line" />
                  <figcaption className="mt-1.5 text-[13px] text-muted">{s.shot.caption}</figcaption>
                </figure>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
