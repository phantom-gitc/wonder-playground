import { useRef } from 'react'
import { Credit } from './components/Credit.jsx'
import { Hero } from './components/Hero.jsx'
import { Playground } from './components/Playground.jsx'
import { ThemeButton } from './components/ThemeButton.jsx'
import { useReducedMotion } from './hooks/useReducedMotion.js'
import { useTheme } from './hooks/useTheme.js'
import { useEntrance } from './motion/entrance.js'
import './styles/playground.css'

export default function App() {
  const surface = useRef(null)
  const scene = useRef(null)
  const play = useRef(null)
  const reduced = useReducedMotion()
  const { theme, toggle } = useTheme(scene, reduced)

  useEntrance(surface, reduced)

  return (
    <div className="installation" ref={surface}>
      <div className="theme-scene" ref={scene}>
        <Credit reduced={reduced} />
        <ThemeButton theme={theme} toggle={toggle} />
        <Hero onPlay={() => play.current?.scatter()} />
      </div>
      <div className="entrance-curtain" aria-hidden="true" />
      <Playground surface={surface} ref={play} reduced={reduced} />
    </div>
  )
}
