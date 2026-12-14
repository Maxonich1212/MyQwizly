import { BASICS } from './basics.js'
import { HOME } from './home.js'
import { FOOD } from './food.js'
import { PERSON } from './person.js'
import { WORLD } from './world.js'
import { LIFE } from './life.js'
import { EXTRA } from './extra.js'
import { MORE } from './more.js'
import { EXTRA2 } from './extra2.js'
import { EXTRA3 } from './extra3.js'
import { MORE2 } from './more2.js'

// Порядок колод = порядок изучения: основа языка вперемешку с темами из жизни,
// чтобы уже с первых дней можно было собрать фразу о доме, еде и себе
const ORDER = [
  'hello', 'pronouns', 'family', 'verbs1', 'house', 'numbers', 'routine', 'homephrases', 'fruitveg', 'adj', 'kitchen', 'body',
  'products', 'grammar', 'dishes', 'clothes', 'time', 'drinks', 'bath', 'verbs2', 'colors', 'bedroom', 'opposites',
  'street', 'feelings', 'adj2', 'furniture', 'transport', 'shops', 'shopphrases', 'cooking', 'health', 'money', 'cleaning', 'nature', 'looks',
  'senses', 'animals', 'smalltalk', 'verbs5', 'adverbs', 'countries', 'phone', 'nouns', 'questions', 'gadgets', 'jobs', 'work', 'verbs3', 'stuff', 'tools', 'it', 'study', 'phrasal', 'travel', 'tripphrases',
  'sport', 'garden', 'beach', 'fun', 'kids', 'holidays', 'car', 'documents', 'safety', 'materials', 'space', 'abstract',
]

const ALL = [...BASICS, ...HOME, ...FOOD, ...PERSON, ...WORLD, ...LIFE, ...EXTRA, ...EXTRA2, ...EXTRA3]

// «front | перевод | пример» → карточка
function parseWords(text) {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [front, back, example] = l.split('|').map((x) => x.trim())
      return { front, back, extra: example ? { example } : {} }
    })
}

export const THEMES = ORDER.map((id) => ALL.find((t) => t.id === id)).map((t) => ({
  id: t.id,
  name: t.name,
  old: t.old ? t.old.split('|').map((x) => x.trim()).filter(Boolean) : [],
  cards: parseWords(t.words + (MORE[t.id] || '') + (MORE2[t.id] || '')),
}))

export const THEMES_SECTION = 'Английский'
