import { connection } from "next/server"
import { feedbackSystem, feedbackUser, localFeedback } from "@/lib/feedback"
import type { BadStatus, Persona } from "@/lib/posture"

function local(persona: Persona, status: BadStatus, seed: number) {
  return Response.json({ source: "local", message: localFeedback(persona, status, seed) })
}

export async function POST(request: Request) {
  await connection()
  const body = (await request.json().catch(() => null)) as {
    persona?: unknown
    status?: unknown
    seed?: unknown
  } | null
  const persona: Persona | null = body?.persona === "strict" || body?.persona === "kind" ? body.persona : null
  const status: BadStatus | null = body?.status === "turtle" || body?.status === "slouch" ? body.status : null
  const seed = typeof body?.seed === "number" && Number.isFinite(body.seed) ? body.seed : 0
  if (!persona || !status) return Response.json({ error: "bad" }, { status: 400 })

  const key = process.env.OPENAI_API_KEY
  if (!key) return local(persona, status, seed)

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 80,
        temperature: 0.7,
        messages: [
          { role: "system", content: feedbackSystem(persona) },
          { role: "user", content: feedbackUser(status) },
        ],
      }),
    })
    if (!response.ok) return local(persona, status, seed)
    const data = (await response.json()) as { choices?: { message?: { content?: string } }[] }
    const message = String(data.choices?.[0]?.message?.content ?? "").trim().slice(0, 160)
    if (!message) return local(persona, status, seed)
    return Response.json({ source: "openai", message })
  } catch {
    return local(persona, status, seed)
  }
}
