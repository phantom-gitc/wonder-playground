import * as THREE from 'three'

const size = 512

export function seededRandom(state) {
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 4294967296
  }
}

function canvas() {
  const result = document.createElement('canvas')
  result.width = result.height = size
  return result.getContext('2d', { willReadFrequently: true })
}

function knit(context) {
  const columns = 12
  const rows = 15
  const width = size / columns
  const height = size / rows
  const random = seededRandom(51239)
  context.lineCap = 'round'

  for (let y = -1; y <= rows; y++) for (let x = -1; x <= columns; x++) {
    const column = (x + (y % 2) * .5) * width
    const row = y * height
    const tilt = (random() - .5) * width * .11
    for (const mirror of [-1, 1]) {
      const path = (offset) => {
        context.beginPath()
        context.moveTo(column + mirror * (width * .34 + offset), row - height * .11)
        context.bezierCurveTo(column + mirror * (width * .40 + offset), row + height * .17,
          column + mirror * (width * .14 + offset) + tilt, row + height * .54,
          column + mirror * (width * .055 + offset) + tilt, row + height * .79)
        context.stroke()
      }
      for (const [line, shade] of [[.31,60],[.265,123],[.215,177],[.14,210],[.065,227]]) {
        context.strokeStyle = `rgb(${shade} ${shade} ${shade})`
        context.lineWidth = width * line
        path(0)
      }
      context.lineWidth = 1
      context.strokeStyle = '#bababaaa'
      path(width * .04)
      context.strokeStyle = '#e5e5e58c'
      path(-width * .043)
    }
  }
}

function corduroy(context) {
  const image = context.createImageData(size, size)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fiber = .5 + .5 * Math.cos(x / size * Math.PI * 2 * 25 + .12 * Math.sin(y * .13))
    const fill = Math.pow(fiber, .58)
    const shade = 60 + fill * 150 + Math.sin(y * .8 + x * .09) * 7 * fill
    const index = (x + y * size) * 4
    image.data.set([shade,shade,shade,255], index)
  }
  context.putImageData(image,0,0)
}

function fingerprints(context) {
  context.save()
  context.translate(size * .33, size * .62)
  context.rotate(-.54)
  context.strokeStyle = '#a3a3a348'
  context.lineWidth = 1.5
  for (let index = 0; index < 13; index++) {
    context.beginPath()
    context.ellipse(0, 0, 11 + index*3.7, 18 + index*5, 0, Math.PI * .14, Math.PI * 1.14)
    context.stroke()
  }
  context.restore()
}

function materialHeight(type) {
  const context = canvas()
  context.fillStyle = type === 'clay' ? '#898989' : '#4d4d4d'
  context.fillRect(0,0,size,size)
  if (type === 'wool') knit(context)
  if (type === 'fabric') corduroy(context)
  if (type === 'clay') fingerprints(context)

  const random = seededRandom(765302)
  if (type !== 'clay') for (let index = 0; index < 15000; index++) {
    const x = random()*size, y = random()*size
    context.strokeStyle = random() > .47 ? '#ffffff36' : '#0000002a'
    context.lineWidth = .4 + random()*.85
    context.beginPath()
    context.moveTo(x,y)
    context.lineTo(x+(random()-.5)*5, y+(random()-.4)*6)
    context.stroke()
  }
  const { data } = context.getImageData(0,0,size,size)
  return new Float32Array(size*size).map((_, i) => {
    const x = i % size, y = Math.floor(i / size)
    const mottling = Math.sin(x/size*25.1327)*Math.cos(y/size*18.8496) + Math.sin((x+2*y)/size*43.9823)
    return data[i*4]/255 + (random()-.5)*(type==='clay'?.021:.09) + mottling*(type==='felt'?.034:.013)
  })
}

function texture(bytes, color = false) {
  const map = new THREE.DataTexture(bytes,size,size)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 8
  if (color) map.colorSpace = THREE.SRGBColorSpace
  map.needsUpdate = true
  return map
}

export function materialMaps(type) {
  const height = materialHeight(type)
  const albedo = new Uint8Array(size*size*4), normal = new Uint8Array(albedo.length), roughness = new Uint8Array(albedo.length)
  const gain = { clay: 1.25, felt: 5, fabric: 4.1, wool: 6.2 }[type]
  const value = (x,y) => height[((y+size)%size)*size+((x+size)%size)]
  const gray = (array, at, intensity) => array.set([intensity,intensity,intensity,255],at)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const at = (x+y*size)*4
    const h = value(x,y)
    const dx = (value(x-1,y)-value(x+1,y))*gain, dy = (value(x,y-1)-value(x,y+1))*gain
    const unit = 127.5 / Math.hypot(dx,dy,1)
    normal.set([128+dx*unit,128+dy*unit,128+unit,255],at)
    const base = { clay: 234+h*20, felt: 204+h*71, fabric: 173+h*85, wool: 150+h*100 }[type]
    gray(albedo,at,Math.min(255,base))
    gray(roughness,at,Math.min(255,213+h*34))
  }
  return { map:texture(albedo,true), normalMap:texture(normal), roughnessMap:texture(roughness) }
}
