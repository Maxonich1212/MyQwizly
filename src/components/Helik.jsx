import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, Copy, X } from 'lucide-react'
import { askHelik, loadHelik, saveHelik } from '../lib/ai'
import { renderContent, plain } from '../lib/render'
import { Sheet, soft, toast } from './ui'

// Helik — чат-помощник по iOS и английскому.
// Вкладка Helik — общий чат (история и карточка-тема хранятся на устройстве);
// шторка в режиме учёбы — разговор про текущую карточку, без истории

export const STARTERS = {
  ios: ['Чем struct отличается от class?', 'Что такое ARC и retain cycle?', 'Как работают @State и @Binding?', 'GCD или async/await — что выбрать?'],
  english: ['Когда ставить a, а когда the?', 'Как сказать «я учу Swift» по-английски?', 'Чем do отличается от make?', 'Как представиться на собеседовании?'],
  qa: ['Объясни проще', 'Дай пример кода', 'Как ответить за 30 секунд?', 'Какие тут каверзные вопросы?'],
  vocab: ['Дай 3 примера с этим словом', 'Как это произносится?', 'Похожие слова — как не спутать', 'Как запомнить?'],
}

// Состояние разговора: сообщения, карточка-тема, отправка
export function useHelik({ card = null, persist = false } = {}) {
  const saved = useMemo(() => (persist ? loadHelik() : null), [persist])
  const [msgs, setMsgs] = useState(() => (Array.isArray(saved) ? saved : saved?.msgs) || [])
  const [topic, setTopic] = useState(() => (persist && saved && !Array.isArray(saved) ? saved.topic : null) || null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (persist) saveHelik({ msgs: msgs.slice(-60), topic })
  }, [msgs, topic, persist])

  const ctx = card || topic
  const send = useCallback(
    async (text, withTopic) => {
      const content = text.trim()
      if (!content || busy) return
      const about = withTopic !== undefined ? withTopic : ctx
      if (withTopic !== undefined) setTopic(withTopic)
      const next = [...msgs, { role: 'user', content }]
      setMsgs(next)
      setError(null)
      setBusy(true)
      try {
        const { reply } = await askHelik(next, about)
        setMsgs((m) => [...m, { role: 'assistant', content: reply || '…' }])
      } catch (e) {
        setError(e.message)
      } finally {
        setBusy(false)
      }
    },
    [msgs, busy, ctx],
  )
  const reset = useCallback(() => {
    setMsgs([])
    setTopic(null)
    setError(null)
  }, [])
  return { msgs, busy, error, send, reset, topic, setTopic }
}

export function Thread({ chat }) {
  const end = useRef(null)
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [chat.msgs.length, chat.busy, chat.error])
  return (
    <div className="helik-list">
      {chat.msgs.map((m, i) => (
        <Bubble key={i} m={m} first={m.role === 'assistant' && chat.msgs[i - 1]?.role !== 'assistant'} />
      ))}
      <AnimatePresence>
        {chat.busy && (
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
      <div ref={end} className="helik-end" />
    </div>
  )
}

function Bubble({ m, first }) {
  const bot = m.role === 'assistant'
  const html = useMemo(() => (bot ? renderContent(m.content, 'md') : null), [m, bot])
  return (
    <motion.div className={`helik-row ${bot ? 'bot' : 'me'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
      {bot && (first ? <Avatar small /> : <span className="helik-ava-gap" />)}
      <div className={`helik-msg ${bot ? 'bot' : 'me'}`}>
        {bot ? <div className="content" dangerouslySetInnerHTML={{ __html: html }} /> : m.content}
        {bot && (
          <button className="helik-copy" onClick={() => navigator.clipboard?.writeText(m.content).then(() => toast('Скопировано'), () => {})}>
            <Copy size={12} /> Копировать
          </button>
        )}
      </div>
    </motion.div>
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
      <Composer chat={chat} />
    </div>
  )
}
