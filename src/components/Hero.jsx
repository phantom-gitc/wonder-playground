export function Hero({ onPlay }) {
  function onKeyDown(event) {
    if (event.repeat || !['Enter', ' '].includes(event.key)) return
    event.preventDefault()
    onPlay()
  }

  return (
    <main className="stage" tabIndex={0} aria-label="Playground. Press Enter or Space to scatter illustrations."
      onKeyDown={onKeyDown}>
      <h1 className="hero-title">
        <span className="title-mask" data-enter="mask"><span data-enter="title">Wonder.</span></span>
      </h1>
    </main>
  )
}


