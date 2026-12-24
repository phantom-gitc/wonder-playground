import { item, steps, TAU, upright } from './geometry.mjs'
const { cos, sin, PI } = Math

export const music = [
  item('speaker','Studio speaker',({box,ball,disk,ring,rod})=>{
    box([0,0,0],[.61,.92,.48],'teal',.16)
    box([0,0,.47],[.53,.81,.095],'cream',.089)
    for (const [y,r] of [[-.26,.332],[.415,.20]]) {
      ring([0,y,.546],r,.039,'ink',upright)
      disk([0,y,.552],r*.89,.04,'teal',upright)
      for (let i=0;i<4;i++) ring([0,y,.595-i*.002],r*(.25+i*.133),.009,'blue',upright)
      ball([0,y,.595],[r*.39,r*.39,.077],'teal')
    }
    rod([-.175,-.71,.573],[.017,-.71,.574],.02,'orange')
    ball([.17,-.71,.57],.038,'yellow')
  },{finishMaterials:{teal:'fabric'}}),
  item('cassette','Cassette tape',({box,disk,ring,rod})=>{
    box([0,0,0],[1.05,.655,.205],'lilac',.134)
    box([0,.102,.209],[.93,.439,.043],'cream',.041)
    box([0,.11,.249],[.629,.172,.036],'teal',.034)
    for(const x of [-.42,.42]){
      disk([x,.11,.282],.133,.036,'yellow',upright)
      ring([x,.11,.313],.073,.025,'ink',upright)
      steps(6,i=>{const a=i*TAU/6; disk([x+.104*cos(a),.11+.104*sin(a),.318],.017,.009,'cream',upright)})
    }
    rod([-.24,.095,.286],[.23,.095,.286],.018,'peach')
    for(const x of [-.77,.77])disk([x,-.45,.204],.056,.035,'ink',upright)
    box([0,-.565,.207],[.465,.067,.025],'lilac',.017)
  }),
  item('guitar','Acoustic guitar',({ball,box,ring,rod,disk})=>{
    const angle = -.35
    const point = ([x,y,z]) => [x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),z]
    const rot = [0,0,angle]
    ball(point([0,-.52,0]),[.58,.56,.215],'orange',rot)
    ball(point([0,-.076,.013]),[.439,.43,.195],'orange',rot)
    box(point([0,.49,.034]),[.113,.61,.085],'teal',.069,rot)
    box(point([0,1.10,.032]),[.162,.225,.10],'teal',.088,rot)
    disk(point([0,-.21,.210]),.17,.028,'ink',upright)
    ring(point([0,-.21,.237]),.18,.024,'cream',upright)
    box(point([0,-.66,.224]),[.22,.058,.031],'brown',.024,rot)
    for (let x of [-.08,-.025,.025,.08]) rod(point([x,-.653,.268]),point([x,1.23,.145]),.009,'cream')
    steps(8,i=>rod(point([-.106,.07+i*.103,.129]),point([.106,.07+i*.103,.129]),.013,'sand'))
    for(const s of [-1,1]) for(const y of [1.02,1.19]) ball(point([s*.19,y,.042]),.054,'cream')
  },{opticalScale:1.1,pitch:.23}),
  item('film-roll','35mm film roll',({disk,ring,box,rod,ribbon})=>{
    disk([-.26,.03,0],.424,.59,'ink',undefined,.08)
    disk([-.26,.634,0],.454,.087,'silver',undefined,.05)
    disk([-.26,-.582,0],.453,.068,'silver',undefined,.047)
    disk([-.26,.738,0],.15,.043,'ink')
    ring([-.26,.663,0],.31,.027,'ink')
    box([-.26,.02,.41],[.35,.415,.027],'yellow',.025)
    box([-.26,.208,.439],[.31,.108,.012],'coral',.011)
    rod([-.44,-.12,.447],[-.08,-.12,.447],.016,'cream')
    ribbon(steps(43,i=>{const t=i/42;return [.06+t*.85,-.13+.28*sin(t*PI),.20+.37*sin(t*PI*.78)]}),.238,-.32,'teal')
    for(const y of [-.32,.06]) steps(6,i=>box([.405+i*.083,y+.07*sin(i*.4),.46+i*.035],[.022,.032,.017],'cream',.012))
  },{yaw:.52,pitch:.39}),
  item('radio','Portable radio',({box,ball,curve,rod,disk,ring})=>{
    box([0,-.09,0],[.98,.61,.32],'coral',.17)
    curve([[-.55,.49,-.06],[-.57,1.08,-.07],[.58,1.02,-.07],[.54,.49,-.06]],.083,'teal')
    box([-.405,-.06,.316],[.39,.41,.065],'cream',.062)
    for(let y=0;y<6;y++) for(let x=0;x<5;x++) ball([-.69+.144*x,-.34+.114*y,.381],[.028,.026,.012],'teal')
    box([.43,.229,.317],[.355,.128,.067],'teal',.056)
    rod([.19,.229,.39],[.67,.229,.39],.023,'cream')
    rod([.47,.168,.405],[.47,.292,.405],.014,'yellow')
    disk([.5,-.239,.367],.162,.075,'yellow',upright)
    ring([.5,-.239,.438],.113,.018,'orange',upright)
    rod([.66,.49,-.14],[.89,1.09,-.18],.028,'silver')
    ball([.89,1.09,-.18],.047,'teal')
  },{priority:1}),
  item('piano','Upright piano',({box,rod,disk})=>{
    box([0,.24,-.25],[1.07,.57,.30],'teal',.14)
    box([0,.47,.055],[.89,.253,.027],'moss',.025)
    box([0,-.25,.01],[1.1,.12,.57],'teal',.11)
    for (const x of [-.94,.94]) {
      box([x,-.477,-.12],[.127,.28,.35],'teal',.082)
      box([x,-.74,.00],[.178,.066,.35],'moss',.063)
    }
    steps(14,i=>box([-.815+i*.126,-.122,.257],[.060,.038,.28],'cream',.025))
    steps(13,i=>{if (![2,6,9].includes(i%11)) box([-.752+i*.126,-.077,.128],[.032,.049,.175],'ink',.028)})
    for(const x of [-.113,0,.113])rod([x,-.655,.245],[x,-.677,.38],.026,'yellow')
    disk([-.82,.735,-.145],.064,.062,'yellow')
  },{pitch:.53}),
  item('turntable','Record turntable',({box,disk,ring,rod,ball})=>{
    box([0,-.22,0],[1.04,.175,.70],'peach',.128)
    box([0,-.066,0],[.98,.040,.64],'cream',.039)
    disk([-.255,-.015,-.012],.60,.044,'teal')
    disk([-.255,.039,-.012],.563,.017,'ink')
    for(let i=0;i<7;i++)ring([-.255,.057,-.012],.25+i*.042,.009,'teal')
    disk([-.255,.067,-.012],.214,.017,'coral')
    disk([-.255,.091,-.012],.037,.030,'cream')
    disk([.703,.073,-.407],.169,.101,'teal')
    rod([.703,.19,-.407],[.838,.18,.213],.049,'teal')
    rod([.838,.18,.213],[.547,.123,.396],.042,'teal')
    box([.502,.12,.413],[.094,.052,.069],'yellow',.045,[0,.37,0])
    ball([.805,.001,.48],.072,'orange')
  },{pitch:.65,priority:1}),
]

