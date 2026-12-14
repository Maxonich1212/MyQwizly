import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, Code2, Languages, RotateCcw } from 'lucide-react'
import { useStore } from '../lib/store'
import { lastByNote } from '../lib/queue'
import { plain } from '../lib/render'
import { confirmDialog } from '../components/Dialog'
import { useHelik, Thread, Composer, TopicChip, Avatar, STARTERS } from '../components/Helik'

// Вкладка Helik: чат-помощник по iOS-собеседованию и английскому.
// Пустой экран — приветствие, «разобрать» вопросы, на которых ты ошибся, и готовые вопросы по темам
const enter = (i = 0) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { type: 'spring', stiffness: 300, damping: 30, delay: i * 0.04 } })

export default function Helik() {
  const chat = useHelik({ persist: true })
  const weak = useWeakCards()
  const empty = chat.msgs.length === 0

  // Пока пишешь — таб-бар уходит, поле ввода опускается к клавиатуре
  const focus = (on) => document.documentElement.classList.toggle('helik-typing', on)
  useEffect(() => () => focus(false), [])

  async function reset() {
    if (await confirmDialog({ title: 'Начать новый чат?', text: 'Текущая переписка с Helik удалится.', ok: 'Новый чат', danger: true })) chat.reset()
  }

  return (
    <div className="screen helik-screen">
      <motion.div className="head" {...enter()}>
        <div className="grow">
          <div className="day-line">Помощник · iOS и английский</div>
          <h1 className="title" style={{ margin: '2px 0 0' }}>
            Helik
          </h1>
        </div>
        {!empty && (
          <motion.button className="round ghost" whileTap={{ scale: 0.88 }} onClick={reset} aria-label="Новый чат">
            <RotateCcw size={18} strokeWidth={1.9} />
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

      <div className="helik-dock">
        <Composer chat={chat} onFocus={() => focus(true)} onBlur={() => focus(false)} />
      </div>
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
