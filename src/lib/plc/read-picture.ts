// 서버 전용: 그림 한 장 → 표(Reading). 2026-12-25 "이미지 → PLC"
//  - 그림은 화면에서 미리 알맞은 크기로 맞춰 온다(긴 변 2576px·4784토큰 안). 그래야 돌려받는 x·y 가 그 그림의 픽셀과 같다.
//  - 답은 정해 둔 형식(json_schema)으로만 받고, 식의 문법은 화면에서 다시 검사한다.
import Anthropic from "@anthropic-ai/sdk"
import { GUIDE } from "./guide"
import { readAnswer, ReadError } from "./reading"
import type { Reading } from "./program"

export const MODEL = "claude-opus-5-6"
const PRICE = { input: 4, output: 20 }   // 달러 / 100만 토큰
const LIMIT_MS = 285_000                 // 서버 한도 300초보다 먼저 멈춰 까닭을 알린다

export type ReadInfo = { model: string; seconds: number; input: number; output: number; dollars: number }
export type Progress = { rungs: number }

const obj = (properties: Record<string, unknown>) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties })
const list = (items: unknown) => ({ type: "array", items })
const text = { type: "string" }, px = { type: ["integer", "null"] }
const SCHEMA = obj({
  kind: { type: "string", enum: ["sequence", "ladder", "condition", "other"] },
  title: text,
  rungs: list(obj({ coils: list(text), logic: text, x: px, y: px })),
  timers: list(obj({ name: text, seconds: { type: ["number", "null"] } })),
  counters: list(obj({ name: text, count: { type: "integer" }, reset: text })),
  unsure: list(obj({ coil: text, note: text })),
})

export type Picture = { data: string; type: "image/png" | "image/jpeg" | "image/webp"; width: number; height: number }

export async function readPicture(pic: Picture, hint: string, signal: AbortSignal, onProgress: (p: Progress) => void): Promise<{ reading: Reading; info: ReadInfo }> {
  const client = new Anthropic({ maxRetries: 1 })
  const started = Date.now()
  const stop = AbortSignal.any([signal, AbortSignal.timeout(LIMIT_MS)])
  let input = 0, output = 0
  for (let attempt = 0; ; attempt++) {
    // 지금 설치된 SDK(0.90)의 형식 목록에는 fallbacks 가 아직 없다 → 형식만 맞춰 넘긴다. fallbacks = 모델이 답을 거절하면 서버가 다른 모델로 이어서 읽는다.
    const params = {
      model: MODEL,
      max_tokens: 32000,
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system: GUIDE,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: pic.type, data: pic.data } },
          { type: "text", text: `이 그림(${pic.width}x${pic.height}px)을 표로 옮긴다.${hint ? `\n올린 사람이 덧붙인 말: ${hint}` : ""}` },
        ],
      }],
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    } as unknown as Parameters<typeof client.beta.messages.stream>[0]
    let message
    try {
      const stream = client.beta.messages.stream(params, { signal: stop })
      let body = ""
      stream.on("text", (t) => { body += t; onProgress({ rungs: body.split('"coils"').length - 1 }) })
      message = await stream.finalMessage()
    } catch (e) { throw explain(e, signal) }
    input += message.usage.input_tokens; output += message.usage.output_tokens
    const why = message.stop_reason as string | null
    if (why === "schema_enforcement_failed" && attempt === 0) continue   // 형식이 어긋난 답은 버리고 한 번만 다시
    if (why === "refusal") throw new ReadError("AI 가 이 그림 읽기를 거절했습니다. 회로 부분만 잘라 다시 붙여 보세요")
    if (why === "max_tokens") throw new ReadError("회로가 너무 커서 답이 중간에 끊겼습니다. 그림을 나눠 붙여 보세요")
    const last = message.content.filter((b) => b.type === "text").at(-1)
    let reading: Reading
    try { reading = readAnswer(last?.type === "text" ? last.text : "", pic) } catch { throw new ReadError("AI 의 답을 표로 풀지 못했습니다. 다시 눌러 주세요") }
    return {
      reading,
      info: { model: message.model, seconds: Math.round((Date.now() - started) / 1000), input, output, dollars: (input * PRICE.input + output * PRICE.output) / 1e6 },
    }
  }
}

function explain(e: unknown, signal: AbortSignal): Error {
  if (signal.aborted) return new ReadError("멈췄습니다")
  if (e instanceof Anthropic.APIUserAbortError) return new ReadError("5분 안에 다 읽지 못했습니다. 그림을 나눠 붙여 보세요")
  if (e instanceof Anthropic.AuthenticationError) return new ReadError("사이트의 AI 열쇠(ANTHROPIC_API_KEY)가 맞지 않습니다")
  if (e instanceof Anthropic.RateLimitError) return new ReadError("AI 요청이 몰려 있습니다. 1분 뒤 다시 눌러 주세요")
  if (e instanceof Anthropic.APIConnectionError) return new ReadError("AI 서버에 연결하지 못했습니다. 다시 눌러 주세요")
  if (e instanceof Anthropic.APIError && /credit balance/i.test(e.message)) return new ReadError("AI 사용 잔액이 없습니다. Claude Console 의 Billing 에서 충전하면 바로 됩니다. 그때까지는 아래 [Claude 채팅으로 읽기] 를 쓰세요")
  if (e instanceof Anthropic.APIError) return new ReadError(e.status && e.status >= 500 ? "AI 서버가 붐빕니다. 1분 뒤 다시 눌러 주세요" : `AI 서버가 요청을 받지 않았습니다 (${e.status ?? "?"}): ${e.message.slice(0, 200)}`)
  return e instanceof Error ? e : new Error(String(e))
}
