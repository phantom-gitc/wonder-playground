export function ThemeButton({ theme, toggle }) {
  return (
    <button type="button" className="theme-toggle" aria-label="Dark theme" aria-pressed={theme === 'dark'}
      data-enter="chrome" onClick={(event) => toggle(event.currentTarget)}>
      <span className="theme-glyph" aria-hidden="true">
        <svg className="theme-moon" viewBox="0 0 24 24" fill="none">
          <path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8a8.6 8.6 0 1 0 11.4 11.4Z" />
        </svg>
        <svg className="theme-sun" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.7v2.1m0 14.4v2.1M2.7 12h2.1m14.4 0h2.1M5.4 5.4l1.5 1.5m10.2 10.2 1.5 1.5m0-13.2-1.5 1.5M6.9 17.1l-1.5 1.5" />
        </svg>
      </span>
    </button>
  )
}
