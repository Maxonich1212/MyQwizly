import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, Copy, X, BookmarkPlus, BookmarkCheck } from 'lucide-react'
import { askHelik, loadChats, saveChats } from '../lib/ai'
import { renderContent, plain } from '../lib/render'
import { useStore, upsert, uid } from '../lib/store'
import { Sheet, soft, toast } from './ui'

// Helik — чат-помощник по iOS и английскому.
// Вкладка Helik — несколько чатов (хранятся на устройстве); шторка в режиме учёбы — разговор про текущую карточку

export const STARTERS = {
  ios: ['Чем struct отличается от class?', 'Что такое ARC и retain cycle?', 'Как работают @State и @Binding?', 'GCD или async/await — что выбрать?'],
  english: ['Когда ставить a, а когда the?', 'Как сказать «я учу Swift» по-английски?', 'Чем do отличается от make?', 'Как представиться на собеседовании?'],
  qa: ['Объясни проще', 'Дай пример кода', 'Как ответить за 30 секунд?', 'Какие тут каверзные вопросы?'],
  vocab: ['Дай 3 примера с этим словом', 'Как это произносится?', 'Похожие слова — как не спутать', 'Как запомнить?'],
}

// Что можно сделать после ответа: label — на кнопке, text — что уходит Helik
const FOLLOW_UPS = [
  { label: 'Проще', text: 'Объясни проще, как новичку, без терминов' },
  { label: 'Пример', text: 'Дай короткий практический пример' },
  { label: 'Проверь меня', text: 'Задай мне один вопрос по этой теме, чтобы проверить, понял ли я. Ответ не подсказывай — я напишу свой, а ты оценишь' },
  { label: 'Короче', text: 'Сократи до 2–3 предложений, как ответ на собеседовании' },
]

const now = () => Date.now()
const titleOf = (text, topic) => (topic ? plain(topic.question, 60) : text.replace(/\s+/g, ' ').trim().slice(0, 60))

// ——— Несколько чатов (вкладка Helik) ———
export function useHelikChats() {
  const [store, setStore] = useState(loadChats)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => saveChats(store), [store])

  const current = store.chats.find((c) => c.id === store.current) || null
  const withChat = (id, fn) => setStore((s) => ({ ...s, chats: s.chats.map((c) => (c.id === id ? { ...fn(c), updated: now() } : c)) }))

  const send = useCallback(
    async (text, withTopic) => {
      const content = text.trim()
      if (!content || busyId) return
      const base = current || { id: 'c' + uid().slice(0, 12), title: '', topic: null, msgs: [], updated: now() }
      const topic = withTopic !== undefined ? withTopic : base.topic
      const msgs = [...base.msgs, { role: 'user', content }]
      const chat = { ...base, topic, msgs, title: base.title || titleOf(content, topic), updated: now() }
      setStore((s) => ({ current: chat.id, chats: [chat, ...s.chats.filter((c) => c.id !== chat.id)] }))
      setBusyId(chat.id)
      setError(null)
      try {
        const { reply } = await askHelik(msgs, topic)
        withChat(chat.id, (c) => ({ ...c, msgs: [...c.msgs, { role: 'assistant', content: reply || '…' }] }))
      } catch (e) {
        setError({ id: chat.id, text: e.message })
      } finally {
        setBusyId(null)
      }
    },
    [current, busyId],
  )

  return {
    chats: store.chats,
    current,
    msgs: current?.msgs || [],
    topic: current?.topic || null,
    busy: !!busyId,
    typing: !!busyId && busyId === store.current,
    error: error && error.id === store.current ? error.text : null,
    send,
    newChat: () => setStore((s) => ({ ...s, current: null })),
    open: (id) => setStore((s) => ({ ...s, current: id })),
    remove: (id) => setStore((s) => ({ current: s.current === id ? null : s.current, chats: s.chats.filter((c) => c.id !== id) })),
    setTopic: (topic) => current && withChat(current.id, (c) => ({ ...c, topic })),
  }
}

// Сохранить разговор из карточки в чаты вкладки
export function saveToChats(msgs, topic) {
  const s = loadChats()
  const chat = { id: 'c' + uid().slice(0, 12), title: titleOf(msgs.find((m) => m.role === 'user')?.content || 'Чат', topic), topic, msgs, updated: now() }
  saveChats({ current: s.current, chats: [chat, ...s.chats] })
}

