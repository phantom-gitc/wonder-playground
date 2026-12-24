import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import gsap from 'gsap'
import { MOTION } from '../config/motion.config.js'

const root = document.documentElement
const storageKey = 'oryvanto-play:theme'

export function useTheme(scene, reduced) {
  const [theme, setTheme] = useState(() => root.dataset.theme === 'dark' ? 'dark' : 'light')
  const active = useRef(null)

  useEffect(() => () => active.current?.(), [])

  function commit(next) {
    root.dataset.theme = next
    document.querySelector('meta[name="theme-color"]').content = next === 'dark' ? '#101010' : '#F7F7F5'
    flushSync(() => setTheme(next))
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // Theme changes still work when storage is unavailable.
    }
  }

  async function toggle(button) {
    if (active.current) return
    const next = theme === 'dark' ? 'light' : 'dark'
    if (reduced) {
      commit(next)
      return
    }

    const { left, top, width, height } = button.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 2
    root.style.setProperty('--reveal-center', `${x}px ${y}px`)
    root.style.setProperty('--reveal-radius', `${radius}px`)

    function cleanup() {
      delete root.dataset.revealing
      root.style.removeProperty('--reveal-center')
      root.style.removeProperty('--reveal-radius')
      active.current = null
    }

    if (typeof document.startViewTransition === 'function') {
      root.dataset.revealing = ''
      const transition = document.startViewTransition(() => commit(next))
      active.current = () => transition.skipTransition()
      void transition.ready.catch(() => {})
      try {
        await transition.finished
      } finally {
        cleanup()
      }
      return
    }

    const preview = scene.current.cloneNode(true)
    preview.dataset.theme = next
    preview.inert = true
    preview.setAttribute('aria-hidden', 'true')
    preview.classList.add('theme-preview')
    const start = `circle(0px at ${x}px ${y}px)`
    const end = `circle(${radius}px at ${x}px ${y}px)`
    preview.style.clipPath = start
    scene.current.after(preview)

    const reveal = gsap.to(preview, {
      clipPath: end, duration: MOTION.themeDuration, ease: MOTION.editorial,
      onComplete() {
        commit(next)
        preview.remove()
        cleanup()
      },
    })
    active.current = () => {
      reveal.kill()
      preview.remove()
      cleanup()
    }
  }

  return { theme, toggle }
}

