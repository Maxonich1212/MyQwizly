import { dirsFor, noteStatus } from './srs'
import { stripHtml } from './check'
import { addDays, dayKey } from './day'

// scope: { all: true } | { sectionId } | { deckId }
export function scopeDecks(decks, scope) {
  return Object.values(decks).filter(
    (d) => !d.deleted && (scope.all || (scope.deckId ? d.id === scope.deckId : d.section_id === scope.sectionId)),
  )
}

// Артикли и одиночные буквы в словаре — не слова, учить там нечего («a», «an», «the»)
const NOT_WORDS = new Set(['a', 'an', 'the'])
export function isTrivial(note, deck) {
  if (deck?.kind !== 'vocab') return false
  const w = stripHtml(note.front || '').trim().toLowerCase()
  return NOT_WORDS.has(w) || (w.length <= 1 && w !== 'i')
}

// Карточка участвует в учёбе: не удалена, не убрана вручную и не мусорная
export function isActive(note, deck) {
  return !!deck && !deck.deleted && !note.deleted && !note.suspended && !isTrivial(note, deck)
}

// Последний ответ на каждую запись (в любом направлении) + серия «знаю» подряд и день первого ответа.
// Серия нужна для проверок выученного: чем дольше помнишь — тем реже спрашиваем
export function lastByNote(reviews) {
  const by = {}
  for (const r of Object.values(reviews || {})) (by[r.note_id] ||= []).push(r)
  const last = {}
  for (const [id, list] of Object.entries(by)) {
    list.sort((a, b) => a.reviewed_at - b.reviewed_at)
    const l = list[list.length - 1]
    // Серию считаем по дням: пять «знаю» за один вечер — это одна ступенька, а не пять
    const days = new Set()
    for (let i = list.length - 1; i >= 0 && list[i].rating >= 3; i--) days.add(dayKey(list[i].reviewed_at))
    const streak = days.size
    last[id] = { rating: l.rating, at: l.reviewed_at, dir: l.dir, streak, firstDay: dayKey(list[0].reviewed_at) }
  }
  return last
}

// Лесенка проверок выученного, в днях: после 1-го «знаю» — через 3 дня, после 2-го подряд — через неделю…
export const CHECK_LADDER = [3, 7, 21, 60, 180]
const CHECKS_PER_DAY = 30

// День, когда выученную карточку пора проверить (null — не выучена)
export function checkDay(l) {
  if (!l) return null
  // «Частично» — почти знаешь: проверим уже завтра, а серия «знаю» начнётся заново
  if (l.rating === 2) return addDays(dayKey(l.at), 1)
  if (l.rating < 3 || !l.streak) return null
  return addDays(dayKey(l.at), CHECK_LADDER[Math.min(l.streak, CHECK_LADDER.length) - 1])
}

// Кучки как в Quizlet — по ПОСЛЕДНЕМУ ответу на запись, в каком бы направлении он ни был:
// «Знаю» в EN→RU значит, что слово выучено целиком, и RU→EN его тоже больше не спросят.
// 'off' — карточка убрана из учёбы
export function categoryOf(note, deck, last) {
  if (!isActive(note, deck)) return 'off'
  const l = last[note.id]
  // 2 — «Частично»: в кучке «Знаю», но с проверкой на следующий день (см. checkDay)
  if (l) return l.rating >= 2 ? 'known' : 'unknown'
  return noteStatus(note, deck).status === 'new' ? 'todo' : 'known'
}

export function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

// Направление для слова: где ошибся — то и спрашиваем, новое — случайное
function pickDir(deck, l) {
  const dirs = dirsFor(deck)
  if (l?.dir && dirs.includes(l.dir)) return l.dir
  return dirs[Math.floor(Math.random() * dirs.length)]
}

