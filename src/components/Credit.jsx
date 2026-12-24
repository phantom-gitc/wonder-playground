import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { MOTION } from '../config/motion.config.js'

export function Credit({ reduced }) {
  const label = useRef(null)
  const magnet = useRef(null)

  useLayoutEffect(() => {
    if (reduced) return
    const x = gsap.quickTo(label.current, 'x', { duration: .34, ease: MOTION.soft })
    const y = gsap.quickTo(label.current, 'y', { duration: .34, ease: MOTION.soft })
    magnet.current = { x, y }
    const element = label.current
    return () => {
      x.tween.kill()
      y.tween.kill()
      gsap.set(element, { clearProps: 'transform' })
      magnet.current = null
    }
  }, [reduced])

  function follow(event) {
    if (!magnet.current || event.pointerType === 'touch') return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    magnet.current.x((event.clientX - left - width / 2) * .23)
    magnet.current.y((event.clientY - top - height / 2) * .29)
  }

  function reset() {
    magnet.current?.x(0)
    magnet.current?.y(0)
  }

  return (
    <div className="credit" data-enter="chrome" onPointerMove={follow} onPointerLeave={reset}>
      <span ref={label}>crafted by saroj</span>
    </div>
  )
}
