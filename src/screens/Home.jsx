import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Play, Trophy, Shuffle, Minus, ChevronRight } from 'lucide-react'
import { useStore, updateSettings } from '../lib/store'
import { useStreak, useToday, useQueueState, useComposition } from '../lib/hooks'
import { buildPlan } from '../lib/queue'
import { go } from '../lib/ui'
import { color } from '../lib/palette'
import { dayKey, fmtDay, plural } from '../lib/day'
import { Flame, Counter } from '../components/ui'
import { liquid } from '../components/fluid'
import { SectionEditor } from '../components/Editors'
import { CategorySheet } from './Section'
import { CreateSheet } from '../components/Create'
import GoSheet from '../components/GoSheet'

// Сколько секунд в среднем уходит на карточку — по последним ответам
export function useSecondsPerCard() {
  const reviews = useStore((s) => s.reviews)
  return useMemo(() => {
    const recent = Object.values(reviews)
      .sort((a, b) => b.reviewed_at - a.reviewed_at)
      .slice(0, 200)
      .map((r) => Math.min(r.ms, 90000))
    if (recent.length < 10) return 15
    return Math.max(5, recent.reduce((a, b) => a + b, 0) / recent.length / 1000)
  }, [reviews])
}

const mins = (cards, spc) => Math.max(1, Math.round((cards * spc) / 60))
const enter = (i = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { ...liquid, delay: i * 0.05 } })

