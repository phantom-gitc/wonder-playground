import { arc, item, steps, TAU, upright } from './geometry.mjs'
const {sin,cos,PI}=Math
export const playful = [
  item('paper-plane','Folded paper plane',({poly})=>{
    poly([0,0,0],[[-1.12,.18],[1.03,.64],[.26,-.63],[-.02,-.26]],.038,'cream',.018,[.36,0,0])
    poly([0,-.03,.028],[[-.66,-.06],[1.03,.64],[.01,-.29],[-.17,-.55]],.026,'blue',.012,[.40,0,0])
    poly([0,0,.052],[[-1.12,.18],[1.03,.64],[-.30,-.08]],.022,'lilac',.015,[.36,0,0])
  }),
  item('rocket','Miniature rocket',({lathe,ball,poly,ring,stitch})=>{
    lathe([0,0,0],[[0,-.69],[.32,-.69],[.42,-.34],[.44,.13],[.34,.50],[.19,.78],[0,1.00]],'cream',.035)
    lathe([0,0,0],[[.35,.51],[.25,.73],[.13,.90],[0,1.02],[0,.53]],'coral',.026)
    lathe([0,-.38,0],[[0,-.52],[.27,-.52],[.28,-.41],[.23,-.17],[0,-.17]],'violet',.031)
    for(const s of [-1,1])poly([0,0,0],[[s*.35,.01],[s*.69,-.43],[s*.78,-.77],[s*.33,-.61]],.089,'coral',.053)
    ball([0,.16,.405],[.205,.205,.062],'blue')
    ring([0,.16,.444],.199,.044,'violet',upright)
    ball([-.065,.224,.459],[.057,.058,.019],'lilac')
    ball([0,-.93,0],[.147,.20,.148],'yellow')
    stitch([[.204,-.587,.330],[.204,-.253,.370],[.22,.325,.339]],.011,'peach',.053,.043)
    for(const side of [-1,1]) stitch([[side*.49,-.208,.124],[side*.709,-.639,.118]],.010,'cream',.055,.046)
  }),
  item('ringed-planet','Planet with rings',({ball,lathe,curve})=>{
    ball([0,0,0],.66,'yellow')
    lathe([0,0,0],[[.802,-.045],[1.36,-.058],[1.36,.028],[.802,.045]],'violet',.024,[.20,.20,-.29])
    lathe([0,0,0],[[1.09,-.059],[1.214,-.059],[1.214,.047],[1.09,.052]],'lilac',.012,[.20,.20,-.29])
    curve([[-.49,.28,.342],[-.37,.48,.51],[.04,.46,.58],[.47,.26,.406]],.052,'sand',18)
    ball([.30,.47,.353],[.093,.065,.039],'cream',[0,0,-.35])
  },{yaw:.46,pitch:.48,opticalScale:1.04}),
  item('rubber-duck','Rubber duck',({ball})=>{
    ball([.04,-.31,0],[.72,.45,.46],'yellow')
    ball([-.37,.24,.014],[.42,.43,.36],'yellow')
    ball([-.71,.17,.031],[.28,.112,.208],'coral',[0,0,-.07])
    ball([.39,-.12,.32],[.34,.157,.106],'sand',[0,0,.35])
    ball([.60,-.14,-.015],[.235,.24,.23],'yellow',[0,0,-.62])
    for(const z of [-.279,.293]){
      ball([-.55,.34,z],[.062,.063,.039],'ink')
      ball([-.568,.358,z+.035],[.018,.018,.012],'cream')
    }
  },{yaw:-.48}),
  item('toy-dinosaur','Toy dinosaur',({ball,rod,curve,poly})=>{
    ball([.04,-.04,0],[.68,.42,.36],'moss',[0,0,.1])
    curve([[.36,.035,.03],[.57,.26,.02],[.64,.66,.016],[.72,.73,.02]],.208,'moss',14)
    ball([.86,.73,.03],[.34,.22,.24],'moss')
    curve([[-.43,-.04,0],[-.73,-.055,0],[-.91,.18,0],[-1.05,.32,0]],.138,'moss',14)
    for(const x of [-.38,.34])for(const z of [-.24,.24]){
      rod([x,-.20,z],[x+.09,-.51,z],.120,'teal')
      ball([x+.164,-.53,z],[.166,.098,.128],'teal')
    }
    for(let i=0;i<4;i++)poly([-.39+i*.22,.34+(i%2)*.045,0],[[-.09,-.06],[0,.20],[.115,-.06]],.065,'yellow',.04)
    ball([.963,.790,.237],.057,'ink')
    ball([1.015,.69,.241],.036,'coral')
  }),
]

export const sculptures = [
  item('silk-ribbon','Twisted silk ribbon',({ribbon})=>{
    ribbon(steps(81,i=>{
      const t=i/80,a=t*TAU*1.26
      return [cos(a)*(.66+t*.13),1.62*t-.81,sin(a)*.53]
    }),.27,TAU*.69,'rose')
  },{yaw:.35}),
  item('ceramic-knot','Ceramic knot',({tube})=>{
    const pts=steps(97,i=>{
      const t=i*TAU/96,r=.67+.24*cos(3*t)
      return [r*cos(2*t),r*sin(2*t),.253*sin(3*t)]
    })
    tube(pts,.194,'teal')
  },{yaw:.32,pitch:.40}),
  item('four-point-star','Inflated four-point star',({pillow})=>{
    pillow([0,0,0],[.10,0,.20],'yellow')
  }),
  item('spiral','Organic spiral sculpture',({tube})=>{
    tube(steps(75,i=>{
      const t=i/74,a=t*TAU*1.54,r=.14+.75*t
      return [cos(a)*r,sin(a)*r,.20*sin(t*PI)*cos(a)]
    }),.100,'coral')
  }),
  item('arch','Architectural arch',({tube,box,ball})=>{
    for(let i=0;i<3;i++){
      const r=.66-i*.15,z=i*.117
      tube(arc(0,PI,r,[0,.135,z],30),.077,['coral','rose','cream'][i])
      for(const s of [-1,1])box([s*r,-.264,z],[.077,.41,.084],['coral','rose','cream'][i],.055)
    }
    box([0,-.71,.116],[.79,.089,.34],'sand',.065)
    ball([.22,-.47,.279],.143,'violet')
  }),
  item('checkerboard-cube','Checkerboard cube',({box})=>{
    box([0,0,0],[.76,.76,.76],'cream',.13)
    for(const s of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=(i-1)*.42,y=(j-1)*.42,m=(i+j)%2?'cream':'violet'
      box([x,y,s*.76],[.207,.207,.018],m,.016)
      box([s*.76,y,x],[.018,.207,.207],m,.016)
      box([x,s*.76,y],[.207,.018,.207],m,.016)
    }
  }),
  item('abstract-blob','Organic abstract blob',({ball})=>{
    ball([-.30,-.13,0],[.55,.58,.53],'lilac',[0,0,.45])
    ball([.22,-.19,.1],[.64,.35,.43],'lilac',[0,0,.49])
    ball([.45,.40,-.06],[.39,.48,.34],'violet',[0,0,-.36])
    ball([-.17,.42,-.12],[.31,.45,.33],'lilac',[0,0,.41])
    ball([-.34,.003,.448],[.18,.116,.074],'rose',[0,0,.42])
    ball([.17,-.291,.455],[.107,.083,.059],'blue')
  }),
]