// План дня — один на все разделы, чтобы дневной лимит новых был общим:
//  • «Не знаю» — всегда;
//  • выученное, у которого подошла проверка по лесенке (CHECK_LADDER);
//  • новые — не больше settings.newPerDay за день (уже начатые сегодня засчитываются).
// Новые берутся по порядку: колоды раздела одна за другой, разделы — по очереди. План стабилен в течение дня
// и не меняется от перерисовки. Порядок показа при этом случайный, ошибки вкраплены между новыми.
export function buildPlan({ notes, decks, reviews, settings }) {
  const live = Object.fromEntries(Object.values(decks).filter((d) => !d.deleted).map((d) => [d.id, d]))
  const last = lastByNote(reviews)
  const today = dayKey()
  const wrong = []
  const checks = []
  const freshByDeck = {}
  let introduced = 0
  for (const id in last) if (last[id].firstDay === today) introduced++
  for (const n of Object.values(notes)) {
    const deck = live[n.deck_id]
    if (!deck) continue
    const cat = categoryOf(n, deck, last)
    if (cat === 'unknown') wrong.push({ note: n.id, dir: pickDir(deck, last[n.id]), deck: deck.id })
    else if (cat === 'known') {
      const due = checkDay(last[n.id])
      if (due && due <= today) checks.push({ note: n.id, dir: pickDir(deck), deck: deck.id, isCheck: true, due })
    } else if (cat === 'todo') (freshByDeck[deck.id] ||= []).push(n)
  }
  // Проверок — не больше CHECKS_PER_DAY, самые давние первыми: после обновления накопившиеся
  // за месяцы «Знаю» не обрушатся в план одним днём, а разойдутся по нескольким
  checks.sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
  checks.length = Math.min(checks.length, CHECKS_PER_DAY)
  const limit = Math.max(0, (settings?.newPerDay ?? 15) - introduced)
  // Внутри раздела темы идут ПО ОЧЕРЕДИ (в порядке колод): сначала вся «Кухня», потом «Ванная»…
  // Так слова одной темы учатся вместе и цепляются друг за друга. Между разделами — по очереди,
  // чтобы, например, английский не вытеснил вопросы к собеседованию
  const bySection = {}
  for (const [deckId, list] of Object.entries(freshByDeck)) {
    list.sort((a, b) => (a.created_at || 0) - (b.created_at || 0) || String(a.id).localeCompare(String(b.id)))
    ;(bySection[live[deckId].section_id] ||= []).push({ sort: live[deckId].sort ?? 0, list })
  }
  const queues = Object.values(bySection).map((ds) => ds.sort((a, b) => a.sort - b.sort).flatMap((d) => d.list))
  const fresh = []
  for (let i = 0; fresh.length < limit && queues.some((q) => i < q.length); i++)
    for (const q of queues) if (i < q.length && fresh.length < limit) fresh.push({ note: q[i].id, dir: pickDir(live[q[i].deck_id]), deck: q[i].deck_id, isNew: true })
  const freshTotal = queues.reduce((a, q) => a + q.length, 0)
  return { wrong, checks, fresh, freshTotal, introduced, limit: settings?.newPerDay ?? 15 }
}

function interleave(wrong, fresh) {
  shuffle(wrong)
  shuffle(fresh)
  const queue = []
  let w = 0
  let f = 0
  while (w < wrong.length || f < fresh.length) {
    if (w < wrong.length) queue.push(wrong[w++])
    for (let k = 0; k < 2 && f < fresh.length; k++) queue.push(fresh[f++])
  }
  return queue
}

export function buildQueue({ notes, decks, reviews, settings, scope }) {
  const plan = buildPlan({ notes, decks, reviews, settings })
  const inScope = new Set(scopeDecks(decks, scope).map((d) => d.id))
  const pick = (list) => list.filter((x) => inScope.has(x.deck))
  const wrong = pick(plan.wrong)
  const checks = pick(plan.checks)
  const fresh = pick(plan.fresh)
  // Ошибки и проверки идут вперемешку как «повторить», новые вкраплены между ними
  const queue = interleave([...wrong, ...checks], fresh)
  return { queue, later: [], counts: { due: wrong.length + checks.length, wrong: wrong.length, checks: checks.length, fresh: fresh.length } }
}

// Сводка «к повторению» по разделам/колодам для главного экрана
export function dueSummary(state, scope) {
  const { counts } = buildQueue({ ...state, scope })
  return { due: counts.due, fresh: counts.fresh, soon: 0, total: counts.due + counts.fresh }
}

// Что берёт «Погнали»: всё невыученное; если выучено всё — тогда уж всё подряд (прогнать выученное)
function goPool({ notes, decks, reviews }, scope, ids) {
  const deckById = Object.fromEntries(scopeDecks(decks, scope).map((d) => [d.id, d]))
  const last = lastByNote(reviews)
  const only = ids ? new Set(ids) : null
  const open = []
  const all = []
  for (const note of Object.values(notes)) {
    const deck = deckById[note.deck_id]
    if (!deck || (only && !only.has(note.id))) continue
    const cat = categoryOf(note, deck, last)
    if (cat === 'off') continue
    const item = { note: note.id, dir: pickDir(deck, cat === 'unknown' ? last[note.id] : null), isNew: cat === 'todo' }
    all.push(item)
    if (cat !== 'known') open.push(item)
  }
  // Явный список (кучка «Знаю» → «Повторить эти») — берём как есть
  return only || !open.length ? all : open
}

// «Погнали»: n случайных записей; у слов — одно направление на запись, второе не попадётся
export function randomQueue(state, scope, n, ids) {
  return { queue: shuffle(goPool(state, scope, ids)).slice(0, n), later: [] }
}

export function countInScope(state, scope) {
  return goPool(state, scope).length
}
