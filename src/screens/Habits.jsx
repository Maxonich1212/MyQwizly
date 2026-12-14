import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { Plus, LayoutGrid, Rows3, CalendarDays, CalendarCheck, StickyNote, Pencil, ArrowUpDown, Archive, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { patch, remove } from '../lib/store'
import { useHabits, useHabitLogs, progressOf, isScheduled, tapHabit, habitStats, targetOf, createdDay, setNote, healBackdated, migrateColors } from '../lib/habits'
import { addDays, dayKey, parseKey, fmtDay, monthName, plural, toKey } from '../lib/day'
import { go } from '../lib/ui'
import HabitIcon from '../components/HabitIcon'
import { promptDialog, confirmDialog } from '../components/Dialog'
import { LiquidCheck, DotGrid, MonthDots, ContextMenu, Pills, useLongPress, liquid } from '../components/fluid'
import { toast } from '../components/ui'
import { HabitEditor, ValueSheet } from '../components/HabitEditor'

// Один экран, три представления по кругу: двойной тап по свободному месту (или тап по значку в шапке)
// переключает список недели → плитки месяца → большие карточки. Кнопки переключения больше не занимают место
const VIEWS = [
  { value: 'week', icon: Rows3, label: 'Неделя' },
  { value: 'month', icon: CalendarDays, label: 'Месяц' },
  { value: 'grid', icon: LayoutGrid, label: 'Карточки' },
]

// Двойной тап засчитываем только по «пустому» месту: по кнопкам, клеткам и плиткам тап отмечает привычку
const INTERACTIVE = 'button, a, input, textarea, .cell, .press, .chips, .tiles .tile'

const TEMPLATES = [
  { name: 'Зарядка', icon: 'activity', color: '#f4c34a' },
  { name: 'LeetCode', icon: 'code', color: '#6fd98a', description: 'Одна задача в день' },
  { name: 'Английский', icon: 'lang', color: '#5ab1f5', description: 'Карточки в MyQwizly' },
  { name: 'Чтение', icon: 'book', color: '#a284f5', tracking: 'count', target: 20, unit: 'стр' },
  { name: 'Вода', icon: 'water', color: '#5ccbe8', tracking: 'count', target: 8, unit: 'стак.' },
  { name: 'Без соцсетей', icon: 'screen', color: '#f2706b', kind: 'quit' },
]

export default function Habits() {
  const habits = useHabits()
  const logs = useHabitLogs()
  const [view, setView] = useState(() => {
    const v = localStorage.getItem('mq-hview2')
    return VIEWS.some((x) => x.value === v) ? v : 'week'
  })
  const lastTap = useRef(0)
  const [cat, setCat] = useState('all')
  const [editor, setEditor] = useState(null) // null | {} (новая) | habit | шаблон
  const [menu, setMenu] = useState(null)
  const [valueFor, setValueFor] = useState(null)
  // За какой день ставятся галочки: сегодня или вчера (если забыл отметить вечером)
  const [markYesterday, setMarkYesterday] = useState(false)
  const markDay = markYesterday ? addDays(dayKey(), -1) : dayKey()
  useEffect(() => healBackdated(habits, logs), [habits, logs])
  useEffect(() => migrateColors(habits), [habits])

  const cats = useMemo(() => [...new Set(habits.map((h) => h.category).filter(Boolean))], [habits])
  const list = cat === 'all' ? habits : habits.filter((h) => h.category === cat)
  const doneToday = habits.filter((h) => isScheduled(h, markDay) && progressOf(h, logs[h.id]?.[markDay]) >= 1).length
  const dueToday = habits.filter((h) => isScheduled(h, markDay)).length

  const cycleView = () => {
    const i = VIEWS.findIndex((v) => v.value === view)
    const next = VIEWS[(i + 1) % VIEWS.length]
    setView(next.value)
    localStorage.setItem('mq-hview2', next.value)
    navigator.vibrate?.(8)
    if (!localStorage.getItem('mq-hview-hint')) {
      localStorage.setItem('mq-hview-hint', '1')
      toast('Двойной тап по свободному месту — сменить вид')
    }
  }

  const onScreenTap = (e) => {
    if (e.target.closest(INTERACTIVE)) return
    const now = e.timeStamp
    if (now - lastTap.current < 320) {
      lastTap.current = 0
      cycleView()
    } else lastTap.current = now
  }
  const current = VIEWS.find((v) => v.value === view)

  const tap = (h, day) => (h.tracking === 'measure' && h.kind !== 'quit' ? setValueFor({ h, day }) : tapHabit(h, day))

  function openMenu(h, at) {
    const idx = habits.findIndex((x) => x.id === h.id)
    setMenu({
      at,
      items: [
        { label: 'Отметить вчера', icon: <CalendarCheck size={20} />, onClick: () => tap(h, addDays(dayKey(), -1)) },
        {
          label: 'Заметка на сегодня',
          icon: <StickyNote size={20} />,
          onClick: async () => {
            const n = await promptDialog({ title: 'Заметка на сегодня', value: logs[h.id]?.[dayKey()]?.note || '', placeholder: 'Как прошло?', ok: 'Сохранить' })
            if (n != null) setNote(h, dayKey(), n.trim())
          },
        },
        { label: 'Изменить', icon: <Pencil size={20} />, onClick: () => setEditor(h) },
        {
          label: idx > 0 ? 'Поднять выше' : 'Опустить ниже',
          icon: <ArrowUpDown size={20} />,
          onClick: () => {
            const other = habits[idx > 0 ? idx - 1 : idx + 1]
            if (!other) return
            patch('habits', h.id, { sort: other.sort })
            patch('habits', other.id, { sort: h.sort })
          },
        },
        '-',
        { label: 'В архив', icon: <Archive size={20} />, onClick: () => patch('habits', h.id, { archived: true }) },
        { label: 'Удалить', icon: <Trash2 size={20} />, danger: true, onClick: async () => (await confirmDialog({ title: `Удалить «${h.name}»?`, text: 'Привычка попадёт в корзину — вернуть можно в Настройках.', ok: 'Удалить', danger: true })) && remove('habits', h.id) },
      ],
    })
  }

  return (
    <div className="screen habits-screen" onClick={onScreenTap}>
      <div className="head habits-head">
        <div className="grow">
          {/* Строка дня — она же переключатель «сегодня / вчера» (если забыл отметить вечером) */}
          <button className={`day-switch ${markYesterday ? 'warm' : ''}`} onClick={() => setMarkYesterday(!markYesterday)}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={String(markYesterday)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={liquid}>
                {markYesterday ? 'Вчера' : 'Сегодня'}, {fmtDay(markDay)}
              </motion.span>
            </AnimatePresence>
            <ChevronRight size={13} strokeWidth={2.4} style={{ transform: 'rotate(90deg)' }} />
          </button>
          <h1 className="title" style={{ margin: '2px 0 0' }}>
            Привычки
          </h1>
        </div>
        {habits.length > 0 && (
          <motion.button className="round ghost view-ico" whileTap={{ scale: 0.88 }} transition={liquid} onClick={cycleView} aria-label={`Вид: ${current.label}. Сменить`}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={view} initial={{ opacity: 0, scale: 0.5, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.5, rotate: 30 }} transition={liquid} style={{ display: 'grid' }}>
                <current.icon size={19} strokeWidth={1.8} />
              </motion.span>
            </AnimatePresence>
          </motion.button>
        )}
        <motion.button className="round accent" whileTap={{ scale: 0.88 }} transition={liquid} onClick={() => setEditor({})} aria-label="Новая привычка">
          <Plus size={21} strokeWidth={2.2} />
        </motion.button>
      </div>

      {dueToday > 0 && <DayProgress habits={habits} logs={logs} day={markDay} done={doneToday} due={dueToday} />}

      {cats.length > 0 && (
        <Pills
          id="hcat"
          value={cat}
          onChange={setCat}
          items={[{ value: 'all', label: 'Все' }, ...cats.map((c) => ({ value: c, label: c }))]}
        />
      )}

      {habits.length === 0 ? (
        <Empty onCreate={(t) => setEditor(t || {})} />
      ) : (
        <LayoutGroup>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            >
              {view === 'grid' && (
                <div className="col" style={{ gap: 12 }}>
                  <AnimatePresence initial={false}>
                    {list.map((h, i) => (
                      <HabitCard key={h.id} h={h} logs={logs[h.id] || {}} i={i} day={markDay} onTap={(d) => tap(h, d)} onMenu={(at) => openMenu(h, at)} />
                    ))}
                  </AnimatePresence>
                </div>
              )}
              {view === 'week' && <WeekView list={list} logs={logs} onTap={tap} onMenu={openMenu} />}
              {view === 'month' && <MonthView list={list} logs={logs} day={markDay} onTap={tap} onMenu={openMenu} />}
            </motion.div>
          </AnimatePresence>
        </LayoutGroup>
      )}

      <ContextMenu at={menu?.at} items={menu?.items || []} onClose={() => setMenu(null)} />
      <HabitEditor open={!!editor} habit={editor?.id ? editor : null} preset={editor && !editor.id ? editor : null} onClose={() => setEditor(null)} categories={cats} />
      <ValueSheet target={valueFor} logs={logs} onClose={() => setValueFor(null)} />
    </div>
  )
}

// Прогресс дня: по сегменту на каждую привычку по расписанию, сегмент наливается её цветом
function DayProgress({ habits, logs, day, done, due }) {
  const list = habits.filter((h) => isScheduled(h, day))
  return (
    <div className="day-progress">
      <div className="dp-bar">
        {list.map((h) => {
          const p = progressOf(h, logs[h.id]?.[day])
          return (
            <span key={h.id} style={{ '--c': h.color }}>
              <motion.i initial={false} animate={{ scaleX: p }} transition={liquid} />
            </span>
          )
        })}
      </div>
      <div className="dp-text">
        {done === due ? 'Всё отмечено' : `${done} из ${due}`}
      </div>
    </div>
  )
}

function HabitCard({ h, logs, i, day, onTap, onMenu }) {
  const today = day
  const st = useMemo(() => habitStats(h, logs), [h, logs])
  const log = logs[today]
  const p = progressOf(h, log)
  const lp = useLongPress(onMenu)
  const scheduled = isScheduled(h, today)
  const countLabel = h.tracking !== 'check' && h.kind !== 'quit' ? `${log?.value || 0}/${targetOf(h)}` : null
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: Math.min(i, 6) * 0.04 }}
      className="tint-card habit-card press"
      style={{ '--c': h.color }}
      onClick={() => !lp.fired() && go(`/h/${h.id}`)}
      {...lp.handlers}
    >
      <div className="top">
        <div className="ico-sq">
          <HabitIcon name={h.icon} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3>{h.name}</h3>
          {h.description && <div className="desc">{h.description}</div>}
        </div>
        {scheduled || p > 0 ? (
          <LiquidCheck progress={p} color={h.color} onTap={() => onTap(today)} label={countLabel} onLongPress={onMenu} />
        ) : (
          <span className="mono-label" style={{ fontSize: 10 }}>
            выходной
          </span>
        )}
      </div>
      <DotGrid level={(d) => (isScheduled(h, d) || progressOf(h, logs[d]) > 0 ? progressOf(h, logs[d]) : null)} color={h.color} from={createdDay(h)} />
      <div className="row mono-label" style={{ marginTop: 12, fontSize: 10.5, gap: 14 }}>
        <span style={{ color: st.current ? h.color : undefined }}>
          ● серия {st.current} {st.unit === 'week' ? 'нед' : 'дн'}
        </span>
        <span>лучшая {st.best}</span>
        <span className="spacer" />
        <span>{Math.round(st.rate * 100)}% · 30 дн</span>
      </div>
    </motion.div>
  )
}

