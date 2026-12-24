export const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value))
export const between = (minimum, maximum) => minimum + Math.random() * (maximum - minimum)

export function createPointerTracker(distance) {
  const cursor = { x: 0, y: 0, vx: 0, vy: 0 }
  const target = { x: 0, y: 0 }
  let tracking = false
  let travel = 0
  let changedAt = -Infinity

  return {
    cursor, target,
    move(x, y, now) {
      if (!tracking) {
        cursor.x = x
        cursor.y = y
        tracking = true
      }
      target.x = x
      target.y = y
      changedAt = now
    },
    update(delta, now) {
      if (!tracking) return
      const gain = 1 - Math.exp(-20*delta)
      const dx = (target.x-cursor.x)*gain
      const dy = (target.y-cursor.y)*gain
      cursor.x += dx
      cursor.y += dy
      travel = Math.min(distance*1.45, travel+Math.hypot(dx,dy))
      const velocityGain = 1 - Math.exp(-24*delta)
      cursor.vx += (dx/delta-cursor.vx)*velocityGain
      cursor.vy += (dy/delta-cursor.vy)*velocityGain
      if (now-changedAt>145) travel=0
    },
    consume() { travel = 0 },
    canEmit(now) {
      return tracking && now-changedAt<115 && travel>=distance && Math.hypot(cursor.vx,cursor.vy)>90
    },
    unsettled() {
      return tracking && Math.hypot(target.x-cursor.x,target.y-cursor.y)>.48
    },
    reset() {
      tracking = false
      changedAt = -Infinity
      cursor.vx = 0
      cursor.vy = 0
      travel = 0
    },
  }
}
