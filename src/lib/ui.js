import { useEffect, useState } from 'react'
import { getState } from './store'

export function haptic(pattern = 8) {
  if (getState().settings.haptics && navigator.vibrate) navigator.vibrate(pattern)
}

// Хэш-роутер: #/s/<id>, #/d/<id>, #/study/all … — кнопка «назад» на телефоне работает сама
export function useRoute() {
  const [hash, setHash] = useState(() => location.hash.slice(1) || '/')
  useEffect(() => {
    const on = () => setHash(location.hash.slice(1) || '/')
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const parts = hash.split('/').filter(Boolean)
  return { path: hash, parts }
}

// Контейнер прокрутки приложения (вместо window — см. App.jsx)
export const scroller = () => document.getElementById('scroller')

// replace — без новой записи в истории: так переключаются вкладки. Вкладки — это экраны, а не страницы:
// жест «назад» на iPhone не должен листать их друг за другом, как страницы сайта
export const go = (path, { replace = false } = {}) => {
  if (!replace) {
    location.hash = path
    return
  }
  history.replaceState(history.state, '', '#' + path)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
export const back = (fallback = '/') => {
  if (history.length > 1) history.back()
  else go(fallback)
}

// Тема: system/light/dark → data-theme на <html> и цвет строки состояния
export function applyTheme(pref) {
  const dark = pref === 'dark' || (pref === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  // Цвет статус-бара iPhone: все метки theme-color (их две — для светлой и тёмной системы) — под выбранную тему
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute('content', dark ? '#141519' : '#f4f1ea')
    m.removeAttribute('media')
  })
}

export function useMediaQuery(q) {
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}
