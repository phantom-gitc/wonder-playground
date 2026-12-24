import { useEffect, useImperativeHandle, useRef } from 'react'
import { createPlayground } from '../engine/IllustrationEmitter.js'

export function Playground({ surface, ref, reduced }) {
  const canvas = useRef(null)
  const accent = useRef(null)
  const engine = useRef(null)

  useImperativeHandle(ref, () => ({
    scatter: () => engine.current?.scatter(),
  }), [])

  useEffect(() => {
    const playground = createPlayground(surface.current, canvas.current, accent.current)
    engine.current = playground
    return () => {
      engine.current = null
      playground.destroy()
    }
  }, [surface])

  useEffect(() => {
    engine.current.setReducedMotion(reduced)
  }, [reduced])

  return (
    <>
      <canvas className="play-canvas" ref={canvas} aria-hidden="true" />
      <svg className="cursor-accent" ref={accent} width="11" height="11" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M5 .9c.45 2.22 1.88 3.65 4.1 4.1-2.22.45-3.65 1.88-4.1 4.1C4.55 6.88 3.12 5.45.9 5 3.12 4.55 4.55 3.12 5 .9Z"
          fill="#101010" stroke="#f7f7f5" strokeWidth="1.15" strokeLinejoin="round" />
      </svg>
    </>
  )
}
