import { useSyncExternalStore } from 'react'
import { askHelik, loadChats, saveChats } from './ai'
import { plain } from './render'
import { uid } from './store'

// Чаты Helik — общее хранилище вне экранов: можно уйти из чата, пока Helik думает, ответ всё равно сохранится.
// Хранятся только на этом устройстве (localStorage)

let state = { chats: loadChats().chats, busy: null, error: null } // busy / error — id чата
const subs = new Set()

function set(patch) {
  state = { ...state, ...patch }
  saveChats({ chats: state.chats, current: null })
  subs.forEach((f) => f())
}
const subscribe = (f) => {
  subs.add(f)
  return () => subs.delete(f)
}
export const useHelikState = () => useSyncExternalStore(subscribe, () => state)

const titleOf = (text, topic) => (topic ? plain(topic.question, 60) : text.replace(/\s+/g, ' ').trim().slice(0, 60))
const touch = (id, fn) => set({ chats: state.chats.map((c) => (c.id === id ? { ...fn(c), updated: Date.now() } : c)) })

// Отправить сообщение. Без chatId — создаёт новый чат. Возвращает id чата сразу, ответ приходит позже
export function sendToChat(chatId, text, topic) {
  const content = text.trim()
  if (!content || state.busy) return chatId
  const base = state.chats.find((c) => c.id === chatId) || { id: 'c' + uid().slice(0, 12), title: '', topic: null, msgs: [] }
  const about = topic !== undefined ? topic : base.topic
  const msgs = [...base.msgs, { role: 'user', content }]
  const chat = { ...base, topic: about, msgs, title: base.title || titleOf(content, about), updated: Date.now() }
  set({ chats: [chat, ...state.chats.filter((c) => c.id !== chat.id)], busy: chat.id, error: null })
  askHelik(msgs, about)
    .then(({ reply }) => {
      touch(chat.id, (c) => ({ ...c, msgs: [...c.msgs, { role: 'assistant', content: reply || '…' }] }))
      set({ busy: null })
    })
    .catch((e) => set({ busy: null, error: { id: chat.id, text: e.message } }))
  return chat.id
}

export const removeChat = (id) => set({ chats: state.chats.filter((c) => c.id !== id) })
export const setChatTopic = (id, topic) => touch(id, (c) => ({ ...c, topic }))

// Сохранить разговор из карточки как новый чат
export function addChat(msgs, topic) {
  const first = msgs.find((m) => m.role === 'user')?.content || 'Чат'
  const chat = { id: 'c' + uid().slice(0, 12), title: titleOf(first, topic), topic, msgs, updated: Date.now() }
  set({ chats: [chat, ...state.chats] })
  return chat.id
}

// Объект «разговор» для общих компонентов (Thread, Composer)
export function chatView(st, id) {
  const c = st.chats.find((x) => x.id === id) || null
  return {
    chat: c,
    msgs: c?.msgs || [],
    topic: c?.topic || null,
    busy: !!st.busy,
    typing: !!c && st.busy === c.id,
    error: c && st.error?.id === c.id ? st.error.text : null,
    send: (text) => sendToChat(id, text),
  }
}
