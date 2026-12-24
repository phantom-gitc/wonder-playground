import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { MOTION } from '../config/motion.config.js'

gsap.registerPlugin(CustomEase)
CustomEase.create(MOTION.editorial, 'M0,0 C0.76,0 0.24,1 1,1')
CustomEase.create(MOTION.soft, 'M0,0 C0.22,1 0.36,1 1,1')

export function useEntrance(surface, reduced) {
  useLayoutEffect(() => {
    const root = surface.current
    if (reduced) root.setAttribute('data-introduced', 'true')
    if (root.dataset.introduced) return

    let timeline
    let frame
    const finishOnTab = (event) => {
      if (event.key === 'Tab') timeline.progress(1)
    }
    const context = gsap.context(() => {
      const curtain = '.entrance-curtain'
      const mask = '[data-enter="mask"]'
      const title = '[data-enter="title"]'
      const chrome = '[data-enter="chrome"]'
      const lift = gsap.utils.clamp(22, 34, window.innerWidth * .03)

      gsap.set(curtain, { visibility: 'visible', scaleY: 1 })
      gsap.set(mask, { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set(title, { y: lift, opacity: .65 })
      gsap.set(chrome, { y: 4, opacity: 0 })

      timeline = gsap.timeline({
        paused: true,
        onComplete() {
          root.setAttribute('data-introduced', 'true')
          document.removeEventListener('keydown', finishOnTab)
        },
      })
        .to(curtain, { scaleY: 0, duration: .76, ease: MOTION.editorial, clearProps: 'transform,visibility' }, .06)
        .to(mask, { clipPath: 'inset(0% 0% 0% 0%)', duration: .72, ease: MOTION.editorial, clearProps: 'clipPath' }, .17)
        .to(title, { y: 0, opacity: 1, duration: .72, ease: MOTION.soft, clearProps: 'opacity,transform' }, .17)
        .to(chrome, { y: 0, opacity: 1, stagger: .05, duration: .34, ease: MOTION.soft, clearProps: 'opacity,transform' }, .61)
    }, root)

    // Paint the starting state before advancing the timeline.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => timeline.play())
    })
    document.addEventListener('keydown', finishOnTab)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', finishOnTab)
      context.revert()
    }
  }, [surface, reduced])
}
