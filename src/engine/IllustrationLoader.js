import { illustrations } from './IllustrationRegistry.js'

export function createIllustrationLoader() {
  const decoded = []
  let stopped = false
  let deferred

  async function load(entry) {
    const image = new Image()
    image.decoding = 'async'
    image.src = entry.assetPath
    try {
      await image.decode()
      if (!stopped) decoded.push({ ...entry, image })
    } catch {
      // A failed sprite stays out of the shuffled deck.
    }
  }

  function warm() {
    const queue = illustrations.filter(({ priority }) => priority !== 1)
    async function worker() {
      while (!stopped && queue.length) await load(queue.shift())
    }
    const start = () => { for (let index = 0; index < 3; index++) void worker() }
    deferred = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 1300 })
      : window.setTimeout(start, 850)
  }

  const ready = Promise.all(illustrations.filter(({ priority }) => priority === 1).map(load)).then(() => {
    if (!stopped) warm()
  })

  return {
    ready,
    decoded,
    destroy() {
      stopped = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(deferred)
      else window.clearTimeout(deferred)
      decoded.length = 0
    },
  }
}