// Главная карточек: сначала — что делать сегодня, потом разделы, потом кучки и очередь новых.
// План дня один на всё (buildPlan): лимит новых общий, а не на каждый раздел
export default function Home() {
  const sections = useStore((s) => s.sections)
  const decks = useStore((s) => s.decks)
  const st = useQueueState()
  const streak = useStreak()
  const today = useToday()
  const spc = useSecondsPerCard()
  const [newSection, setNewSection] = useState(false)
  const [create, setCreate] = useState(false)
  const [goOpen, setGoOpen] = useState(false)
  const [pile, setPile] = useState(null)
  const live = useMemo(() => Object.values(sections).filter((s) => !s.deleted).sort((a, b) => a.sort - b.sort), [sections])

  const plan = useMemo(() => {
    const p = buildPlan(st)
    // Раскладываем план по разделам — для строк списка
    const bySection = {}
    const add = (list, k) => {
      for (const x of list) {
        const sid = decks[x.deck]?.section_id
        const row = (bySection[sid] ||= { wrong: 0, checks: 0, fresh: 0 })
        row[k]++
      }
    }
    add(p.wrong, 'wrong')
    add(p.checks, 'checks')
    add(p.fresh, 'fresh')
    return { ...p, bySection, total: p.wrong.length + p.checks.length + p.fresh.length }
  }, [st, decks])

  const doneShare = today.n + plan.total ? today.n / (today.n + plan.total) : 0

  return (
    <div className="screen">
      <motion.div className="head" {...enter()}>
        <div className="grow">
          <div className="day-line">{fmtDay(dayKey())}</div>
          <h1 className="title" style={{ margin: '2px 0 0' }}>
            Карточки
          </h1>
        </div>
        <motion.button className="round ghost" whileTap={{ scale: 0.88 }} onClick={() => go('/achievements')} aria-label="Достижения">
          <Trophy size={19} strokeWidth={1.8} />
        </motion.button>
        <motion.button className="round accent" whileTap={{ scale: 0.88 }} onClick={() => setCreate(true)} aria-label="Добавить карточки">
          <Plus size={21} strokeWidth={2.2} />
        </motion.button>
      </motion.div>

      {/* Сегодня: сколько, из чего состоит, сколько уже сделано */}
      <motion.div className="card today-card" {...enter(1)}>
        <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="grow">
            <div className="tc-label">Сегодня</div>
            {plan.total > 0 ? (
              <div className="tc-num">
                <Counter value={plan.total} />
                <span>
                  {plural(plan.total, 'карточка', 'карточки', 'карточек')} · ≈ {mins(plan.total, spc)} мин
                </span>
              </div>
            ) : (
              <div className="tc-num">
                <span className="tc-done">{live.length ? 'На сегодня всё' : 'Пока пусто'}</span>
              </div>
            )}
          </div>
          {streak.current > 0 && (
            <span className="streak-chip">
              <Flame size={15} active animated={streak.todayDone} /> {streak.current}
            </span>
          )}
        </div>

        {plan.total > 0 && (
          <div className="tc-parts">
            {plan.wrong.length > 0 && <Part n={plan.wrong.length} label="не знаю" tone="again" />}
            {plan.checks.length > 0 && <Part n={plan.checks.length} label="проверка" tone="easy" />}
            {plan.fresh.length > 0 && <Part n={plan.fresh.length} label={plural(plan.fresh.length, 'новая', 'новые', 'новых')} tone="good" />}
          </div>
        )}

        <div className="tc-progress" aria-label={`Сегодня пройдено ${today.n}`}>
          <motion.i initial={false} animate={{ scaleX: doneShare }} transition={liquid} />
        </div>
        <div className="tc-foot">
          {today.n > 0 ? `Пройдено сегодня: ${today.n}` : live.length ? (plan.total ? 'Ещё не начинал' : 'Новые придут завтра') : 'Создай раздел или импортируй колоду'}
        </div>

        {live.length > 0 ? (
          <div className="row" style={{ gap: 10, marginTop: 16 }}>
            {plan.total > 0 && (
              <motion.button className="btn primary" style={{ flex: 1 }} whileTap={{ scale: 0.97 }} onClick={() => go('/study/all')}>
                <Play size={15} fill="currentColor" /> Начать
              </motion.button>
            )}
            <motion.button className="btn secondary" style={{ flex: plan.total ? '0 0 auto' : 1, padding: '0 18px' }} whileTap={{ scale: 0.97 }} onClick={() => setGoOpen(true)}>
              <Shuffle size={16} /> Погнали
            </motion.button>
          </div>
        ) : (
          <div className="row" style={{ gap: 10, marginTop: 16 }}>
            <button className="btn primary" style={{ flex: 1 }} onClick={() => setNewSection(true)}>
              Создать раздел
            </button>
            <button className="btn secondary" onClick={() => go('/import')}>
              Импорт
            </button>
          </div>
        )}
      </motion.div>

      {live.length > 0 && (
        <>
          <div className="section-label">
            <span className="mono-label">Разделы</span>
            <button onClick={() => setNewSection(true)}>+ Раздел</button>
          </div>
          <motion.div className="card list-card" {...enter(2)}>
            {live.map((s) => (
              <SectionRow key={s.id} section={s} plan={plan.bySection[s.id]} />
            ))}
          </motion.div>
        </>
      )}

      <PilesCard onPick={setPile} />
      {plan.freshTotal > 0 && <NewQueue total={plan.freshTotal} limit={plan.limit} introduced={plan.introduced} />}

      <SectionEditor open={newSection} onClose={() => setNewSection(false)} />
      <CreateSheet open={create} onClose={() => setCreate(false)} onNewSection={() => setNewSection(true)} />
      <GoSheet open={goOpen} onClose={() => setGoOpen(false)} scope="all" />
      <CategorySheet cat={pile?.cat || null} ids={pile?.ids || []} onClose={() => setPile(null)} />
    </div>
  )
}

function Part({ n, label, tone }) {
  return (
    <span className={`tc-part ${tone}`}>
      <b>{n}</b> {label}
    </span>
  )
}

