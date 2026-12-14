import { motion } from 'framer-motion'

// Свои иконки таб-бара: на сетке 24×24, линия 1.6, скругления как у системных SF Symbols.
// Неактивная — тонкий контур, активная — та же форма, залитая цветом вкладки (как в iOS),
// а при выборе иконка мягко «отпружинивает».

const spring = { type: 'spring', stiffness: 520, damping: 22 }

function Frame({ on, children }) {
  return (
    <motion.svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={false}
      animate={{ scale: on ? [0.86, 1.08, 1] : 1 }}
      transition={{ duration: 0.42, times: [0, 0.55, 1], ease: 'easeOut' }}
      aria-hidden="true"
    >
      {children}
    </motion.svg>
  )
}

const fill = (on) => ({ fill: on ? 'currentColor' : 'transparent', transition: 'fill 0.25s ease' })
// Непрозрачная заливка цветом фона таб-бара — чтобы передняя фигура закрывала заднюю
const solid = (on) => ({ fill: on ? 'currentColor' : 'var(--tab-bg)', transition: 'fill 0.25s ease' })

// Привычки: календарный лист, внутри — отмеченные дни
export function HabitsIcon({ on }) {
  return (
    <Frame on={on}>
      <rect x="3.5" y="4.5" width="17" height="16" rx="4" style={fill(on)} />
      <path d="M8 2.8v3.4M16 2.8v3.4" />
      <path d="M8.2 13.2l2.4 2.4 5.2-5.2" strokeWidth="1.8" style={{ stroke: on ? 'var(--tab-ink)' : 'currentColor', transition: 'stroke 0.25s' }} />
    </Frame>
  )
}

// Карточки: две карточки веером
export function CardsIcon({ on }) {
  return (
    <Frame on={on}>
      <rect x="7" y="3.5" width="12.5" height="15" rx="3" transform="rotate(8 13.25 11)" opacity={on ? 0.45 : 1} style={fill(on)} />
      <rect x="4.5" y="5.5" width="12.5" height="15" rx="3" style={{ ...solid(on), stroke: on ? 'var(--tab-ink)' : 'currentColor' }} />
    </Frame>
  )
}

// Helik: облачко реплики, внутри — искра
export function HelikIcon({ on }) {
  return (
    <Frame on={on}>
      <path d="M12 3.8c4.7 0 8.5 3.1 8.5 7.1S16.7 18 12 18c-.9 0-1.8-.1-2.6-.3L4.6 20l1.3-3.6C4.4 15 3.5 13.1 3.5 10.9c0-4 3.8-7.1 8.5-7.1z" style={fill(on)} />
      <path
        d="M12 7.4l.85 2.25 2.25.85-2.25.85L12 13.6l-.85-2.25-2.25-.85 2.25-.85z"
        strokeWidth="1.2"
        style={{ fill: on ? 'var(--tab-ink)' : 'currentColor', stroke: on ? 'var(--tab-ink)' : 'currentColor', transition: 'fill 0.25s, stroke 0.25s' }}
      />
    </Frame>
  )
}

// Статистика: три столбца разной высоты со скруглёнными верхами
export function StatsIcon({ on }) {
  return (
    <Frame on={on}>
      <rect x="4" y="12" width="4" height="8.5" rx="1.6" style={fill(on)} />
      <rect x="10" y="7" width="4" height="13.5" rx="1.6" style={fill(on)} />
      <rect x="16" y="3.5" width="4" height="17" rx="1.6" style={fill(on)} />
    </Frame>
  )
}

// Настройки: два ползунка — спокойнее и «дороже», чем шестерёнка
export function SettingsIcon({ on }) {
  return (
    <Frame on={on}>
      <path d="M4 7.5h2.4M11.6 7.5H20M4 16.5h8.4M17.6 16.5H20" />
      <circle cx="9" cy="7.5" r="2.6" style={fill(on)} />
      <circle cx="15" cy="16.5" r="2.6" style={fill(on)} />
    </Frame>
  )
}