function WeekView({ list, logs, onTap, onMenu }) {
  const today = dayKey()
  const days = Array.from({ length: 5 }, (_, i) => addDays(today, i - 4))
  const wdn = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
  return (
    <>
      <div className="card week-table">
        <div className="week-row" style={{ paddingTop: 14, paddingBottom: 12 }}>
          <span className="mono-label">
            {list.length} {plural(list.length, 'привычка', 'привычки', 'привычек')}
          </span>
          {days.map((d) => (
            <div key={d} className={`week-head ${d === today ? 'today' : ''}`}>
              {wdn[parseKey(d).getDay()]}
              <b>{Number(d.slice(8))}</b>
            </div>
          ))}
        </div>
        {list.map((h) => (
          <WeekRow key={h.id} h={h} logs={logs[h.id] || {}} days={days} onTap={onTap} onMenu={onMenu} />
        ))}
      </div>
    </>
  )
}

function WeekRow({ h, logs, days, onTap, onMenu }) {
  const lp = useLongPress((at) => onMenu(h, at))
  return (
    <div className="week-row" style={{ '--c': h.color }}>
      <button className="name" onClick={() => !lp.fired() && go(`/h/${h.id}`)} {...lp.handlers}>
        <div className="ico-sq sm">
          <HabitIcon name={h.icon} size={16} />
        </div>
        <span>{h.name}</span>
      </button>
      {days.map((d) => {
        const before = d < createdDay(h)
        const sched = isScheduled(h, d)
        const p = progressOf(h, logs[d])
        // Нерабочий день и день до создания тоже можно отметить: сделал — значит сделал
        return (
          <motion.button key={d} className={`cell ${(before || !sched) && !p ? 'off' : ''}`} whileTap={{ scale: 0.85 }} transition={liquid} onClick={() => onTap(h, d)} aria-label={d}>
            <motion.i
              style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: h.color, borderRadius: 11 }}
              initial={false}
              animate={{ height: `${p * 100}%`, opacity: p > 0 ? 1 : 0 }}
              transition={liquid}
            />
          </motion.button>
        )
      })}
    </div>
  )
}

