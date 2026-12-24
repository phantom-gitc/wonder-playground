export const colors = {
  violet: '#3659DB', yellow: '#F3D36B', coral: '#E75C46', moss: '#8DA66B',
  blue: '#8DBDE0', rose: '#D98BA3', lilac: '#AB98D9', sand: '#D3AC86',
  cream: '#E9DDC8', teal: '#367A78', ink: '#263334', green: '#65824B',
  red: '#E75C46', brown: '#845847', silver: '#A6B8BE', white: '#F3EBDA',
  peach: '#EDA58D', orange: '#ED9748',
}

const { cos, sin, PI, hypot } = Math
export const TAU = PI * 2
export const steps = (count, fn) => Array.from({ length: count }, (_, index) => fn(index))
const identity = [[1,0,0],[0,1,0],[0,0,1]]
const add = (a, b) => a.map((v, i) => v + b[i])
const sub = (a, b) => a.map((v, i) => v - b[i])
const mul = (p, n) => p.map((v) => v * n)
const unit = (p) => mul(p, 1 / hypot(...p))
const cross = ([x,y,z], [a,b,c]) => [y*c-z*b, z*a-x*c, x*b-y*a]
function rotation([x,y,z]) {
  return identity.map(([a,b,c]) => {
    const py=b*cos(x)-c*sin(x), pz=b*sin(x)+c*cos(x)
    const rx=a*cos(y)+pz*sin(y), rz=-a*sin(y)+pz*cos(y)
    return [rx*cos(z)-py*sin(z), rx*sin(z)+py*cos(z), rz]
  })
}
export function sculpt() {
  const shapes = []
  function put(kind, pos, dim, finish, edge=0, angles=[0,0,0], path=[], axes=rotation(angles)) {
    shapes.push({ kind, pos, dim, finish, edge, path, axes })
  }
  const box = (p,d,c,r=.06,a) => put('b',p,d,c,r,a)
  const ball = (p,d,c,a) => put('e',p,typeof d === 'number' ? [d,d,d] : d,c,0,a)
  const disk = (p,r,h,c,a,e=.025) => put('c',p,[r,h,r],c,minEdge(r,h,e),a)
  const ring = (p,r,t,c,a) => put('t',p,[r,t,0],c,0,a)
  const poly = (p,path,d,c,r=.035,a) => put('p',p,[0,0,d],c,r,a,path)
  const lathe = (p,path,c,r=.02,a) => put('l',p,[0,0,0],c,r,a,path)
  function rod(a,b,r,c) {
    const vector=sub(b,a)
    if (hypot(...vector)<.0001) return
    const axis=unit(vector)
    const side=unit(cross(axis, Math.abs(axis[2])>.9 ? [1,0,0] : [0,0,1]))
    put('a',mul(add(a,b),.5),[r,hypot(...vector)*.5,0],c,0,[],[],[side,axis,cross(side,axis)])
  }
  function tube(points, r, c, profile) {
    shapes.push({ kind: 'tube', pos: [0,0,0], dim: [r,0,0], finish: c, edge: 0, path: points, profile, axes: identity })
  }
  function curve(points, r, c, density=12) {
    const [a,b,d,e]=points
    tube(steps(density+1,(i)=>{
      const t=i/density, u=1-t
      return a.map((v,k)=>u**3*v+3*u*u*t*b[k]+3*u*t*t*d[k]+t**3*e[k])
    }), r, c)
  }
  function ribbon(points, width, twist, finish) {
    shapes.push({ kind: 'ribbon', pos: [0,0,0], dim: [width,twist,0], finish, edge: 0, path: points, axes: identity })
  }
  function stitch(points, radius, color, length = .087, gap = .052) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], vector = sub(b, a), span = hypot(...vector)
      for (let t = 0; t + length <= span; t += length + gap) {
        rod(add(a, mul(vector, t/span)), add(a, mul(vector, (t+length)/span)), radius, color)
      }
    }
  }
  function pillow(pos, angles, finish) {
    put('pillow',pos,[0,0,0],finish,0,angles)
  }
  return { shapes, box, ball, disk, ring, poly, lathe, rod, tube, curve, ribbon, pillow, stitch }
}
function minEdge(r,h,e) { return Math.min(r,h,e) }
export const upright = [PI/2,0,0]
export const arc = (a,b,r,at = [0,0,0], count=20) =>
  steps(count+1, (i) => {
    const t=a+(b-a)*i/count
    return [at[0]+cos(t)*r,at[1]+sin(t)*r,at[2]]
  })
export const flowerAt = (draw, x, y, z, petals, flower, center, count=8) => {
  for(let i=0;i<count;i++){
    const t=i*TAU/count
    draw.ball([x+cos(t)*petals*.65,y+sin(t)*petals*.65,z], [petals*.67,petals*.24,.1], flower,[0,0,t])
  }
  draw.ball([x,y,z+.07],[petals*.47,petals*.47,.16],center)
}
export function item(id,name,build,options={}) {
  return { id,name,build, ...options }
}




