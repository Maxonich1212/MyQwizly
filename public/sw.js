// Офлайн-кэш: всё сначала из кэша — приложение открывается мгновенно, без ожидания GitHub.
// Новая сборка = новый sw.js: он заранее скачивает новую страницу и ассеты, а приложение
// показывает «Обновить». Supabase не трогаем.
// __BUILD__ подставляется при сборке — новая сборка = новый sw.js = приложение видит обновление
const CACHE = 'mq-__BUILD__'

// Список ассетов сборки подставляет vite.config.js при сборке
const ASSETS = __ASSETS__

self.addEventListener('install', (e) => {
  // cache: 'reload' — мимо HTTP-кэша браузера, иначе можно сохранить старую страницу со ссылками на удалённые ассеты
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all([
        c.add(new Request('./index.html', { cache: 'reload' })),
        // Ассеты не обязательны для установки: не скачались — подтянутся при первом запросе
        ...ASSETS.map((a) => c.add(new Request(a, { cache: 'reload' })).catch(() => {})),
      ]),
    ),
  )
})

// Новая версия ждёт, пока пользователь нажмёт «Обновить приложение»
self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin) return

  if (req.mode === 'navigate') {
    // Страница из кэша сразу; в сеть — только если её там нет (первый запуск)
    e.respondWith(
      caches.match('./index.html').then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(CACHE).then((c) => c.put('./index.html', copy))
            }
            return res
          }),
      ),
    )
    return
  }

  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})

// ——— Напоминания ———
self.addEventListener('push', (e) => {
  let data = {}
  try {
    data = e.data ? e.data.json() : {}
  } catch {
    data = { body: e.data && e.data.text() }
  }
  e.waitUntil(
    self.registration.showNotification(data.title || 'My Habit Quizly', {
      body: data.body || '',
      icon: './qicon-192.png',
      badge: './qicon-192.png',
      tag: 'mq-remind',
      renotify: true,
      data: { url: data.url || './' },
    }),
  )
})

// Нажатие на уведомление — открыть приложение (или переключиться на уже открытое) на нужном экране
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          c.navigate?.(url)
          return c.focus()
        }
      }
      return self.clients.openWindow(url)
    }),
  )
})
