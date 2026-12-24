export function createCanvasRenderer(canvas) {
  const context = canvas.getContext('2d', { alpha: true })
  let width = 0
  let height = 0
  let painted = false

  function clear() {
    if (!painted) return
    context.clearRect(0, 0, width, height)
    painted = false
  }

  return {
    resize(nextWidth, nextHeight) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      width = nextWidth
      height = nextHeight
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      painted = false
    },
    clear,
    render(objects, interpolation) {
      clear()
      if (!objects.length) return
      for (const object of objects) {
        const { body, image, size, scale, opacity, impact, impactAxis } = object
        const x = body ? object.prevX+(body.position.x-object.prevX)*interpolation : object.x
        const y = body ? object.prevY+(body.position.y-object.prevY)*interpolation : object.y
        const angle = body ? object.prevAngle+(body.angle-object.prevAngle)*interpolation : object.angle
        const horizontal = impactAxis ? 1+impact : 1-impact
        const vertical = impactAxis ? 1-impact : 1+impact

        context.save()
        context.globalAlpha = opacity
        context.translate(x, y)
        context.scale(horizontal, vertical)
        context.rotate(angle)
        const drawSize = size*scale
        context.drawImage(image, -drawSize/2, -drawSize/2, drawSize, drawSize)
        context.restore()
      }
      painted = true
    },
  }
}

