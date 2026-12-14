// Цвета разделов — пастельные пары в тон привычкам, без кислотности, читаются на светлой и тёмной теме
export const PALETTE = [
  { id: 'indigo', from: '#7d84a8', to: '#9a8fb3' },
  { id: 'ocean', from: '#6f97ad', to: '#7d8fb0' },
  { id: 'mint', from: '#7fa58d', to: '#6f9aa3' },
  { id: 'sunset', from: '#cf8f6a', to: '#c48394' },
  { id: 'rose', from: '#c27f86', to: '#a68aae' },
  { id: 'amber', from: '#cfa262', to: '#cf8f6a' },
  { id: 'lime', from: '#9fb07a', to: '#7fa58d' },
  { id: 'slate', from: '#8a939c', to: '#6e7781' },
]

export const color = (id) => PALETTE.find((p) => p.id === id) || PALETTE[0]
export const gradient = (id, angle = 135) => {
  const c = color(id)
  return `linear-gradient(${angle}deg, ${c.from}, ${c.to})`
}

// Эмодзи для разделов — на iPhone они рисуются фирменными эмодзи Apple
export const EMOJIS = [
  '💼', '📱', '💻', '⌨️', '🧠', '💡', '🧩', '⚙️', '🛠️', '🐞', '🚀', '🎯',
  '📚', '📖', '📝', '✍️', '🎓', '🔤', '🗣️', '💬', '🇬🇧', '🇺🇸', '🇩🇪', '🇫🇷',
  '🇪🇸', '🇮🇹', '🇯🇵', '🇨🇳', '🌍', '🧪', '🔬', '🧬', '📊', '📈', '🧮', '💰',
  '🏆', '⭐️', '🔥', '⚡️', '🌱', '🍀', '🎨', '🎵', '🏋️', '🧘', '❤️', '🌙',
]

export function pickEmoji(name = '') {
  const n = name.toLowerCase()
  if (/англ|english|word|слов|vocab/.test(n)) return '🇬🇧'
  if (/собес|interview|ios|swift|uikit/.test(n)) return '💼'
  return '📚'
}

// «🍳 Кухня» → { icon: '🍳', title: 'Кухня' }: эмодзи в начале имени колоды становится её значком
const LEAD_EMOJI = /^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|\p{Regional_Indicator}{2})\s+/u
export function splitEmoji(name = '') {
  const m = name.match(LEAD_EMOJI)
  return m ? { icon: m[1], title: name.slice(m[0].length) } : { icon: null, title: name }
}
