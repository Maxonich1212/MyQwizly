import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Code2, Languages, MessagesSquare, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { lastByNote } from '../lib/queue'
import { plain } from '../lib/render'
import { plural } from '../lib/day'
import { go, back } from '../lib/ui'
import { useHelikState, sendToChat, removeChat, setChatTopic, chatView } from '../lib/helikChats'
import { confirmDialog } from '../components/Dialog'
import { Sheet } from '../components/ui'
import { Thread, Composer, TopicChip, Avatar, STARTERS } from '../components/Helik'

// Helik: главная вкладки (/helik) и отдельный экран чата (/helik/<id>) — как в мессенджерах:
// из чата назад к списку, таб-бар в чате прячется, поле ввода у нижнего края
const enter = (i = 0) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { type: 'spring', stiffness: 300, damping: 30, delay: i * 0.04 } })

// Пока пишешь — таб-бар уходит, поле ввода опускается к клавиатуре
const typing = (on) => document.documentElement.classList.toggle('helik-typing', on)

export default function Helik({ chatId }) {
  useEffect(() => () => typing(false), [])
  return chatId ? <ChatScreen id={chatId} /> : <HelikHome />
}

// ——— Главная: приветствие, недавние чаты, разбор ошибок, готовые вопросы ———
function HelikHome() {
  const st = useHelikState()
  const weak = useWeakCards()
  const [all, setAll] = useState(false)
  const chats = useMemo(() => [...st.chats].sort((a, b) => b.updated - a.updated), [st.chats])
  const start = (text, topic) => {
    if (st.busy) return
    go(`/helik/${sendToChat(null, text, topic)}`)
  }
  const composer = { busy: !!st.busy, send: (t) => start(t) }

  return (
    <div className="screen helik-screen">
      <motion.div className="head" {...enter()}>
        <div className="grow">
          <div className="day-line">Помощник · iOS и английский</div>
          <h1 className="title" style={{ margin: '2px 0 0' }}>
            Helik
          </h1>
        </div>
        {chats.length > 0 && (
          <motion.button className="round ghost helik-count" whileTap={{ scale: 0.88 }} onClick={() => setAll(true)} aria-label="Все чаты">
            <MessagesSquare size={19} strokeWidth={1.8} />
            <b>{chats.length}</b>
          </motion.button>
        )}
      </motion.div>

      <motion.div className="card helik-hero" {...enter(1)}>
        <Avatar />
        <div>
          <h3>Привет, я Helik</h3>
          <p>Объясню тему с собеседования, проверю понимание, помогу с английским. Коротко, по-русски и с примерами.</p>
        </div>
      </motion.div>

      {chats.length > 0 && (
        <motion.div {...enter(2)}>
          <div className="helik-section">
            Недавние
            {chats.length > 3 && (
              <button className="helik-more" onClick={() => setAll(true)}>
                Все {chats.length}
              </button>
            )}
          </div>
          <div className="card helik-rows helik-chats">
            {chats.slice(0, 3).map((c) => (
              <ChatRow key={c.id} c={c} busy={st.busy === c.id} onOpen={() => go(`/helik/${c.id}`)} />
            ))}
          </div>
        </motion.div>
      )}

      {weak.length > 0 && (
        <motion.div {...enter(3)}>
          <div className="helik-section">Разобрать, где ошибся</div>
          <div className="card helik-rows">
            {weak.map((c) => (
              <button key={c.id} className="helik-rowbtn" onClick={() => start('Разбери этот вопрос: объясни простыми словами и подскажи, как ответить на собеседовании', c)}>
                <span className="helik-rowtext">{plain(c.question, 90)}</span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        </motion.div>
      )}

      <Starters i={4} icon={Code2} title="iOS-собеседование" list={STARTERS.ios} onPick={start} />
      <Starters i={5} icon={Languages} title="Английский" list={STARTERS.english} onPick={start} />

      <AllChats open={all} onClose={() => setAll(false)} chats={chats} busy={st.busy} />

      <div className="helik-dock">
        <Composer chat={composer} onFocus={() => typing(true)} onBlur={() => typing(false)} />
      </div>
    </div>
  )
}

function ChatRow({ c, busy, onOpen, onDelete }) {
  return (
    <div className="helik-chatrow">
      <button className="helik-chatopen" onClick={onOpen}>
        <span className="helik-chatname">{c.title || 'Без названия'}</span>
        <span className="helik-chatmeta">
          {busy ? 'Helik отвечает…' : `${c.topic ? 'Про карточку · ' : ''}${ago(c.updated)} · ${c.msgs.length} ${plural(c.msgs.length, 'сообщение', 'сообщения', 'сообщений')}`}
        </span>
      </button>
      {onDelete ? (
        <button className="helik-chatdel" aria-label="Удалить чат" onClick={onDelete}>
          <Trash2 size={16} />
        </button>
      ) : (
        <ChevronRight size={17} className="helik-chev" />
      )}
    </div>
  )
}

function AllChats({ open, onClose, chats, busy }) {
  async function remove(c) {
    if (await confirmDialog({ title: 'Удалить чат?', text: `«${c.title}» удалится с этого телефона.`, ok: 'Удалить', danger: true })) removeChat(c.id)
  }
  return (
    <Sheet open={open} onClose={onClose} title="Все чаты">
      {chats.length === 0 ? (
        <p className="muted" style={{ textAlign: 'center' }}>
          Чатов пока нет.
        </p>
      ) : (
        <div className="card helik-rows helik-chats">
          {chats.map((c) => (
            <ChatRow
              key={c.id}
              c={c}
              busy={busy === c.id}
              onOpen={() => {
                onClose()
                go(`/helik/${c.id}`)
              }}
              onDelete={() => remove(c)}
            />
          ))}
        </div>
      )}
      <p className="small faint" style={{ textAlign: 'center', margin: '12px 0 0' }}>
        Чаты хранятся только на этом устройстве
      </p>
    </Sheet>
  )
}

// ——— Экран чата: стеклянная шапка с «назад», переписка, поле ввода внизу ———
function ChatScreen({ id }) {
  const st = useHelikState()
  const chat = chatView(st, id)
  const [menu, setMenu] = useState(false)
  const leave = () => back('/helik')

  if (!chat.chat)
    return (
      <div className="screen helik-chat">
        <ChatHeader title="Чат удалён" onBack={leave} />
        <p className="muted" style={{ textAlign: 'center', marginTop: 40 }}>
          Этого чата больше нет.
        </p>
      </div>
    )

  async function remove() {
    setMenu(false)
    if (await confirmDialog({ title: 'Удалить чат?', text: 'Переписка удалится с этого телефона.', ok: 'Удалить', danger: true })) {
      removeChat(id)
      leave()
    }
  }

  return (
    <div className="screen helik-chat">
      <ChatHeader title={chat.chat.title} sub={chat.typing ? 'печатает…' : chat.topic ? 'про карточку' : 'iOS и английский'} onBack={leave} onMenu={() => setMenu(true)} />
      <TopicChip topic={chat.topic} onClear={() => setChatTopic(id, null)} />
      <Thread chat={chat} />
      <div className="helik-dock bottom">
        <Composer chat={chat} />
      </div>
      <Sheet open={menu} onClose={() => setMenu(false)} title={chat.chat.title}>
        <div className="card helik-rows">
          <button
            className="helik-rowbtn"
            onClick={() => {
              setMenu(false)
              go('/helik', { replace: true })
            }}
          >
            <SquarePen size={18} />
            <span className="helik-rowtext">Новый чат</span>
          </button>
          <button className="helik-rowbtn danger" onClick={remove}>
            <Trash2 size={18} />
            <span className="helik-rowtext">Удалить чат</span>
          </button>
        </div>
      </Sheet>
    </div>
  )
}

function ChatHeader({ title, sub, onBack, onMenu }) {
  return (
    <div className="helik-bar">
      <motion.button className="helik-bar-btn" whileTap={{ scale: 0.88 }} onClick={onBack} aria-label="Назад">
        <ChevronLeft size={24} strokeWidth={2} />
      </motion.button>
      <div className="helik-bar-mid">
        <Avatar small />
        <div className="helik-bar-text">
          <b>{title}</b>
          {sub && <span>Helik · {sub}</span>}
        </div>
      </div>
      {onMenu ? (
        <motion.button className="helik-bar-btn" whileTap={{ scale: 0.88 }} onClick={onMenu} aria-label="Действия с чатом">
          <MoreHorizontal size={22} />
        </motion.button>
      ) : (
        <span className="helik-bar-btn ghost" />
      )}
    </div>
  )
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

function ago(ts) {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return 'только что'
  if (m < 60) return `${m} мин назад`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} ч назад`
  return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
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