export const food = [
  item('avocado','Avocado half',({poly,ball})=>{
    const outline=steps(70,i=>{
      const angle=i*TAU/70
      return [.65*cos(angle)*(1-.24*sin(angle)),.91*sin(angle)]
    })
    poly([0,0,-.107],outline,.165,'green',.099)
    poly([0,0,.097],outline.map(([x,y])=>[x*.94,y*.95]),.085,'moss',.069)
    poly([0,-.026,.205],outline.map(([x,y])=>[x*.78,y*.84]),.037,'moss',.039)
    ball([0,-.295,.254],[.390,.399,.094],'yellow')
    ball([0,-.268,.337],[.303,.318,.194],'brown')
    ball([-.092,-.177,.507],[.111,.064,.033],'sand',[0,0,.44])
  },{yaw:.32}),
  item('croissant','Clay croissant',({tube,curve})=>{
    const arc=steps(62,i=>{
      const t=i/61, a=(t-.5)*2.52
      return [1.02*sin(a),-.45+.75*cos(a),.26*sin(t*PI)]
    })
    tube(arc,.353,'orange',(t)=>{
      const taper=.045+.98*Math.pow(sin(t*PI),.72)
      const folded=.89+.12*Math.pow(.5+.5*cos((t-.49)*TAU*7),2.1)
      return taper*folded
    })
    for(const s of [-1,1]){
      curve([[s*.24,.427,.446],[s*.29,.46,.436],[s*.35,.50,.406],[s*.40,.53,.350]],.016,'yellow')
      curve([[s*.61,.252,.352],[s*.64,.305,.332],[s*.72,.32,.269],[s*.74,.333,.212]],.013,'sand')
    }
  },{pitch:.45}),
  item('orange','Mandarin orange',({ball,curve,rod})=>{
    ball([0,-.07,0],[.74,.66,.66],'orange')
    ball([0,.501,.03],[.146,.053,.134],'yellow')
    rod([0,.495,.03],[.09,.688,.046],.067,'green')
    ball([.249,.633,.032],[.357,.086,.158],'moss',[.10,.24,.31])
    curve([[.059,.63,.107],[.20,.65,.162],[.36,.688,.137],[.504,.714,.098]],.014,'green')
    for (let i=0;i<35;i++) {
      const a=i*2.39996, y=.590-i*.036, r=Math.sqrt(Math.max(.02,1-((y+.07)/.66)**2))
      ball([r*.74*cos(a),y+.012,r*.66*sin(a)],.014,i%3?'orange':'yellow')
    }
  }),
  item('banana','Banana',({tube,ball,curve,rod})=>{
    const shape=[[-.86,.74,.03],[-.92,.39,.04],[-.76,-.04,.075],[-.43,-.34,.081],[0,-.455,.084],[.44,-.335,.07],[.80,-.045,.035],[.94,.25,0]]
    tube(shape,.177,'yellow')
    for(const [p,d] of [[[-.41,-.283,.083],[.35,.265,.209]],[[.025,-.345,.084],[.37,.242,.204]],[[.46,-.237,.076],[.32,.207,.19]]])ball(p,d,'yellow')
    curve([[-.896,.59,.151],[-.95,-.45,.305],[.10,-.88,.310],[.802,-.03,.178]],.029,'sand',24)
    rod([-.86,.67,.04],[-.79,.891,.01],.109,'moss')
    rod([.907,.18,0],[.965,.32,-.01],.086,'brown')
  },{pitch:.29}),
  item('cherry','Cherries',({ball,curve,rod})=>{
    ball([-.45,-.26,0],[.455,.42,.412],'coral')
    ball([.37,-.37,.075],[.466,.459,.423],'coral')
    ball([-.48,.098,.045],[.15,.047,.12],'brown')
    ball([.38,.038,.094],[.144,.056,.124],'brown')
    curve([[-.48,.10,.04],[-.49,.55,.00],[-.02,.80,.00],[.027,.956,.016]],.043,'green')
    curve([[.38,.047,.09],[.42,.53,.08],[.07,.58,.049],[.027,.955,.016]],.041,'moss')
    ball([.24,.893,.02],[.31,.084,.13],'moss',[0,.15,.29])
    rod([.058,.876,.091],[.445,.969,.097],.015,'green')
  },{material:'felt'}),
  item('doughnut','Embroidered doughnut',({ring,ball,tube,rod})=>{
    ring([0,0,0],.63,.251,'sand',upright)
    ring([0,0,.115],.629,.202,'rose',upright)
    tube(steps(73,i=>{const a=i*TAU/72,r=.798+.035*sin(a*9);return [r*cos(a),r*sin(a),.20+.025*cos(a*7)]}),.071,'rose')
    for(let i=0;i<26;i++){
      const a=i*2.39996, r=.55+(i%4)*.062, z=.28+.035*cos(i*.9)
      const x=r*cos(a), y=r*sin(a), b=1.3*a
      rod([x-.041*cos(b),y-.041*sin(b),z],[x+.041*cos(b),y+.041*sin(b),z+.015],.023,['cream','teal','yellow'][i%3])
    }
    ball([-.31,.68,.253],[.09,.07,.04],'rose')
  },{material:'fabric',priority:1}),
  item('ice-cream','Ice cream cone',({lathe,ball,curve})=>{
    lathe([0,-.22,0],[[0,-.77],[.11,-.68],[.24,-.28],[.39,.20],[.43,.40],[0,.40]],'sand',.035)
    for (const direction of [-1,1]) for(let index=0;index<8;index++){
      const start=index*TAU/8
      const coordinates=steps(14,i=>{
        const t=i/13, a=start+direction*t*2.8, r=.10+.33*t
        return [r*cos(a),-.90+t*1.07,r*sin(a)]
      })
      for (let i=3;i<coordinates.length;i+=3){
        const [a,b,c,d]=coordinates.slice(i-3,i+1)
        curve([a,b,c,d],.014,'orange',6)
      }
    }
    ball([0,.283,0],[.53,.39,.48],'cream')
    ball([.026,.675,-.015],[.437,.401,.414],'rose')
    ball([.12,1.018,.027],.135,'coral')
    for (const [x,y,z] of [[-.26,.37,.334],[.29,.367,.3],[.21,.168,.385],[-.397,.224,.255]]) ball([x,y,z],.093,'cream')
  },{material:'felt',finishMaterials:{sand:'clay',orange:'clay'},priority:1}),
]

