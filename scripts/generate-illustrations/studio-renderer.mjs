import * as THREE from 'three'
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js'
import { materialMaps, seededRandom } from './materials.mjs'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { colors, sculpt } from './geometry.mjs'
import { collection } from './collection.mjs'

const masterSize = 1024
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setSize(masterSize, masterSize)
renderer.setClearColor(0x000000, 0)
renderer.setPixelRatio(1)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.10

const scene = new THREE.Scene()
scene.add(new THREE.HemisphereLight(0xfff8ed, 0xaeb1c7, 1.35))
function lighting(color, level, position, shadow=false) {
  const light = new THREE.DirectionalLight(color,level)
  light.position.set(...position)
  scene.add(light)
  if (shadow) {
    light.castShadow = true
    light.shadow.mapSize.set(2048,2048)
    light.shadow.camera.left = light.shadow.camera.bottom = -2.8
    light.shadow.camera.right = light.shadow.camera.top = 2.8
    light.shadow.camera.near = .1
    light.shadow.camera.far = 14
    light.shadow.bias = -.00035
    light.shadow.normalBias = .032
    light.shadow.radius = 3
  }
}
lighting(0xffeee0,2.36,[-3.8,6,5],true)
lighting(0xe9efff,.95,[5,2,3])
lighting(0xfff4e8,1.23,[1,3,-5])

const textures = new Map()
const materials = new Map()
const fiberFinish = new THREE.LineBasicMaterial({ vertexColors:true, transparent:true, opacity:.52, depthWrite:false })

function material(finish,type) {
  const key = type + ':' + finish
  if (!textures.has(type)) textures.set(type,materialMaps(type))
  if (!materials.has(key)) {
    const options = {
      color:colors[finish], ...textures.get(type),
      normalScale:new THREE.Vector2(type==='clay'?.48:1.13,type==='clay'?.48:1.13),
      roughness: .94, metalness:0, side:THREE.DoubleSide,
    }
    const surface = type==='clay' ? new THREE.MeshStandardMaterial(options) : new THREE.MeshPhysicalMaterial({
      ...options, sheen:type==='felt'?.46:.31, sheenRoughness:.78,
      sheenColor:new THREE.Color(colors[finish]).lerp(new THREE.Color('#f6eddd'),.58),
    })
    materials.set(key,surface)
  }
  return materials.get(key)
}

function addFibers(mesh, color, type, index, strands) {
  mesh.geometry.computeBoundingSphere()
  const radius = mesh.geometry.boundingSphere.radius
  if (radius < .16) return
  const random = seededRandom(90037 + index*229)
  const count = Math.min(2700, Math.ceil(radius*radius*(type==='felt'?3550:2150)))
  const sample = new MeshSurfaceSampler(mesh).setRandomGenerator(random).build()
  const point = new THREE.Vector3(), direction = new THREE.Vector3(), bend = new THREE.Vector3()
  const base = new THREE.Vector3(), tip = new THREE.Vector3(), pigment = new THREE.Color(color)
  for (let i=0;i<count;i++) {
    sample.sample(point,direction)
    if (!Number.isFinite(direction.x)) continue
    base.copy(point).applyMatrix4(mesh.matrix)
    direction.transformDirection(mesh.matrix)
    bend.set(random()-.5,random()-.5,random()-.5).cross(direction)
    const length = (.32+.68*random())*(type==='felt'?.023:.017)
    tip.copy(base).addScaledVector(direction,length*.49).addScaledVector(bend,length*.82)
    const middle = base.clone().lerp(tip,.55).addScaledVector(direction,length*.20)
    strands.position.push(...base,...middle,...middle,...tip)
    const light=.67+random()*.66
    for(const value of [light,light*.94,light*.94,light*1.05]) {
      strands.color.push(pigment.r*value,pigment.g*value,pigment.b*value)
    }
  }
}