// ——— Один разговор без истории (шторка в карточке) ———
export function useHelik({ card = null } = {}) {
  const [msgs, setMsgs] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const send = useCallback(
    async (text) => {
      const content = text.trim()
      if (!content || busy) return
      const next = [...msgs, { role: 'user', content }]
      setMsgs(next)
      setError(null)
      setBusy(true)
      try {
        const { reply } = await askHelik(next, card)
        setMsgs((m) => [...m, { role: 'assistant', content: reply || '…' }])
      } catch (e) {
        setError(e.message)
      } finally {
        setBusy(false)
      }
    },
    [msgs, busy, card],
  )
  return { msgs, busy, typing: busy, error, send, topic: card }
}

// ——— Переписка ———
export function Thread({ chat }) {
  const end = useRef(null)
  const [saving, setSaving] = useState(null) // { front, back }
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [chat.msgs.length, chat.typing, chat.error])
  const lastBot = chat.msgs.length && chat.msgs[chat.msgs.length - 1].role === 'assistant'
  return (
    <div className="helik-list">
      {chat.msgs.map((m, i) => (
        <Bubble
          key={i}
          m={m}
          first={m.role === 'assistant' && chat.msgs[i - 1]?.role !== 'assistant'}
          onSave={() => setSaving({ front: questionFor(chat, i), back: m.content })}
        />
      ))}
      <AnimatePresence>
        {chat.typing && (
          <motion.div key="typing" className="helik-row bot" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Avatar small />
            <div className="helik-msg bot typing">
              <i />
              <i />
              <i />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {chat.error && <div className="helik-err">Не получилось ответить: {chat.error}</div>}
      {lastBot && !chat.busy && (
        <motion.div className="helik-follow" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
          {FOLLOW_UPS.map((f) => (
            <button key={f.label} className="helik-chip small" onClick={() => chat.send(f.text)}>
              {f.label}
            </button>
          ))}
        </motion.div>
      )}
      <div ref={end} className="helik-end" />
      <SaveCardSheet draft={saving} onClose={() => setSaving(null)} />
    </div>
  )
}

// Вопрос для карточки: тема разговора или ближайшее сообщение пользователя перед ответом
function questionFor(chat, i) {
  for (let j = i - 1; j >= 0; j--) {
    const m = chat.msgs[j]
    if (m.role !== 'user') continue
    if (FOLLOW_UPS.some((f) => f.text === m.content) || /^Разбери этот вопрос/.test(m.content)) continue
    return m.content
  }
  return chat.topic ? plain(chat.topic.question, 300) : ''
}

function Bubble({ m, first, onSave }) {
  const bot = m.role === 'assistant'
  const html = useMemo(() => (bot ? renderContent(m.content, 'md') : null), [m, bot])
  return (
    <motion.div className={`helik-row ${bot ? 'bot' : 'me'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
      {bot && (first ? <Avatar small /> : <span className="helik-ava-gap" />)}
      <div className={`helik-msg ${bot ? 'bot' : 'me'}`}>
        {bot ? <div className="content" dangerouslySetInnerHTML={{ __html: html }} /> : m.content}
        {bot && (
          <div className="helik-acts">
            <button onClick={() => navigator.clipboard?.writeText(m.content).then(() => toast('Скопировано'), () => {})}>
              <Copy size={13} /> Копировать
            </button>
            <button onClick={onSave}>
              <BookmarkPlus size={14} /> В карточку
            </button>
          </div>
        )}
      </div>
    </motion.div>
  )
}

// ——— Ответ → карточка в колоду вопросов ———
const DECK_KEY = 'mq-helik-deck'
function SaveCardSheet({ draft, onClose }) {
  const decks = useStore((s) => s.decks)
  const sections = useStore((s) => s.sections)
  const list = useMemo(
    () =>
      Object.values(decks)
        .filter((d) => !d.deleted && d.kind === 'qa' && !sections[d.section_id]?.deleted)
        .sort((a, b) => (sections[a.section_id]?.name || '').localeCompare(sections[b.section_id]?.name || '') || (a.sort ?? 0) - (b.sort ?? 0)),
    [decks, sections],
  )
  const [deckId, setDeckId] = useState(null)
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  useEffect(() => {
    if (!draft) return
    setFront(draft.front)
    setBack(draft.back)
    const saved = localStorage.getItem(DECK_KEY)
    setDeckId(list.some((d) => d.id === saved) ? saved : list[0]?.id || null)
  }, [draft]) // eslint-disable-line

  function save() {
    const deck = decks[deckId]
    if (!deck || !front.trim() || !back.trim()) return
    upsert('notes', { id: uid(), deck_id: deck.id, front: front.trim(), back: back.trim(), extra: {}, format: 'md', tags: ['helik'], srs: {}, suspended: false, deleted: false, created_at: Date.now() })
    localStorage.setItem(DECK_KEY, deck.id)
    toast(`Карточка добавлена в «${deck.name}»`)
    onClose()
  }

  return (
    <Sheet open={!!draft} onClose={onClose} title="Новая карточка">
      {list.length === 0 ? (
        <p className="muted">Нет колоды с вопросами. Создай её в «Карточках» — и сюда можно будет сохранять ответы Helik.</p>
      ) : (
        <>
          <label className="field">
            <span>Колода</span>
            <select className="select" value={deckId || ''} onChange={(e) => setDeckId(e.target.value)}>
              {list.map((d) => (
                <option key={d.id} value={d.id}>
                  {sections[d.section_id]?.name ? `${sections[d.section_id].name} · ` : ''}
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Вопрос</span>
            <textarea className="input" rows={2} value={front} onChange={(e) => setFront(e.target.value)} placeholder="Что спросят на собеседовании" />
          </label>
          <label className="field">
            <span>Ответ</span>
            <textarea className="input helik-save-back" rows={7} value={back} onChange={(e) => setBack(e.target.value)} />
          </label>
          <button className="btn primary block" onClick={save} disabled={!deckId || !front.trim() || !back.trim()}>
            <BookmarkCheck size={18} /> Сохранить карточку
          </button>
        </>
      )}
    </Sheet>
  )
}

export function Avatar({ small }) {
  const s = small ? 14 : 26
  return (
    <span className={`helik-ava ${small ? 'small' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" width={s} height={s}>
        <path d="M11 3.5l2.1 5.4 5.4 2.1-5.4 2.1L11 18.5l-2.1-5.4L3.5 11l5.4-2.1z" fill="currentColor" />
        <path d="M18.6 15.6l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z" fill="currentColor" opacity="0.75" />
      </svg>
    </span>
  )
}

// Поле ввода: растёт по тексту, Enter — отправить, Shift+Enter — новая строка
export function Composer({ chat, onFocus, onBlur }) {
  const [text, setText] = useState('')
  const submit = () => {
    if (!text.trim() || chat.busy) return
    chat.send(text)
    setText('')
  }
  return (
    <form
      className="helik-compose"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <textarea
        rows={1}
        value={text}
        placeholder="Спроси Helik…"
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
      />
      <motion.button type="submit" className="helik-send" disabled={!text.trim() || chat.busy} whileTap={{ scale: 0.88 }} aria-label="Отправить">
        <ArrowUp size={19} strokeWidth={2.4} />
      </motion.button>
    </form>
  )
}

export function TopicChip({ topic, onClear }) {
  if (!topic) return null
  return (
    <div className="helik-topic">
      <span className="helik-topic-label">Про карточку</span>
      <span className="helik-topic-text">{plain(topic.question, 80)}</span>
      {onClear && (
        <button aria-label="Убрать карточку из разговора" onClick={onClear}>
          <X size={14} />
        </button>
      )}
    </div>
  )
}

// Шторка с чатом про карточку — открывается из режима учёбы
export function HelikSheet({ open, onClose, card, kind }) {
  return (
    <Sheet open={open} onClose={onClose} title="Helik">
      {open && <CardChat card={card} kind={kind} />}
    </Sheet>
  )
}

function CardChat({ card, kind }) {
  const chat = useHelik({ card })
  const [saved, setSaved] = useState(false)
  return (
    <div className="helik in-sheet">
      <TopicChip topic={card} />
      {chat.msgs.length === 0 && (
        <div className="helik-starters">
          {(STARTERS[kind] || STARTERS.qa).map((s) => (
            <button key={s} className="helik-chip" onClick={() => chat.send(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
      <Thread chat={chat} />
      {chat.msgs.length > 1 && !chat.busy && (
        <button
          className="helik-keep"
          disabled={saved}
          onClick={() => {
            saveToChats(chat.msgs, card)
            setSaved(true)
            toast('Разговор сохранён во вкладке Helik')
          }}
        >
          {saved ? 'Сохранено в чаты Helik' : 'Сохранить разговор в чаты Helik'}
        </button>
      )}
      <Composer chat={chat} />
    </div>
  )
}
