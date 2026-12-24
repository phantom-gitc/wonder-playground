import { arc, flowerAt, item, steps, TAU, upright } from './geometry.mjs'

export const studio = [
  item('table-lamp','Table lamp',({disk,lathe,rod,ball})=>{
    disk([0,-.78,0],.53,.13,'rose',undefined,.07)
    disk([0,-.663,0],.40,.05,'coral')
    rod([0,-.67,0],[0,.50,0],.093,'sand')
    lathe([0,.36,0],[[.62,-.25],[.68,-.21],[.43,.42],[.38,.45],[.35,.40],[.57,-.17]],'coral',.025)
    ball([0,.22,0],.24,'cream')
    ball([.42,-.64,.07],.065,'yellow')
  }),
  item('chair','Sculptural chair',({box,rod,ball,stitch})=>{
    box([0,-.09,.04],[.62,.14,.62],'rose',.13)
    stitch([[-.49,-.098,.659],[.51,-.098,.659]],.010,'cream',.062,.045)
    box([0,.51,-.48],[.58,.55,.17],'coral',.16,[-.17,0,0])
    ball([0,.47,-.34],[.46,.40,.13],'rose',[-.17,0,0])
    for(const x of [-1,1])for(const z of [-1,1])rod([x*.44,-.13,z*.42],[x*.60,-.88,z*.55],.073,'sand')
    rod([-.43,-.18,.38],[.43,-.18,.38],.083,'rose')
  }),
  item('desk','Wooden desk',({box,rod,ball})=>{
    box([0,.50,0],[1.04,.115,.61],'sand',.09)
    box([.48,.26,-.05],[.41,.173,.45],'brown',.062)
    box([.48,.26,.39],[.371,.133,.041],'sand',.036)
    ball([.49,.26,.44],.056,'yellow')
    for(const x of [-1,1])for(const z of [-1,1])rod([x*.82,.45,z*.42],[x*.89,-.70,z*.46],.085,'brown')
    rod([-.82,-.35,-.34],[.82,-.35,-.34],.066,'sand')
  }),
  item('floor-lamp','Floor lamp',({disk,lathe,rod,ball})=>{
    disk([-.23,-1.07,0],.45,.11,'teal',undefined,.07)
    rod([-.23,-.97,0],[-.23,.69,0],.079,'sand')
    rod([-.23,.67,0],[.32,.74,0],.067,'sand')
    lathe([.42,.66,0],[[.43,-.24],[.47,-.19],[.34,.30],[.20,.40],[.15,.33],[.36,-.16]],'moss',.025,[0,0,.22])
    ball([.45,.51,0],.175,'cream')
  },{opticalScale:1.08}),
  item('bookshelf','Minimal bookshelf',({box,ball})=>{
    for(const y of [-.78,-.12,.53,.89])box([0,y,0],[.76,.059,.37],'sand',.043)
    for(const x of [-.70,.70])box([x,.05,0],[.079,.91,.37],'brown',.065)
    const books=['coral','teal','cream','violet','moss']
    steps(4,i=>box([-.53+i*.133,.10,-.04],[.054,.24-i*.014,.24],books[i],.035,[0,0,.11*i]))
    steps(5,i=>box([-.52+i*.155,-.48,.02],[.063,.224+(i%2)*.055,.26],books[(i+2)%5],.033))
    ball([.43,.132,.08],[.157,.216,.149],'rose')
    box([-.29,.70,.06],[.25,.10,.22],'lilac',.041)
  }),
  item('stool','Sculptural stool',({disk,rod})=>{
    disk([0,.44,0],.70,.16,'violet',undefined,.12)
    disk([0,.56,0],.644,.078,'lilac',undefined,.062)
    steps(3,i=>{
      const a=.3+i*TAU/3, x=Math.cos(a),z=Math.sin(a)
      rod([x*.37,.34,z*.37],[x*.62,-.69,z*.62],.125,'coral')
      rod([x*.60,-.56,z*.60],[x*.62,-.70,z*.62],.133,'rose')
    })

  }),
  item('wall-clock','Retro wall clock',({disk,rod,ball})=>{
    disk([0,0,0],.90,.16,'coral',upright,.10)
    disk([0,0,.16],.79,.063,'cream',upright,.04)
    steps(12,i=>{
      const a=i*TAU/12, x=Math.cos(a),y=Math.sin(a)
      rod([x*.65,y*.65,.224],[x*.72,y*.72,.224],i%3===0?.024:.015,'teal')
    })
    rod([0,0,.253],[-.29,.34,.253],.036,'ink')
    rod([0,0,.263],[.37,.22,.263],.026,'teal')
    rod([0,0,.271],[.13,-.52,.271],.013,'coral')
    ball([0,0,.283],.059,'yellow')
  }),
  item('flower-vase','Ceramic flower vase',(draw)=>{
    const {lathe,rod,ball}=draw
    lathe([0,-.25,0],[[0,-.55],[.31,-.55],[.47,-.38],[.51,-.15],[.38,.15],[.21,.34],[.20,.51],[.13,.51],[.13,.25],[.29,-.03],[.32,-.39],[0,-.42]],'blue',.036)
    rod([0,.08,0],[-.40,.91,.05],.034,'teal')
    rod([0,.13,0],[.45,.66,.11],.036,'green')
    ball([.26,.45,.11],[.20,.07,.043],'moss',[0,0,.27])
    flowerAt(draw,-.40,.91,.05,.30,'cream','yellow',7)
    flowerAt(draw,.45,.66,.11,.25,'rose','yellow',6)
  }),
  item('beanbag','Soft beanbag',({ball,curve})=>{
    ball([0,-.25,.04],[.88,.51,.70],'rose',[0,0,.12])
    ball([-.30,.08,-.19],[.56,.68,.49],'rose',[0,0,-.34])
    ball([.30,-.14,.35],[.48,.30,.39],'coral',[0,0,.15])
    curve([[-.59,.36,.20],[-.67,.07,.62],[-.26,-.62,.64],[.39,-.53,.61]],.018,'coral')
  }),
  item('desk-fan','Desk fan',({disk,ring,rod,ball,poly})=>{
    disk([0,-.75,0],.52,.10,'violet',undefined,.07)
    rod([0,-.68,0],[0,.22,-.10],.111,'lilac')
    disk([0,.28,-.135],.27,.20,'violet',upright,.10)
    ring([0,.28,.137],.69,.058,'violet',upright)
    ring([0,.28,.00],.67,.036,'violet',upright)
    for(let i=0;i<4;i++)poly([0,.28,.03],[[0,0],[-.13,.18],[-.18,.44],[.02,.56],[.20,.40],[.18,.17]],.031,'coral',.042,[0,0,i*TAU/4])
    for(let i=0;i<8;i++){
      const a=TAU*i/8
      rod([.10*Math.cos(a),.28+.10*Math.sin(a),.197],[.68*Math.cos(a),.28+.68*Math.sin(a),.144],.017,'lilac')
    }
    ball([0,.28,.18],[.166,.166,.091],'yellow')
  }),
]