function roundedProfile(path) {
  return path.flatMap((point,i) => {
    const next = path[(i+1)%path.length]
    return [.11,.89].map((amount)=>new THREE.Vector2(
      THREE.MathUtils.lerp(point[0],next[0],amount),
      THREE.MathUtils.lerp(point[1],next[1],amount),
    ))
  })
}
function ribbonGeometry(points,width,twist) {
  const position=[], uv=[], index=[]
  const path=new THREE.CatmullRomCurve3(points.map((p)=>new THREE.Vector3(...p)))
  const frames=path.computeFrenetFrames(112,false)
  for(let i=0;i<=112;i++){
    const t=i/112, center=path.getPointAt(t)
    const angle = t*twist + .2
    const wing=frames.normals[i].clone().multiplyScalar(Math.cos(angle))
      .addScaledVector(frames.binormals[i],Math.sin(angle))
    const fold=frames.tangents[i].clone().cross(wing)
    for(let j=0;j<=10;j++){
      const v=j/5-1
      const point=center.clone().addScaledVector(wing,v*width*(.70+.30*Math.sin(t*Math.PI)))
        .addScaledVector(fold,.08*(1-v*v))
      position.push(...point)
      uv.push(t,j/10)
      if(i<112&&j<10){
        const a=i*11+j,b=a+11
        index.push(a,b,a+1,b,b+1,a+1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
function topology({kind,dim:[x,y,z],edge,path,profile}) {
  switch(kind) {
    case 'b': return new RoundedBoxGeometry(2*x,2*y,2*z,5,edge)
    case 'e': return new THREE.SphereGeometry(1,44,32).scale(x,y,z)
    case 'a': return new THREE.CapsuleGeometry(x,2*y,8,20)
    case 'c': {
      const face = new THREE.Shape()
      face.absarc(0,0,x-edge,0,Math.PI*2,false)
      return new THREE.ExtrudeGeometry(face,{
        depth:Math.max(.001,2*(y-edge)),bevelEnabled:true,bevelThickness:edge,
        bevelSize:edge,bevelSegments:4,curveSegments:24,steps:1,
      }).translate(0,0,-(y-edge)).rotateX(Math.PI/2)
    }
    case 't': return new THREE.TorusGeometry(x,y,20,80).rotateX(Math.PI/2)
    case 'p': {
      const face = new THREE.Shape(path.map(([u,v])=>new THREE.Vector2(u,v)))
      return new THREE.ExtrudeGeometry(face,{ depth:2*z,bevelEnabled:true,bevelThickness:edge,
        bevelSize:edge,bevelSegments:4,curveSegments:12,steps:1 }).translate(0,0,-z)
    }
    case 'l': {
      const profile=roundedProfile(path)
      profile.push(profile[0])
      return new THREE.LatheGeometry(profile,72)
    }
    case 'tube': {
      const vertices=path.map((p)=>new THREE.Vector3(...p))
      const closed=vertices[0].distanceTo(vertices.at(-1))<.001
      if(closed) vertices.pop()
      const curve=new THREE.CatmullRomCurve3(vertices,closed)
      const segments=Math.max(36,path.length*2)
      const sides=20
      const geometry=new THREE.TubeGeometry(curve,segments,x,sides,closed)
      if (profile) {
        const position=geometry.attributes.position
        const vertex=new THREE.Vector3()
        for (let row=0; row<=segments; row++){
          const t=row/segments
          const center=curve.getPointAt(t)
          for(let side=0;side<=sides;side++){
            const index=row*(sides+1)+side
            vertex.fromBufferAttribute(position,index).sub(center).multiplyScalar(profile(t)).add(center)
            position.setXYZ(index,vertex.x,vertex.y,vertex.z)
          }
        }
        geometry.computeVertexNormals()
      }
      return geometry
    }
    case 'pillow': {
      const geometry = new THREE.SphereGeometry(1, 96, 52).rotateX(Math.PI/2)
      const positions = geometry.attributes.position
      for(let i=0;i<positions.count;i++){
        const x=positions.getX(i), y=positions.getY(i), z=positions.getZ(i)
        const angle=Math.atan2(y,x)
        const contour=.40+.56*Math.pow(.5+.5*Math.cos(4*angle),4)
        positions.setXYZ(i,x*contour,y*contour,z*.235)
      }
      geometry.computeVertexNormals()
      return geometry
    }
    case 'ribbon': return ribbonGeometry(path,x,y)
    default: throw new Error(`Unknown shape type ${kind}`)
  }
}
function makeModel(design) {
  const draw = sculpt()
  design.build(draw)
  const group = new THREE.Group()
  const strands = { position:[], color:[] }
  for (const [index, shape] of draw.shapes.entries()) {
    const type = design.finishMaterials?.[shape.finish] || design.material
    const mesh = new THREE.Mesh(topology(shape),material(shape.finish,type))
    const axes = shape.axes.map((axis) => new THREE.Vector3(...axis))
    mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...axes))
    mesh.position.set(...shape.pos)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.updateMatrix()
    if (type === 'felt' || type === 'wool') addFibers(mesh,colors[shape.finish],type,index,strands)
    group.add(mesh)
  }
  if (strands.position.length) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(strands.position,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(strands.color,3))
    group.add(new THREE.LineSegments(geometry,fiberFinish))
  }
  return { group, palette:[...new Set(draw.shapes.map(({finish})=>colors[finish]))] }
}
const camera=new THREE.OrthographicCamera(-2,2,2,-2,.1,32)
function frameModel(group,yaw,pitch) {
  const eye=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  camera.position.copy(eye).multiplyScalar(9)
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld()
  const low=new THREE.Vector3(Infinity,Infinity,Infinity), high=low.clone().multiplyScalar(-1)
  const point=new THREE.Vector3()
  group.updateMatrixWorld(true)
  for(const mesh of group.children) {
    const position=mesh.geometry.attributes.position
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      low.min(point)
      high.max(point)
    }
  }
  const span=Math.max(high.x-low.x,high.y-low.y)*1.19
  const x=(low.x+high.x)/2,y=(low.y+high.y)/2
  camera.left=x-span/2; camera.right=x+span/2
  camera.top=y+span/2; camera.bottom=y-span/2
  camera.updateProjectionMatrix()
}
const scratch=document.createElement('canvas')
scratch.width=scratch.height=masterSize
const read=scratch.getContext('2d',{willReadFrequently:true})
const output=document.createElement('canvas')
const paint=output.getContext('2d')
function alphaBounds() {
  read.clearRect(0,0,masterSize,masterSize)
  read.drawImage(renderer.domElement,0,0)
  const {data}=read.getImageData(0,0,masterSize,masterSize)
  let x0=masterSize, y0=masterSize, x1=-1, y1=-1
  for(let y=0;y<masterSize;y++) for(let x=0;x<masterSize;x++) if(data[(y*masterSize+x)*4+3]>12){
    x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y)
  }
  if(x1<0) throw new Error('The render has no visible geometry.')
  if(x0===0||y0===0||x1===masterSize-1||y1===masterSize-1) throw new Error('The render touches the master frame edge.')
  return {x:x0-2,y:y0-2,w:x1-x0+5,h:y1-y0+5}
}
function renderSprite(bounds,size) {
  output.width=output.height=size
  paint.imageSmoothingQuality='high'
  const factor=size*.85/Math.max(bounds.w,bounds.h)
  const w=bounds.w*factor,h=bounds.h*factor
  paint.drawImage(scratch,bounds.x,bounds.y,bounds.w,bounds.h,(size-w)/2,(size-h)/2,w,h)
  const url=output.toDataURL('image/webp',.90)
  if(!url.startsWith('data:image/webp;')) throw new Error('Chromium cannot encode WebP.')
  return url.split(',')[1]
}
window.renderIllustration=(id,saveMaster)=>{
  const design=collection.find((entry)=>entry.id===id)
  const {group,palette}=makeModel(design)
  scene.add(group)
  try {
    frameModel(group,design.yaw??.47,design.pitch??.37)
    renderer.render(scene,camera)
    const bounds=alphaBounds()
    const aspect=bounds.w/bounds.h
    return {
      image:renderSprite(bounds,256), large:renderSprite(bounds,512),
      master:saveMaster?scratch.toDataURL('image/png').split(',')[1]:undefined,
      metadata:{
        id,name:design.name,category:design.category,material:design.material,
        path:`illustrations/${design.category}/${id}.webp`,
        aspectRatio:+aspect.toFixed(3),
        opticalScale:design.opticalScale??1,
        collisionRadius:+(Math.max(.26,.37*Math.pow(Math.min(aspect,1/aspect),.32))).toFixed(3),
        collisionDimensions:[+(bounds.w/Math.max(bounds.w,bounds.h)*.75).toFixed(3), +(bounds.h/Math.max(bounds.w,bounds.h)*.75).toFixed(3)],
        palette,
        priority:design.priority??2,
        flexibility:design.flexibility??{clay:.28,felt:.68,fabric:.83,wool:.91}[design.material],
      },
    }
  } finally {
    scene.remove(group)
    for(const mesh of group.children) mesh.geometry.dispose()
  }
}