// Строка раздела: значок, название, что в плане, полоса «знаю / не знаю / не пройдено»
function SectionRow({ section, plan }) {
  const decks = useStore((s) => s.decks)
  const ids = useMemo(
    () =>
      Object.values(decks)
        .filter((d) => d.section_id === section.id && !d.deleted)
        .map((d) => d.id),
    [decks, section.id],
  )
  const comp = useComposition(ids)
  const c = color(section.color)
  const due = plan ? plan.wrong + plan.checks + plan.fresh : 0
  const sub = due
    ? [plan.wrong + plan.checks && `${plan.wrong + plan.checks} повторить`, plan.fresh && `${plan.fresh} ${plural(plan.fresh, 'новая', 'новые', 'новых')}`].filter(Boolean).join(' · ')
    : comp.total
      ? `${comp.total} ${plural(comp.total, 'карточка', 'карточки', 'карточек')} · ${ids.length} ${plural(ids.length, 'колода', 'колоды', 'колод')}`
      : 'Пока пусто'
  return (
    <div className="sec-row press" role="button" tabIndex={0} onClick={() => go(`/s/${section.id}`)} style={{ '--c': c.from }}>
      <div className="sec-ico">{section.emoji || '📚'}</div>
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="sec-name">{section.name}</div>
        <div className="sec-sub">{sub}</div>
        {comp.total > 0 && (
          <div className="sec-bar" aria-hidden="true">
            <i className="known" style={{ flexGrow: comp.known }} />
            <i className="unknown" style={{ flexGrow: comp.unknown }} />
            <i className="todo" style={{ flexGrow: comp.todo }} />
          </div>
        )}
      </div>
      {due > 0 ? (
        <motion.button
          className="sec-play"
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation()
            go(`/study/s:${section.id}`)
          }}
          aria-label={`Учить «${section.name}»: ${due}`}
        >
          <Play size={12} fill="currentColor" /> {due}
        </motion.button>
      ) : (
        <ChevronRight size={18} className="faint" />
      )}
    </div>
  )
}

// Две общие кучки по всем разделам: «Не знаю» и «Знаю». Нажал — список карточек и кнопка «Повторить эти»
function PilesCard({ onPick }) {
  const decks = useStore((s) => s.decks)
  const ids = useMemo(() => Object.values(decks).filter((d) => !d.deleted).map((d) => d.id), [decks])
  const comp = useComposition(ids)
  if (!comp.total) return null
  const tile = (k, label, hint) => (
    <motion.button className={`pile-tile ${k}`} whileTap={{ scale: 0.96 }} disabled={!comp[k]} onClick={() => onPick({ cat: k, ids: comp.ids[k] })}>
      <b className="tnum">{comp[k]}</b>
      <span>{label}</span>
      <small>{hint}</small>
    </motion.button>
  )
  return (
    <>
      <div className="section-label">
        <span className="mono-label">Мои кучки</span>
      </div>
      <motion.div className="piles-home" {...enter(3)}>
        {tile('unknown', 'Не знаю', 'повторить эти')}
        {tile('known', 'Знаю', 'освежить')}
      </motion.div>
    </>
  )
}

// Очередь новых: сколько ждёт, по сколько в день и когда закончится. Лимит меняется прямо здесь
function NewQueue({ total, limit, introduced }) {
  const days = limit ? Math.ceil(total / limit) : 0
  const set = (v) => updateSettings({ newPerDay: Math.max(0, Math.min(100, v)) })
  return (
    <motion.div className="card new-queue" {...enter(4)}>
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="nq-title">
          Новых в очереди: {total}
        </div>
        <div className="nq-sub">
          {limit ? `по ${limit} в день · хватит на ${days} ${plural(days, 'день', 'дня', 'дней')}` : 'новые на паузе'}
          {introduced > 0 && ` · сегодня начато ${introduced}`}
        </div>
      </div>
      <div className="stepper">
        <button onClick={() => set(limit - 5)} aria-label="Меньше новых в день">
          <Minus size={15} />
        </button>
        <b className="tnum">{limit}</b>
        <button onClick={() => set(limit + 5)} aria-label="Больше новых в день">
          <Plus size={15} />
        </button>
      </div>
    </motion.div>
  )
}
