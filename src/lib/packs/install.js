import { getState, upsertRows, uid, askSyncDecision } from '../store'
import { stripHtml } from '../check'
import { THEMES, THEMES_SECTION } from './en/index.js'

const norm = (s) => stripHtml(s || '').trim().toLowerCase().replace(/\s+/g, ' ')
const SOURCE = /^1000 базовых/i

// «Английский по темам»: раскладывает старую колоду «1000 базовых английских слов» по темам
// (карточки переезжают целиком — с ответами и прогрессом) и добавляет новые слова.
// Повторный запуск безопасен: колоды ищутся по имени, дубли не добавляются.
export function installThemes() {
  const st = getState()
  const live = (o) => Object.values(o).filter((x) => !x.deleted)
  const sections = live(st.sections)
  const decks = live(st.decks)
  const notes = live(st.notes)

  const sourceDecks = decks.filter((d) => d.kind === 'vocab' && SOURCE.test(d.name))
  // Раздел: там, где лежат старые слова, иначе «Английский», иначе новый
  let section =
    (sourceDecks[0] && st.sections[sourceDecks[0].section_id]) ||
    sections.find((s) => norm(s.name) === norm(THEMES_SECTION) || s.name === 'english-1000-words')
  const changedSections = []
  if (!section) {
    section = { id: uid(), name: THEMES_SECTION, emoji: '🇬🇧', color: 'ocean', sort: sections.length, deleted: false, goal: null }
    changedSections.push(section)
  } else if (/^[a-z0-9_-]+$/.test(section.name)) {
    // Имя от файла импорта («english-1000-words») — заменяем на человеческое
    section = { ...section, name: THEMES_SECTION }
    changedSections.push(section)
  }

  const inSection = decks.filter((d) => d.section_id === section.id)
  let sort = Math.max(0, ...inSection.map((d) => d.sort || 0)) + 1
  const newDecks = []
  const deckFor = {}
  for (const t of THEMES) {
    const found = inSection.find((d) => norm(d.name) === norm(t.name))
    if (found) deckFor[t.id] = found
    else {
      const d = { id: uid(), section_id: section.id, name: t.name, kind: 'vocab', sort: sort++, deleted: false }
      newDecks.push(d)
      deckFor[t.id] = d
    }
  }

  // 1. Переезд старых слов: только явно перечисленные в теме (old) — так у слов с двумя
  //    значениями (fall — падать / осень) переезжает именно то, что было в колоде
  const sourceIds = new Set(sourceDecks.map((d) => d.id))
  const fromSource = new Map()
  for (const n of notes) if (sourceIds.has(n.deck_id) && !fromSource.has(norm(n.front))) fromSource.set(norm(n.front), n)
  const moved = []
  const taken = new Set()
  for (const t of THEMES)
    for (const w of t.old) {
      const n = fromSource.get(norm(w))
      if (!n || taken.has(n.id)) continue
      taken.add(n.id)
      moved.push({ ...n, deck_id: deckFor[t.id].id })
    }

  // 2. Новые слова: пропускаем всё, что уже есть в любой словарной колоде
  const vocabDecks = new Set(decks.filter((d) => d.kind === 'vocab').map((d) => d.id))
  const known = new Set(notes.filter((n) => vocabDecks.has(n.deck_id)).map((n) => norm(n.front)))
  const now = Date.now()
  const added = []
  for (const t of THEMES)
    for (const c of t.cards) {
      const k = norm(c.front)
      if (known.has(k)) continue
      known.add(k)
      added.push({
        id: uid(),
        deck_id: deckFor[t.id].id,
        front: c.front,
        back: c.back,
        extra: c.extra,
        format: 'md',
        tags: [],
        srs: {},
        suspended: false,
        deleted: false,
        created_at: now + added.length,
      })
    }

  // 3. Старая колода: опустела — убираем; что-то осталось — оставляем как «Разное» в конце
  const leftover = (id) => notes.filter((n) => n.deck_id === id && !taken.has(n.id)).length
  const oldDecks = sourceDecks.map((d) => (leftover(d.id) ? { ...d, name: '🧺 Разное', sort: sort++ } : { ...d, deleted: true }))

  upsertRows('sections', changedSections)
  upsertRows('decks', [...newDecks, ...oldDecks])
  upsertRows('notes', moved)
  upsertRows('notes', added, { hold: true })
  if (added.length) askSyncDecision(`Английский по темам: ${added.length} новых слов`)
  return { sectionId: section.id, sections: changedSections.length && !st.sections[section.id] ? 1 : 0, decks: newDecks.length, notes: added.length, moved: moved.length }
}

export const THEMES_TOTAL = THEMES.reduce((a, t) => a + t.cards.length, 0)
export const THEMES_COUNT = THEMES.length
