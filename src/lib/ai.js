import { sb } from './supabase'
import { getState } from './store'
import { stripHtml } from './check'

// ИИ-разбор ответа на вопрос: серверная функция ai-check сравнивает ответ с эталоном по смыслу.
// Результаты кэшируем в памяти — повторный показ той же карточки с тем же ответом не тратит лимит.
const cache = new Map()

export async function reviewAnswer({ noteId, question, reference, answer }) {
  const key = noteId + '|' + answer.trim()
  if (cache.has(key)) return cache.get(key)
  const job = run({ question: stripHtml(question), reference: stripHtml(reference), answer: answer.trim() })
  cache.set(key, job)
  job.catch(() => cache.delete(key))
  return job
}

async function run(body) {
  // Демо без входа: правдоподобный ответ без сети, чтобы видеть, как это выглядит
  if (getState().user?.id === 'demo') {
    await new Promise((r) => setTimeout(r, 900))
    return {
      verdict: body.answer.length > 60 ? 'partial' : 'wrong',
      missed: ['не сказал, когда замыкание вызывается'],
      mistakes: [],
      comment: 'Суть уловил, но для полного ответа не хватает примера.',
      demo: true,
    }
  }
  const { data, error } = await sb.functions.invoke('ai-check', { body })
  if (error) {
    // У ошибок функции текст лежит в теле ответа
    let msg = error.message
    try {
      msg = (await error.context?.json())?.error || msg
    } catch {
      /* тело не JSON */
    }
    throw new Error(msg)
  }
  return data
}

// ——— Helik: чат-помощник по iOS и английскому ———
// messages — [{ role: 'user' | 'assistant', content }], card — карточка, о которой разговор (необязательно)
export async function askHelik(messages, card = null) {
  const body = { mode: 'chat', messages: messages.slice(-12), card: card && { question: stripHtml(card.question || ''), reference: stripHtml(card.reference || ''), answer: card.answer || '' } }
  if (getState().user?.id === 'demo') {
    await new Promise((r) => setTimeout(r, 800))
    const q = messages[messages.length - 1].content
    return {
      reply: card
        ? `Это демо-ответ Helik про карточку «${body.card.question.slice(0, 60)}».\n\nГлавное: **коротко и своими словами**. Пример:\n\n\`\`\`swift\n@State private var count = 0\n\`\`\``
        : `Демо-ответ на «${q.slice(0, 60)}». После входа здесь отвечает GigaChat.`,
    }
  }
  const { data, error } = await sb.functions.invoke('ai-check', { body })
  if (error) {
    let msg = error.message
    try {
      msg = (await error.context?.json())?.error || msg
    } catch {
      /* тело не JSON */
    }
    throw new Error(msg)
  }
  return data
}

// Чаты Helik живут только на этом устройстве: { chats: [{ id, title, topic, msgs, updated }], current }
const KEY = 'mq-helik'
export function loadChats() {
  let raw = null
  try {
    raw = JSON.parse(localStorage.getItem(KEY))
  } catch {
    /* повреждено — начнём заново */
  }
  if (raw?.chats) return raw
  // Старый формат: один чат (массив сообщений или { msgs, topic }) — переносим как первый чат
  const msgs = Array.isArray(raw) ? raw : raw?.msgs || []
  if (!msgs.length) return { chats: [], current: null }
  const first = msgs.find((m) => m.role === 'user')?.content || 'Чат'
  const chat = { id: 'c' + Date.now().toString(36), title: first.slice(0, 60), topic: raw?.topic || null, msgs, updated: Date.now() }
  return { chats: [chat], current: chat.id }
}
export const saveChats = (data) => localStorage.setItem(KEY, JSON.stringify({ ...data, chats: data.chats.slice(0, 50) }))