function cameraLens(draw, x=0,y=0,z=.35) {
  const {disk,ring,ball}=draw
  disk([x,y,z],.49,.17,'ink',upright,.07)
  disk([x,y,z+.15],.435,.10,'silver',upright,.043)
  disk([x,y,z+.242],.375,.065,'violet',upright,.047)
  ring([x,y,z+.298],.318,.045,'ink',upright)
  ball([x,y,z+.308],[.267,.267,.074],'blue')
  ball([x-.084,y+.085,z+.373],[.084,.100,.014],'lilac',[0,0,-.46])
}

export const digitalCreativity = [
  item('digital-camera','Retro digital camera',(draw)=>{
    const {box,disk,rod}=draw
    box([0,0,0],[1.04,.61,.36],'coral',.12)
    box([.82,-.045,.33],[.195,.43,.123],'rose',.105)
    box([0,.47,-.018],[.984,.16,.326],'cream',.098)
    box([-.52,.47,.31],[.225,.103,.042],'ink',.039)
    box([-.52,.47,.358],[.165,.063,.019],'blue',.017)
    box([.52,.46,.317],[.16,.079,.056],'yellow',.047)
    disk([.69,.624,.02],.185,.062,'violet',undefined,.043)
    disk([-.67,.62,-.03],.122,.037,'silver')
    rod([-.92,.29,.341],[-.78,.29,.36],.029,'cream')
    cameraLens(draw,.13,-.044,.44)
  },{yaw:.54,pitch:.34}),
  item('microphone','Studio microphone',({disk,ball,ring,rod,tube})=>{
    disk([0,-.76,0],.51,.105,'lilac',undefined,.075)
    rod([0,-.69,0],[0,-.40,0],.10,'violet')
    tube(arc(Math.PI,Math.PI*2,.52,[0,.15,0],25),.068,'violet')
    ball([0,.31,0],[.34,.63,.33],'teal')
    steps(7,i=>ring([0,.25+i*.077,0],.337*Math.sqrt(1-((i*.077-.06)/.66)**2),.014,'moss'))
    ball([0,.12,.335],.053,'coral')
  }),
  item('robot','Miniature robot',({box,ball,rod})=>{
    box([0,-.13,0],[.47,.45,.31],'blue',.15)
    box([0,.51,.025],[.57,.38,.38],'cream',.17)
    box([0,.51,.38],[.46,.24,.052],'ink',.049)
    for(const s of [-1,1]){
      ball([s*.19,.54,.434],[.087,.105,.026],'moss')
      rod([s*.45,.14,0],[s*.65,-.23,0],.10,'lilac')
      ball([s*.66,-.27,.02],.126,'coral')
      rod([s*.25,-.53,0],[s*.28,-.76,0],.107,'teal')
      box([s*.28,-.80,.06],[.18,.10,.238],'violet',.073)
    }
    rod([0,.84,0],[.14,1.07,0],.043,'silver')
    ball([.14,1.10,0],.108,'coral')
    box([0,-.15,.308],[.217,.124,.042],'cream',.038)
    box([0,-.15,.35],[.109,.037,.028],'yellow',.021)
  }),
]

