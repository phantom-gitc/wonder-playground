import gsap from 'gsap'
import { MOTION, PLAY } from '../config/motion.config.js'
import { createCanvasRenderer } from './CanvasRenderer.js'
import { createIllustrationLoader } from './IllustrationLoader.js'
import { createDeck } from './IllustrationRegistry.js'
import { createPhysics } from './PhysicsEngine.js'
import { between, clamp, createPointerTracker } from './PointerTracker.js'

const tau = Math.PI * 2
const burstCount = 3
const interactive = 'a,button,input,select,textarea,dialog,[contenteditable],[data-no-burst]'

export function createPlayground(surface, canvas, accent) {
  const pointer = createPointerTracker(PLAY.distance)
  const renderer = createCanvasRenderer(canvas)
  const loader = createIllustrationLoader()
  const pick = createDeck()
  const objects = []
  const pending = []
  const pool = []
  const coarse = matchMedia('(pointer: coarse)')
  const abort = new AbortController()
  const events = { signal: abort.signal }
  const entryEase = gsap.parseEase(MOTION.soft)
  const settleEase = gsap.parseEase(MOTION.settle)
  const exitEase = gsap.parseEase('power2.inOut')
  const physics = createPhysics((object, vertical, speed) => {
    object.hitAt = time
    object.impactAxis = vertical
    object.impactAmount = Math.min(.075,speed*.006)*object.flexibility
  })
  let rect = surface.getBoundingClientRect()
  let pixelRatio = window.devicePixelRatio
  let wasCompact = coarse.matches || rect.width <= 740
  let reduced = false
  let ready = false
  let active = true
  let lastHover = -Infinity
  let lastFrame = null
  let time = 0
  let accumulator = 0
  let request = 0
  let accentVisible = false

  const compact = () => coarse.matches || rect.width <= 740
  const capacity = () => compact() ? PLAY.mobileCap : PLAY.desktopCap
  const sizeFor = (asset) => {
    const size = rect.width <= 740 ? PLAY.mobileSize : rect.width <= 1100 ? PLAY.tabletSize : PLAY.desktopSize
    return size * asset.opticalScale
  }
  const point = (x, y) => ({ x: x-rect.left, y: y-rect.top })
  const inBounds = (v, extent, radius) => clamp(v, Math.min(radius,extent/2), Math.max(radius,extent-radius))
  const blocked = (target) => target instanceof Element && Boolean(target.closest(interactive))

  function paintAccent() {
    const { cursor, target } = pointer
    const dx = cursor.x-target.x
    const dy = cursor.y-target.y
    const lag = Math.min(.56,20/Math.max(1,Math.hypot(dx,dy)))
    const x = target.x+dx*lag+15
    const y = target.y+dy*lag-2
    accent.style.transform = 'translate3d('+x+'px,'+y+'px,0)'
  }

  function resetPointer() {
    pointer.reset()
    if (!accentVisible) return
    accentVisible = false
    accent.style.visibility = 'hidden'
  }

  function recycle(object) {
    physics.remove(object)
    object.asset = null
    object.image = null
    if (pool.length < PLAY.desktopCap) pool.push(object)
  }

  function reset() {
    for (const object of objects) recycle(object)
    objects.length = 0
    pending.length = 0
    resetPointer()
    renderer.clear()
    accumulator = 0
    if (request) cancelAnimationFrame(request)
    request = 0
    lastFrame = null
  }

  function resize() {
    const old = rect
    rect = surface.getBoundingClientRect()
    if (old.width===rect.width && old.height===rect.height && pixelRatio===window.devicePixelRatio && wasCompact===compact()) return
    pixelRatio=window.devicePixelRatio
    wasCompact=compact()
    renderer.resize(rect.width,rect.height)
    physics.resize(rect.width,rect.height)
    resetPointer()
    while (objects.length+pending.length>capacity() && pending.length) pending.pop()
    while (objects.length>capacity()) recycle(objects.shift())
    for (const object of objects) {
      const radius = object.radius
      object.size = sizeFor(object.asset)
      object.radius = object.size*object.asset.collisionRadius
      const x = inBounds(object.x*rect.width/Math.max(1,old.width),rect.width,object.radius)
      const y = inBounds(object.y*rect.height/Math.max(1,old.height),rect.height,object.radius)
      physics.resizeBody(object,radius,x,y)
      Object.assign(object,{x,y,prevX:x,prevY:y})
    }
  }

  function wake() {
    if (!request && active && !document.hidden) request=requestAnimationFrame(tick)
  }

  function enqueue(type, position) {
    const count = type==='hover' ? 2 : burstCount
    const limit = type==='hover' ? capacity()-burstCount : capacity()
    if (objects.length+pending.length+count>limit) return false
    const angle = between(0,tau)
    const group = new Set()
    const previous = type==='click' ? pending.findLast((event) => event.type==='click') : null
    const start = previous ? Math.max(time,previous.due+PLAY.burstStagger) : time
    const stagger = type==='hover' ? between(50,65) : PLAY.burstStagger
    for (let index=0;index<count;index++) {
      pending.push({
        type, group, ...position,
        due: start+index*stagger,
        angle: angle+index*tau/count+between(-.22,.22),
        burstIndex: index,
      })
    }
    pending.sort((a,b)=>a.due-b.due)
    wake()
    return true
  }

  function spawn(event) {
    const asset = pick(loader.decoded,event.group)
    if (!asset) return
    event.group.add(asset.id)
    const following = event.type==='hover' && !reduced
    const size = sizeFor(asset)
    const radius = size*asset.collisionRadius
    const speed = between(10.8,18.1)
    const origin = following ? pointer.cursor : event
    const radial = reduced ? 24+event.burstIndex*7 : 0
    const x = inBounds(origin.x+Math.cos(event.angle)*radial,rect.width,radius)
    const y = inBounds(origin.y+Math.sin(event.angle)*radial,rect.height,radius)
    const object = Object.assign(pool.pop()||{}, {
      asset, image:asset.image, flexibility:asset.flexibility, size, radius, x, y, prevX:x, prevY:y,
      vx: following?pointer.cursor.vx*.65:0, vy: following?pointer.cursor.vy*.65:0,
      offsetX: (event.burstIndex?1:-1)*between(12,26)+between(-5,5),
      offsetY: between(-24,17),
      angle: reduced?0:between(-.48,.48), spin: between(.034,.10)*(Math.random()<.5?-1:1),
      rebound: between(.916,.969)-asset.flexibility*.052, scale: reduced?.99:.85, opacity: reduced?0:.72,
      born:time, lifetime:reduced?560:between(PLAY.minLifetime,PLAY.maxLifetime),
      follow: following ? PLAY.follow+between(-27,25) : 0,
      burst: event.type==='click',
      hitAt:-Infinity, impact:0, impactAmount:0, impactAxis:false, body:null,
    })
    object.prevAngle=object.angle
    objects.push(object)
    if (object.burst && !reduced) physics.add(object,x,y,Math.cos(event.angle)*speed,Math.sin(event.angle)*speed,true)
  }

  function follow(object, delta, age) {
    const target = pointer.cursor
    const release = clamp((age-object.follow+58)/58,0,1)
    const remaining = 1-release*release*(3-2*release)
    const ease = 1-Math.exp(-28*delta)
    const targetX = inBounds(target.x+object.offsetX,rect.width,object.radius)
    const targetY = inBounds(target.y+object.offsetY,rect.height,object.radius)
    const dx = remaining*(targetX-object.x)*ease+(1-remaining)*object.vx*delta
    const dy = remaining*(targetY-object.y)*ease+(1-remaining)*object.vy*delta
    const x = inBounds(object.x+dx,rect.width,object.radius)
    const y = inBounds(object.y+dy,rect.height,object.radius)
    const gain = 1-Math.exp(-36*delta)
    object.vx += ((x-object.x)/delta-object.vx)*gain
    object.vy += ((y-object.y)/delta-object.vy)*gain
    object.x=x
    object.y=y
    object.angle += object.spin*delta*27

    if (age>=object.follow) {
      const ratio = Math.min(1,18/Math.max(1,Math.hypot(object.vx,object.vy)/60))
      object.prevX=x
      object.prevY=y
      object.prevAngle=object.angle
      physics.add(object,x,y,object.vx/60*ratio+between(-.9,.9),object.vy/60*ratio+between(-.75,.35))
    }
  }

  function update(delta) {
    for (let index=objects.length-1;index>=0;index--) {
      const object=objects[index]
      const age=time-object.born
      const exit=clamp((age-object.lifetime)/PLAY.exit,0,1)
      if (exit===1) {
        recycle(object)
        objects.splice(index,1)
        continue
      }
      if (object.follow && !object.body) follow(object,delta,age)
      if (reduced) {
        object.scale=.99
        object.opacity=settleEase(clamp(age/105,0,1))*(1-exitEase(exit))*.90
      } else {
        const entry = age<125 ? .85+.195*entryEase(age/125) : 1.045-.045*settleEase(clamp((age-125)/95,0,1))
        const fade=exitEase(exit)
        object.scale=entry*(1-(1-PLAY.exitScale)*fade)
        const appearance = object.burst ? .12+.88*settleEase(clamp(age/145,0,1)) : .72+.28*clamp(age/95,0,1)
        object.opacity=appearance*(1-fade)
      }
      object.impact=object.impactAmount*(1-settleEase(clamp((time-object.hitAt)/155,0,1)))
    }
  }

  function tick(now) {
    request=0
    if (!active || document.hidden) {
      lastFrame=null
      return
    }
    const elapsed = lastFrame===null ? PLAY.step : clamp(now-lastFrame,1,50)
    lastFrame=now
    time+=elapsed
    const delta=elapsed/1000
    if (!reduced) {
      const moving = pointer.unsettled()
      pointer.update(delta,now)
      if (moving && accentVisible) paintAccent()
      if (ready && pointer.canEmit(now) && now-lastHover>=PLAY.interval && enqueue('hover',pointer.cursor)) {
        lastHover=now
        pointer.consume()
      }
    }
    if (ready) while (pending.length && pending[0].due<=time) spawn(pending.shift())
    update(delta)
    accumulator += elapsed
    while (accumulator>=PLAY.step) {
      for (const object of objects) {
        if (!object.body) continue
        object.prevX=object.body.position.x
        object.prevY=object.body.position.y
        object.prevAngle=object.body.angle
      }
      physics.step()
      accumulator-=PLAY.step
    }
    for (const object of objects) {
      if (!object.body) continue
      object.x=object.body.position.x
      object.y=object.body.position.y
    }
    renderer.render(objects,accumulator/PLAY.step)
    if (objects.length || (ready && pending.length) || pointer.unsettled()) wake()
    else {
      lastFrame=null
      accumulator=0
    }
  }

  function move(event) {
    if (reduced || event.pointerType==='touch' || coarse.matches || blocked(event.target) || document.hidden) {
      resetPointer()
      return
    }
    const {x,y} = point(event.clientX,event.clientY)
    pointer.move(x,y,performance.now())
    if (!accentVisible) {
      paintAccent()
      accentVisible = true
      accent.style.visibility = 'visible'
    }
    wake()
  }

  function scatter() {
    if (document.hidden) return
    enqueue('click',{ x:rect.width*.5, y:rect.height*.62 })
  }

  function onClick(event) {
    if (event.button!==0 || blocked(event.target) || document.hidden) return
    enqueue('click',point(event.clientX,event.clientY))
  }

  function visibility() {
    if (document.hidden) {
      if (request) cancelAnimationFrame(request)
      request=0
      lastFrame=null
      resetPointer()
    } else if (objects.length || pending.length) wake()
  }

  function setReducedMotion(value) {
    if (reduced===value) return
    reset()
    reduced=value
  }

  const observer=new ResizeObserver(resize)
  observer.observe(surface)
  surface.addEventListener('pointermove',move,events)
  surface.addEventListener('pointerleave',resetPointer,events)
  surface.addEventListener('click',onClick,events)
  document.addEventListener('visibilitychange',visibility,events)
  window.addEventListener('resize',resize,events)
  window.addEventListener('scroll',() => { rect=surface.getBoundingClientRect() },{...events,passive:true})
  coarse.addEventListener('change',resize,events)
  renderer.resize(rect.width,rect.height)
  physics.resize(rect.width,rect.height)
  void loader.ready.then(() => {
    if (!active || !loader.decoded.length) return
    ready=true
    if (pending.length) {
      const delay = Math.max(0,time-pending[0].due)
      for (const event of pending) event.due+=delay
      wake()
    }
  })

  return {
    scatter, setReducedMotion,
    destroy() {
      active=false
      reset()
      abort.abort()
      observer.disconnect()
      physics.destroy()
      loader.destroy()
    },
  }
}
