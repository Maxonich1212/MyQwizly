// ИИ-разбор ответа на вопрос собеседования.
// Приложение присылает вопрос, эталон и ответ пользователя своими словами; функция просит модель
// сравнить по СМЫСЛУ и вернуть: verdict (correct | partial | wrong), что упущено, что неточно, короткий комментарий.
//
// Ключи живут только в секретах функции (их задаёт владелец, в код и репозиторий они не попадают):
//   AI_API_KEY  — ключ Cloud.ru Foundation Models (или другого сервиса с протоколом OpenAI)
//   AI_USERS    — id пользователей через запятую, кому можно пользоваться (чтобы чужие не тратили лимит)
//   AI_MODEL    — необязательно, по умолчанию GigaChat/GigaChat-4-708B-A41
//   AI_BASE_URL — необязательно, по умолчанию https://foundation-models.api.cloud.ru/v1

import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const env = (k: string, d = '') => Deno.env.get(k) ?? d

// ——— Модель ———
// Любой сервис с протоколом OpenAI. По умолчанию — GigaChat через Cloud.ru Foundation Models:
// там обычный ключ, без сертификатов и отдельного входа. Для DeepSeek достаточно поменять секреты:
// AI_BASE_URL=https://api.deepseek.com AI_MODEL=deepseek-chat
async function ask(messages: { role: string; content: string }[], opts = { temperature: 0.1, max_tokens: 600 }) {
  const base = env('AI_BASE_URL', 'https://foundation-models.api.cloud.ru/v1').replace(/\/$/, '')
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('AI_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: env('AI_MODEL', 'GigaChat/GigaChat-4-708B-A41'),
      messages,
      ...opts,
      provider: { sort: 'price' },
    }),
  })
  if (!res.ok) throw new Error(`ИИ ответил ошибкой ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const data = await res.json()
  return { text: data.choices?.[0]?.message?.content ?? '', tokens: data.usage?.total_tokens ?? 0 }
}

const SYSTEM = `Ты — доброжелательный, но честный интервьюер на собеседовании Junior iOS-разработчика.
Тебе дают вопрос, эталонный ответ и ответ кандидата, написанный СВОИМИ СЛОВАМИ.
Сравни ответ кандидата с эталоном ПО СМЫСЛУ. Другие слова, порядок, краткость и разговорный стиль — не ошибка.
Главное в эталоне — первая (жирная) мысль; подробности после неё — плюс, но не обязательны.
verdict:
- "correct" — главная мысль передана верно, серьёзных ошибок нет (даже если кратко);
- "partial" — суть задета, но упущено важное или есть неточность;
- "wrong" — суть не передана или ответ ошибочен.
Ответь ТОЛЬКО JSON без пояснений вокруг:
{"verdict":"correct|partial|wrong","missed":["что важное из эталона не прозвучало, коротко"],"mistakes":["что сказано неверно, коротко"],"comment":"1–2 предложения по-русски, на «ты»"}
В missed и mistakes — не больше 3 пунктов, каждый до 12 слов. Если пусто — пустой массив.`

const clip = (s: unknown, n: number) => String(s ?? '').slice(0, n)

// ——— Helik: чат-помощник ———
const HELIK = `Ты — Helik, помощник в приложении My Habit Quizly. Пользователь готовится к собеседованию Junior iOS-разработчика и учит английский с нуля (уровень A1).
Отвечай только по двум темам:
1) iOS-разработка: Swift, SwiftUI, UIKit, Xcode, архитектура, многопоточность, память, сеть, вопросы собеседований;
2) английский язык: слова, перевод, произношение, грамматика простыми словами, примеры фраз.
На вопросы не по этим темам вежливо ответь одной фразой, что ты помогаешь только с iOS и английским.
Стиль: по-русски, на «ты», коротко и по делу. Сначала главная мысль в 1–2 предложениях, потом при необходимости пример.
Код — в блоках \`\`\`swift. Английские примеры — с переводом. Не выдумывай API: если не уверен, так и скажи.`

function chatMessages(body: { messages?: unknown; card?: { question?: string; reference?: string; answer?: string } }) {
  const list = Array.isArray(body.messages) ? body.messages : []
  const history = list
    .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-12)
    .map((m: any) => ({ role: m.role, content: clip(m.content, 2000) }))
  if (!history.length || history[history.length - 1].role !== 'user') return null
  // Одно системное сообщение: некоторые модели (GigaChat) принимают только одно и только первым
  let system = HELIK
  const c = body.card
  if (c && (c.question || c.reference)) {
    system +=
      `\n\nРазговор о карточке, которую пользователь сейчас учит.\nВОПРОС: ${clip(c.question, 1000)}\nЭТАЛОН: ${clip(c.reference, 3000)}` +
      (c.answer ? `\nОТВЕТ ПОЛЬЗОВАТЕЛЯ: ${clip(c.answer, 2000)}` : '')
  }
  return [{ role: 'system', content: system }, ...history]
}

function parseVerdict(text: string) {
  const m = text.match(/\{[\s\S]*\}/)
  if (!m) throw new Error('Модель ответила не JSON')
  const v = JSON.parse(m[0])
  const verdict = ['correct', 'partial', 'wrong'].includes(v.verdict) ? v.verdict : 'partial'
  const list = (x: unknown) => (Array.isArray(x) ? x.map((s) => clip(s, 160)).filter(Boolean).slice(0, 3) : [])
  return { verdict, missed: list(v.missed), mistakes: list(v.mistakes), comment: clip(v.comment, 400) }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405)

  // Только вошедший пользователь из списка AI_USERS
  const auth = req.headers.get('Authorization') ?? ''
  const sb = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), { global: { headers: { Authorization: auth } } })
  const { data: u } = await sb.auth.getUser()
  if (!u?.user) return json({ error: 'Нужно войти' }, 401)
  const allowed = env('AI_USERS').split(',').map((s) => s.trim()).filter(Boolean)
  if (!allowed.includes(u.user.id)) return json({ error: 'ИИ не включён для этого аккаунта', userId: u.user.id }, 403)

  let body: any
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Плохой запрос' }, 400)
  }
  if (body.mode === 'chat') {
    const messages = chatMessages(body)
    if (!messages) return json({ error: 'Пустое сообщение' }, 400)
    try {
      const out = await ask(messages, { temperature: 0.4, max_tokens: 1200 })
      return json({ reply: out.text.trim(), tokens: out.tokens })
    } catch (e) {
      console.error(e)
      return json({ error: String((e as Error).message ?? e) }, 502)
    }
  }

  const answer = clip(body.answer, 3000).trim()
  if (!answer) return json({ error: 'Пустой ответ' }, 400)

  const messages = [
    { role: 'system', content: SYSTEM },
    {
      role: 'user',
      content: `ВОПРОС:\n${clip(body.question, 1000)}\n\nЭТАЛОН:\n${clip(body.reference, 4000)}\n\nОТВЕТ КАНДИДАТА:\n${answer}`,
    },
  ]

  try {
    const out = await ask(messages)
    return json({ ...parseVerdict(out.text), tokens: out.tokens })
  } catch (e) {
    console.error(e)
    return json({ error: String((e as Error).message ?? e) }, 502)
  }
})
