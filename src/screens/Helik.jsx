import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, Code2, Languages, MessagesSquare, SquarePen, Trash2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { lastByNote } from '../lib/queue'
import { plain } from '../lib/render'
import { plural } from '../lib/day'
import { confirmDialog } from '../components/Dialog'
import { Sheet } from '../components/ui'
import { useHelikChats, Thread, Composer, TopicChip, Avatar, STARTERS } from '../components/Helik'

// Вкладка Helik: чат-помощник по iOS-собеседованию и английскому.
// Пустой экран — приветствие, «разобрать» вопросы, на которых ты ошибся, и готовые вопросы по темам
const enter = (i = 0) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { type: 'spring', stiffness: 300, damping: 30, delay: i * 0.04 } })

export default function Helik() {
  const chat = useHelikChats()
  const weak = useWeakCards()
  const empty = chat.msgs.length === 0
  const [list, setList] = useState(false)

  // Пока пишешь — таб-бар уходит, поле ввода опускается к клавиатуре
  const focus = (on) => document.documentElement.classList.toggle('helik-typing', on)
  useEffect(() => () => focus(false), [])

  return (
    <div className="screen helik-screen">
      <motion.div className="head" {...enter()}>
        <div className="grow">
          <div className="day-line">{chat.current ? 'Чат' : 'Помощник · iOS и английский'}</div>
          <h1 className={`title ${chat.current ? 'helik-chat-title' : ''}`} style={{ margin: '2px 0 0' }}>
            {chat.current ? chat.current.title : 'Helik'}
          </h1>
        </div>
        <motion.button className="round ghost helik-count" whileTap={{ scale: 0.88 }} onClick={() => setList(true)} aria-label="Все чаты">
          <MessagesSquare size={19} strokeWidth={1.8} />
          {chat.chats.length > 0 && <b>{chat.chats.length}</b>}
        </motion.button>
        {!empty && (
          <motion.button className="round accent" whileTap={{ scale: 0.88 }} onClick={chat.newChat} aria-label="Новый чат">
            <SquarePen size={19} strokeWidth={2} />
          </motion.button>
        )}
      </motion.div>

      {empty ? (
        <>
          <motion.div className="card helik-hero" {...enter(1)}>
            <Avatar />
            <div>
              <h3>Привет, я Helik</h3>
              <p>Объясню тему с собеседования, проверю понимание, помогу с английским. Коротко, по-русски и с примерами.</p>
            </div>
          </motion.div>

          {weak.length > 0 && (
            <motion.div {...enter(2)}>
              <div className="helik-section">Разобрать, где ошибся</div>
              <div className="card helik-rows">
                {weak.map((c) => (
                  <button key={c.id} className="helik-rowbtn" onClick={() => chat.send('Разбери этот вопрос: объясни простыми словами и подскажи, как ответить на собеседовании', c)}>
                    <span className="helik-rowtext">{plain(c.question, 90)}</span>
                    <ChevronRight size={17} />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <Starters i={3} icon={Code2} title="iOS-собеседование" list={STARTERS.ios} onPick={chat.send} />
          <Starters i={4} icon={Languages} title="Английский" list={STARTERS.english} onPick={chat.send} />
        </>
      ) : (
        <>
          <TopicChip topic={chat.topic} onClear={() => chat.setTopic(null)} />
          <Thread chat={chat} />
        </>
      )}

      <ChatList open={list} onClose={() => setList(false)} chat={chat} />

      <div className="helik-dock">
        <Composer chat={chat} onFocus={() => focus(true)} onBlur={() => focus(false)} />
      </div>
    </div>
  )
}

// Все чаты: открыть, удалить, начать новый
function ChatList({ open, onClose, chat }) {
  async function remove(c) {
    if (await confirmDialog({ title: 'Удалить чат?', text: `«${c.title}» удалится с этого телефона.`, ok: 'Удалить', danger: true })) chat.remove(c.id)
  }
  return (
    <Sheet open={open} onClose={onClose} title="Чаты">
      <button
        className="btn primary block"
        style={{ marginBottom: 14 }}
        onClick={() => {
          chat.newChat()
          onClose()
        }}
      >
        <SquarePen size={18} /> Новый чат
      </button>
      {chat.chats.length === 0 ? (
        <p className="muted" style={{ textAlign: 'center' }}>
          Чатов пока нет — задай Helik первый вопрос.
        </p>
      ) : (
        <div className="card helik-rows helik-chats">
          {[...chat.chats]
            .sort((a, b) => b.updated - a.updated)
            .map((c) => (
              <div key={c.id} className={`helik-chatrow ${chat.current?.id === c.id ? 'on' : ''}`}>
                <button
                  className="helik-chatopen"
                  onClick={() => {
                    chat.open(c.id)
                    onClose()
                  }}
                >
                  <span className="helik-chatname">{c.title || 'Без названия'}</span>
                  <span className="helik-chatmeta">
                    {c.topic && 'Про карточку · '}
                    {ago(c.updated)} · {c.msgs.length} {plural(c.msgs.length, 'сообщение', 'сообщения', 'сообщений')}
                  </span>
                </button>
                <button className="helik-chatdel" aria-label="Удалить чат" onClick={() => remove(c)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
        </div>
      )}
      <p className="small faint" style={{ textAlign: 'center', margin: '12px 0 0' }}>
        Чаты хранятся только на этом устройстве
      </p>
    </Sheet>
  )
}

function ago(ts) {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return 'только что'
  if (m < 60) return `${m} мин назад`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} ч назад`
  const d = new Date(ts)
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

function Starters({ i, icon: Icon, title, list, onPick }) {
  return (
    <motion.div {...enter(i)}>
      <div className="helik-section">
        <Icon size={14} strokeWidth={2} /> {title}
      </div>
      <div className="helik-starters">
        {list.map((s) => (
          <button key={s} className="helik-chip" onClick={() => onPick(s)}>
            {s}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

// Вопросы собеседования, где последний ответ — «Не знаю»: свежие сверху, не больше трёх
function useWeakCards() {
  const reviews = useStore((s) => s.reviews)
  const notes = useStore((s) => s.notes)
  const decks = useStore((s) => s.decks)
  return useMemo(() => {
    const last = lastByNote(reviews)
    return Object.values(notes)
      .filter((n) => !n.deleted && !n.suspended && decks[n.deck_id]?.kind === 'qa' && !decks[n.deck_id]?.deleted && last[n.id]?.rating === 1)
      .sort((a, b) => last[b.id].at - last[a.id].at)
      .slice(0, 3)
      .map((n) => ({ id: n.id, question: n.front, reference: n.back }))
  }, [reviews, notes, decks])
}
