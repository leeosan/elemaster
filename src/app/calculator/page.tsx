import Link from "next/link"
import { BASICS, CALC_TYPES } from "@/lib/calculator"
import { CALC_KINDS } from "@/lib/calculator-links"
import Keys, { Screen } from "./Keys"

// 공학용계산기 fx-991CW (2027-01-02 lee): 예전 기종(EX) 키 안내를 공식 설명서대로 바로잡고, 계산 문제 입력 유형을 더함. 글은 lib/calculator.ts.
const CARD = "mt-4 rounded border border-line bg-paper p-4 sm:p-5 scroll-mt-20"
const H2 = "text-[20px] font-bold leading-snug"
const MANUAL = "https://support.casio.com/global/ko/calc/manual/fx-570CW_991CW_ko/"

export default function CalculatorPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pt-5 pb-10 text-[16px] leading-[1.7]">
      <h1 className="text-[24px] font-bold leading-snug">공학용계산기 누르는 법</h1>
      <p className="mt-1 text-[15px] text-muted">카시오 fx-991CW 기준입니다. 예전 기종(EX, ES)은 키 자리와 메뉴가 다릅니다.</p>

      <nav aria-label="입력 유형" className="mt-4 flex flex-wrap gap-2">
        {CALC_TYPES.map((t) => <a key={t.kind} href={`#${t.kind}`} className="inline-flex min-h-11 items-center rounded border border-wood px-3 text-[15px] font-semibold hover:bg-paper">{CALC_KINDS[t.kind]}</a>)}
        <a href="#reset" className="inline-flex min-h-11 items-center rounded bg-wood px-3 text-[15px] font-semibold text-onwood hover:brightness-125">시험장 초기화</a>
      </nav>

      <section className={CARD}>
        <h2 className={H2}>그림 보는 법</h2>
        <ul className="mt-2 space-y-3 text-[15px]">
          <li><Keys keys="S7" /><p className="mt-1">굵은 화살표가 그려진 키가 SHIFT입니다. SHIFT를 누른 다음 7을 누르면 키 위의 작은 글자(π)가 들어갑니다.</p></li>
          <li><Keys keys="HOME SETTINGS CATALOG VARIABLE" /><p className="mt-1">이 키들은 실제로 글자 없이 기호만 그려져 있어 옆에 이름을 적었습니다.</p></li>
          <li><Keys keys="[Polar_Coord]" /><p className="mt-1">테두리만 있는 칸은 계산기 화면의 메뉴입니다. 화살표로 고르고 OK를 누릅니다.</p></li>
          <li>초록 칸은 계산기 화면입니다. 여기서는 분수를 / 로 적었지만 실제 화면에는 위아래로 나옵니다.</li>
        </ul>
      </section>

      {CALC_TYPES.map((t, i) => (
        <section key={t.kind} id={t.kind} className={CARD}>
          <h2 className={H2}>{i + 1}. {CALC_KINDS[t.kind]}</h2>
          <p className="text-[15px] text-muted">{t.when}</p>
          <p className="mt-3 font-semibold">{t.q}</p>
          <p className="mt-2 rounded bg-blue-50 px-3 py-2 font-semibold">{t.formula}</p>
          <div className="mt-4">
            <p className="mb-1.5 text-[15px] font-semibold">앱 고르기</p>
            <Keys keys={`HOME [${t.app}]`} />
          </div>
          {t.runs.map((r) => (
            <div key={r.label} className="mt-4">
              <p className="mb-1.5 text-[15px] font-semibold">{r.label}</p>
              <Keys keys={r.keys} />
              <Screen lines={r.screen} />
            </div>
          ))}
          <p className="mt-3">답: <b>{t.answer}</b></p>
          <h3 className="mt-3 text-[15px] font-bold text-rust">자주 하는 실수</h3>
          <ul className="list-disc space-y-1 pl-5 text-[15px]">{t.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
        </section>
      ))}

      <section id="reset" className={CARD}>
        <h2 className={H2}>시험장 초기화와 그다음 설정</h2>
        <p className="mt-2">카시오 FX-901~999는 기능장 시험에서 쓸 수 있는 기종이고, <b>초기화한 다음</b> 써야 합니다.</p>
        <p className="mt-3 mb-1.5 text-[15px] font-semibold">초기화하기</p>
        <Keys keys="HOME [Calculate] SETTINGS [Reset] [Initialize_All] [Yes]" />
        <p className="mt-2 text-[15px]">HOME 화면에서 바로 SETTINGS를 누르면 다른 안내 화면이 나옵니다. 앱을 하나 연 다음 누르세요. 저장한 값과 설정이 모두 지워집니다.</p>
        <p className="mt-4 text-[15px] font-semibold">그대로 두면 되는 것</p>
        <p className="text-[15px]">각도 단위는 초기화하면 도(Degree)로 돌아옵니다. 이 쪽의 입력법은 모두 초기화한 그대로의 설정에 맞췄습니다.</p>
        <p className="mt-4 mb-1.5 text-[15px] font-semibold">바꾸면 편한 것 1: 답을 늘 소수로</p>
        <Keys keys="SETTINGS [Calc_Settings] [Input/Output] [MathI/DecimalO]" />
        <p className="mt-4 mb-1.5 text-[15px] font-semibold">바꾸면 편한 것 2: 복소수 답을 늘 크기와 각도로</p>
        <Keys keys="SETTINGS [Calc_Settings] [Complex_Result] [r∠θ]" />
        <p className="mt-4 mb-1.5 text-[15px] font-semibold">저장한 값만 지우기</p>
        <Keys keys="SETTINGS [Reset] [Variable_Memory] [Yes]" />
      </section>

      <section className={CARD}>
        <h2 className={H2}>자주 쓰는 키 자리</h2>
        <dl className="mt-1">
          {BASICS.map(([what, keys, note]) => (
            <div key={what} className="border-b border-line py-3 last:border-0 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-3">
              <dt className="mb-1.5 text-[15px] font-semibold">{what}</dt>
              <dd><Keys keys={keys} />{note && <p className="mt-1 text-[14px] text-muted">{note}</p>}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-6 text-[15px]">
        <p>원리부터 알고 싶으면 <Link href="/principles" className="text-rust underline">3분 원리</Link>에서 계산 문제를 풀어 보세요.</p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <a href={MANUAL} target="_blank" rel="noopener noreferrer" className="text-rust underline">카시오 공식 설명서</a>
          <a href="https://www.youtube.com/results?search_query=fx-991CW+전기기사+사용법" target="_blank" rel="noopener noreferrer" className="text-rust underline">유튜브에서 사용법 찾기</a>
          <a href="https://prod.danawa.com/info/?pcode=18963035" target="_blank" rel="noopener noreferrer" className="text-rust underline">계산기 가격 보기</a>
        </p>
      </section>
    </main>
  )
}