// Уровень клетки: число 0..1, 'pre' — привычки ещё не было, null — выходной по расписанию (не пропуск)
function dayLevel(h, logs, d) {
  const p = progressOf(h, logs[d])
  if (d < createdDay(h)) return p > 0 ? p : 'pre'
  if (!isScheduled(h, d) && p === 0) return null
  return p
}

const MONTHS_IN = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре']

function MonthView({ list, logs, day, onTap, onMenu }) {
  const [offset, setOffset] = useState(0)
  const base = parseKey(dayKey())
  const month = new Date(base.getFullYear(), base.getMonth() + offset, 1, 12)
  const monthEnd = toKey(new Date(month.getFullYear(), month.getMonth() + 1, 0, 12))
  const existed = list.filter((h) => createdDay(h) <= monthEnd)
  return (
    <>
      <div className="row" style={{ marginBottom: 12, gap: 8 }}>
        <button className="round" style={{ width: 38, height: 38 }} onClick={() => setOffset(offset - 1)} aria-label="Назад">
          <ChevronLeft size={18} />
        </button>
        <span className="pill" style={{ height: 38 }}>
          {monthName(month.getMonth())} {month.getFullYear()}
        </span>
        <button className="round" style={{ width: 38, height: 38, opacity: offset >= 0 ? 0.35 : 1 }} disabled={offset >= 0} onClick={() => setOffset(offset + 1)} aria-label="Вперёд">
          <ChevronRight size={18} />
        </button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {/* Только привычки, которые уже существовали в этом месяце; если их не было — серая заглушка */}
        {existed.length ? (
          <motion.div key={offset} className="tiles" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={liquid}>
            {existed.map((h) => (
              <MonthTile key={h.id} h={h} logs={logs[h.id] || {}} month={month} day={day} onTap={onTap} onMenu={onMenu} />
            ))}
          </motion.div>
        ) : (
          <motion.div key={offset} className="month-empty" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={liquid} aria-disabled="true">
            <div className="month-empty-ghosts" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="ghost-tile">
                  <i />
                  <div className="ghost-dots">
                    {Array.from({ length: 28 }, (_, j) => (
                      <span key={j} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="month-empty-text">
              <b>Привычек ещё не было</b>
              <span>
                В {MONTHS_IN[month.getMonth()]} {month.getFullYear()} ты ничего не отслеживал
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// Плитка календаря: название слева, отметка справа, выполненная — подсвечивается цветом привычки
function MonthTile({ h, logs, month, day, onTap, onMenu }) {
  const lp = useLongPress((at) => onMenu(h, at))
  const today = day
  const p = progressOf(h, logs[today])
  const done = p >= 1
  const countLabel = h.tracking !== 'check' && h.kind !== 'quit' && p < 1 ? `${logs[today]?.value || 0}` : null
  return (
    <motion.div
      className={`tint-card tile press ${done ? 'done' : ''}`}
      style={{ '--c': h.color }}
      onClick={() => !lp.fired() && go(`/h/${h.id}`)}
      {...lp.handlers}
      initial={false}
      animate={done ? { scale: [1, 1.035, 1] } : { scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="tile-head">
        <div className="tile-name">{h.name}</div>
        <LiquidCheck round size={22} progress={p} color={h.color} label={countLabel} onTap={() => onTap(h, today)} onLongPress={(at) => onMenu(h, at)} />
      </div>
      <MonthDots month={month} color={h.color} level={(d) => dayLevel(h, logs, d)} />
    </motion.div>
  )
}

function Empty({ onCreate }) {
  const demo = (d) => {
    const n = Number(d.slice(8)) + Number(d.slice(5, 7)) * 3
    return n % 3 === 0 ? 0 : (n % 5) / 4
  }
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={liquid}>
      <div className="tint-card habit-card" style={{ '--c': '#8487f5', marginBottom: 18 }}>
        <div className="top">
          <div className="ico-sq">
            <HabitIcon name="sparkles" />
          </div>
          <div style={{ flex: 1 }}>
            <h3>Первая привычка</h3>
            <div className="desc">Отмечай каждый день — точки сложатся в картину</div>
          </div>
        </div>
        <DotGrid level={demo} color="#8487f5" />
      </div>
      <div className="mono-label" style={{ margin: '0 4px 10px' }}>
        Быстрый старт
      </div>
      <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
        {TEMPLATES.map((t) => (
          <motion.button key={t.name} className="pill" whileTap={{ scale: 0.94 }} onClick={() => onCreate(t)} style={{ color: t.color }}>
            <span>
              <HabitIcon name={t.icon} size={17} />
              <span style={{ color: 'var(--text)' }}>{t.name}</span>
            </span>
          </motion.button>
        ))}
      </div>
      <button className="btn primary block" onClick={() => onCreate()} style={{ marginTop: 6 }}>
        <Plus size={18} /> Своя привычка
      </button>
    </motion.div>
  )
}
