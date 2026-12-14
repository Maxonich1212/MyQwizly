import { getState, upsertRows, uid, askSyncDecision } from '../store'
import { saveMedia } from '../media'
import { PALETTE, pickEmoji } from '../palette'
import { plural } from '../day'

export async function parseFile(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.apkg') || name.endsWith('.colpkg')) {
    const { parseApkg } = await import('./apkg')
    return parseApkg(file)
  }
  const text = await file.text()
  if (name.endsWith('.json') || name.endsWith('.jsonl') || (name.endsWith('.txt') && /^\s*[[{]/.test(text))) {
    const { parseJson } = await import('./json')
    return parseJson(text)
  }
  // Текст и таблицы: экспорт Quizlet (таб), CSV из таблиц, строки «слово — перевод»
  if (/\.(txt|csv|tsv|tab)$/.test(name)) return parseText(text, file.name.replace(/\.[^.]+$/, ''), name.endsWith('.csv'))
  throw new Error('Поддерживаются .apkg, .json, .txt, .csv и .tsv')
}

// Строка CSV с кавычками: "a, b",c → ['a, b', 'c']
function csvLine(line, sep) {
  const out = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"'
        i++
      } else if (ch === '"') q = false
      else cur += ch
    } else if (ch === '"') q = true
    else if (ch === sep) {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out.map((x) => x.trim())
}

const LATIN = /[a-z]/i
const CYR = /[а-яё]/i

export function parseText(text, name, csv) {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim())
  // Разделитель — тот, что встречается в большинстве строк
  const seps = csv ? [',', ';', '\t'] : ['\t', ';', ' — ', ' – ', ' - ', '::', ' = ', ',']
  const sep = seps.find((s) => lines.filter((l) => l.includes(s)).length >= lines.length * 0.6) || seps[0]
  const cards = []
  for (const l of lines) {
    const parts = csv || sep.length === 1 ? csvLine(l, sep) : l.split(sep).map((x) => x.trim())
    if (parts.length < 2 || !parts[0] || !parts[1]) continue
    const [front, back, ...rest] = parts
    cards.push({ front, back, extra: rest.length && rest[0] ? { example: rest.join(' ') } : {}, format: 'md', tags: [] })
  }
  // Шапка таблицы («word,translation») — не карточка
  if (cards.length > 1 && /^(word|term|front|question|слово|вопрос|термин)$/i.test(cards[0].front)) cards.shift()
  // Словарь, если почти везде слева латиница, справа кириллица (или наоборот) и строки короткие
  // Словарь: одна сторона целиком на одном языке, другая — на другом, коротко и не вопросом
  const isPair = ({ front: f, back: b }) =>
    f.length < 60 && !/\?\s*$/.test(f) && ((LATIN.test(f) && !CYR.test(f) && CYR.test(b)) || (CYR.test(f) && !LATIN.test(f) && LATIN.test(b) && !CYR.test(b)))
  const vocab = cards.filter(isPair).length >= cards.length * 0.7
  return { groups: cards.length ? [{ path: [name], kind: vocab ? 'vocab' : 'qa', cards }] : [], media: [], total: cards.length }
}

const norm = (s) => s.trim().toLowerCase()

// Раскладка по разделам/колодам.
// target = 'auto' → первый уровень пути = раздел, остальное = колода;
// target = id раздела или { newName } → всё в один раздел, колода = полный путь.
export function planImport(parsed, target, fallbackName) {
  const { sections, decks } = getState()
  const liveSections = Object.values(sections).filter((s) => !s.deleted)
  const liveDecks = Object.values(decks).filter((d) => !d.deleted)
  return parsed.groups.map((g) => {
    let sectionName
    let deckName
    if (target === 'auto') {
      if (g.path.length >= 2) {
        sectionName = g.path[0]
        deckName = g.path.slice(1).join(' · ')
      } else {
        sectionName = fallbackName
        deckName = g.path[0] || fallbackName
      }
    } else {
      sectionName = target.newName || sections[target]?.name
      deckName = g.path.join(' · ') || fallbackName
    }
    const sec = typeof target === 'string' && target !== 'auto' ? sections[target] : liveSections.find((s) => norm(s.name) === norm(sectionName))
    const deck = sec && liveDecks.find((d) => d.section_id === sec.id && norm(d.name) === norm(deckName))
    return { group: g, sectionName, deckName, sectionId: sec?.id, deckId: deck?.id, kind: deck?.kind || g.kind }
  })
}

export async function commitImport(parsed, plan) {
  const { sections, notes } = getState()
  const newSections = []
  const newDecks = []
  const newNotes = []
  const secByName = {}
  const deckByKey = {}
  const changed = []
  let skipped = 0
  let order = Object.keys(sections).length
  const now = Date.now()

  for (const p of plan) {
    let sectionId = p.sectionId || secByName[norm(p.sectionName)]
    if (!sectionId) {
      const color = PALETTE[order % PALETTE.length].id
      const s = { id: uid(), name: p.sectionName, emoji: p.emoji || pickEmoji(p.sectionName), color, sort: order++, deleted: false, goal: null }
      newSections.push(s)
      sectionId = secByName[norm(p.sectionName)] = s.id
    }
    const dk = sectionId + '|' + norm(p.deckName)
    let deckId = p.deckId || deckByKey[dk]
    if (!deckId) {
      const d = { id: uid(), section_id: sectionId, name: p.deckName, kind: p.kind, sort: now + newDecks.length, deleted: false }
      newDecks.push(d)
      deckId = deckByKey[dk] = d.id
    }
    // Та же лицевая сторона в той же колоде — не дубль, а та же карточка: если ответ в файле изменился,
    // обновляем его, а прогресс (ответы) остаётся. Импорт можно повторять сколько угодно
    const existing = new Map(Object.values(notes).filter((n) => n.deck_id === deckId && !n.deleted).map((n) => [norm(n.front), n]))
    for (const c of p.group.cards) {
      if (!c.front) continue
      const old = existing.get(norm(c.front))
      if (old) {
        if (old.id && c.back && old.back !== c.back) {
          changed.push({ ...old, back: c.back, extra: { ...(old.extra || {}), ...(c.extra || {}) }, format: c.format || old.format })
          existing.set(norm(c.front), { front: c.front })
        } else skipped++
        continue
      }
      existing.set(norm(c.front), { front: c.front })
      newNotes.push({
        id: uid(),
        deck_id: deckId,
        front: c.front,
        back: c.back,
        extra: c.extra || {},
        format: c.format || 'md',
        tags: c.tags || [],
        srs: {},
        suspended: false,
        deleted: false,
        created_at: now + newNotes.length,
      })
    }
  }

  upsertRows('sections', newSections, { hold: true })
  upsertRows('decks', newDecks, { hold: true })
  upsertRows('notes', newNotes, { hold: true })
  upsertRows('notes', changed)
  if (parsed.media.length) await saveMedia(parsed.media)
  if (newNotes.length) askSyncDecision(`Импортировано ${newNotes.length} ${plural(newNotes.length, 'карточка', 'карточки', 'карточек')}`)
  return { sections: newSections.length, decks: newDecks.length, notes: newNotes.length, updated: changed.length, skipped }
}
