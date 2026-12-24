import Matter from 'matter-js'
import { PLAY } from '../config/motion.config.js'

const { Engine, Bodies, Body, Composite, Events } = Matter
const thickness = 150
const maxLinear = 22
const maxAngular = .18
const between = (a, b) => a + Math.random() * (b - a)
const smoothstep = (t) => t*t*(3-2*t)

export function createPhysics(onImpact) {
  const engine = Engine.create({ enableSleeping: false, positionIterations: 6, velocityIterations: 5 })
  engine.gravity.y = PLAY.gravity
  const owners = new Map()
  let walls = []

  function resize(width, height) {
    for (const wall of walls) Composite.remove(engine.world, wall)
    const wall = (x, y, w, h, label) => Bodies.rectangle(x, y, w, h, {
      isStatic: true, label, restitution: .83, friction: 0, frictionStatic: 0,
      collisionFilter: { category: 0x0001, mask: 0x0002 },
    })
    walls = [
      wall(-thickness/2, height/2, thickness, height+thickness*2, 'wall-x'),
      wall(width+thickness/2, height/2, thickness, height+thickness*2, 'wall-x'),
      wall(width/2, -thickness/2, width+thickness*2, thickness, 'wall-y'),
      wall(width/2, height+thickness/2, width+thickness*2, thickness, 'wall-y'),
    ]
    Composite.add(engine.world, walls)
    Engine.clear(engine)
  }

  function add(object, x, y, vx, vy, soften = false) {
    const body = Bodies.circle(x, y, object.radius, {
      angle: object.angle,
      restitution: object.rebound,
      friction: .012, frictionAir: .008, density: .001, slop: .035,
      collisionFilter: { category: 0x0002, mask: 0x0001 },
    }, 20)
    const initial = soften ? .4 : 1
    object.launch = soften ? { x: vx*(1-initial), y: vy*(1-initial), progress: 0 } : null
    Body.setVelocity(body, { x: vx*initial, y: vy*initial })
    Body.setAngularVelocity(body, object.spin)
    owners.set(body, object)
    object.body = body
    Composite.add(engine.world, body)
  }

  function remove(object) {
    if (!object.body) return
    owners.delete(object.body)
    Composite.remove(engine.world, object.body)
    object.body = null
    object.launch = null
  }

  function resizeBody(object, previousRadius, x, y) {
    if (!object.body) return
    Body.scale(object.body, object.radius/previousRadius, object.radius/previousRadius)
    Body.setPosition(object.body, { x, y })
  }

  function impact({ pairs }) {
    for (const { bodyA, bodyB } of pairs) {
      const body = bodyA.isStatic ? bodyB : bodyA
      const wall = bodyA.isStatic ? bodyA : bodyB
      const object = owners.get(body)
      if (!object) continue
      object.launch = null
      const vertical = wall.label === 'wall-y'
      const speed = Math.abs(vertical ? object.beforeVy : object.beforeVx)
      if (speed < 2.1) continue
      const { x, y } = Body.getVelocity(body)
      const tangent = between(-.052,.052)*speed
      const rebound = between(.984,1.025)
      Body.setVelocity(body, vertical ? { x: x+tangent, y: y*rebound } : { x: x*rebound, y: y+tangent })
      Body.setAngularVelocity(body, Body.getAngularVelocity(body)+between(-.022,.022))
      onImpact(object, vertical, speed)
    }
  }

  // Matter reports collisionStart before its velocity solver. Apply variations to the solved bounce.
  let collisions = []
  const recordImpact = (event) => { collisions.push(...event.pairs) }
  Events.on(engine, 'collisionStart', recordImpact)

  function step() {
    if (!owners.size) return
    for (const [body, object] of owners) {
      let { x, y } = Body.getVelocity(body)
      const launch = object.launch
      if (launch) {
        const previous = launch.progress
        launch.progress = Math.min(1,previous+PLAY.step/PLAY.launchRamp)
        const fraction = smoothstep(launch.progress)-smoothstep(previous)
        x+=launch.x*fraction
        y+=launch.y*fraction
        Body.setVelocity(body,{ x, y })
        if (launch.progress===1) object.launch=null
      }
      object.beforeVx = x
      object.beforeVy = y
      const speed = Math.hypot(x, y)
      if (speed > maxLinear) Body.setVelocity(body, { x: x*maxLinear/speed, y: y*maxLinear/speed })
      const spin = Body.getAngularVelocity(body)
      if (Math.abs(spin) > maxAngular) Body.setAngularVelocity(body, Math.sign(spin)*maxAngular)
    }
    Engine.update(engine, PLAY.step)
    impact({ pairs: collisions })
    collisions = []
  }

  return {
    add, remove, resize, resizeBody, step,
    destroy() {
      Events.off(engine, 'collisionStart', recordImpact)
      Composite.clear(engine.world, false, true)
      Engine.clear(engine)
      owners.clear()
      collisions.length = 0
    },
  }
}
