import { arc, flowerAt, item, steps, TAU, upright } from './geometry.mjs'
const { cos, sin, PI } = Math

export const crayon = item('crayon','Clay crayon',({lathe,ring,box})=>{
  const angle=[0,0,-.62]
  lathe([0,0,0],[[0,-.86],[.17,-.84],[.18,.59],[.092,.81],[0,.94]],'violet',.018,angle)
  lathe([-.051,-.069,0],[[0,-.58],[.189,-.58],[.189,.59],[0,.59]],'cream',.013,angle)
  ring([-.336,-.456,0],.189,.025,'violet',angle)
  ring([.244,.345,0],.189,.025,'violet',angle)
  box([-.052,-.022,.181],[.074,.285,.024],'lilac',.022,angle)
  box([-.133,-.037,.187],[.024,.148,.018],'violet',.015,angle)
},{opticalScale:1.10})

export const garden = [
  item('rainbow','Tufted rainbow',({tube,ball})=>{
    for(const [i,tone] of ['coral','yellow','moss','blue','lilac'].entries()) {
      const r=.78-i*.139
      tube(arc(0,PI,r,[0,-.21,0],38),.079,tone)
    }
    for(const s of [-1,1]){
      ball([s*.643,-.278,.02],[.33,.168,.189],'cream')
      ball([s*.739,-.202,.08],[.146,.157,.171],'cream')
      ball([s*.510,-.243,.12],[.164,.171,.172],'cream')
    }
  },{material:'felt',priority:1,pitch:.20}),
  item('daisy','Felt daisy',(draw)=>{
    const {curve,ball}=draw
    curve([[.044,-.94,.023],[-.208,-.53,-.02],[.021,-.15,-.028],[.142,.329,.061]],.060,'teal',16)
    ball([-.225,-.538,.045],[.296,.109,.086],'moss',[0,0,-.50])
    ball([.292,-.289,.017],[.308,.115,.075],'moss',[0,0,.47])
    flowerAt(draw,.148,.442,.07,.615,'cream','yellow',10)
    for(let i=0;i<14;i++){
      const a=i*TAU/14
      ball([.148+.205*cos(a),.442+.205*sin(a),.202],.028,'orange')
    }
  },{material:'felt'}),
]

export const daily = [
  item('book','Clothbound book',({box,rod,poly,ball,stitch})=>{
    const angle=[0,0,.13]
    box([.025,-.024,0],[.68,.827,.196],'cream',.062,angle)
    box([0,0,.201],[.729,.872,.064],'violet',.062,angle)
    box([0,0,-.207],[.731,.874,.046],'violet',.041,angle)
    rod([-.807,.74,0],[-.585,-.958,0],.106,'violet')
    poly([.235,-.848,.102],[[-.089,.17],[.089,.17],[.089,-.24],[0,-.155],[-.089,-.24]],.028,'coral',.019,angle)
    ball([-.05,.211,.263],[.214,.195,.027],'yellow')
    for (let i=0;i<3;i++) rod([-.23,.23-i*.073,.292],[.14,.23-i*.073,.292],.011,'cream')
    stitch([[-.64,-.68,.266],[-.83,.701,.266], [.60,.89,.266]],.012,'blue',.068,.047)
  },{material:'fabric',finishMaterials:{cream:'clay'}}),
  item('tote','Stitched tote bag',({box,curve,poly,stitch})=>{
    box([0,-.27,0],[.68,.612,.28],'cream',.211)
    box([0,.285,.03],[.638,.085,.239],'cream',.077)
    for (const z of [-.194,.216]) curve([[-.37,.183,z],[-.45,1.04,z],[.49,1.04,z],[.38,.183,z]],.074,'teal',23)
    poly([.033,-.16,.285],[[-.27,-.17],[.27,-.17],[.27,.19],[-.27,.19]],.029,'moss',.05)
    stitch([[-.276,.04,.342],[-.276,-.369,.342],[.346,-.369,.342],[.346,.045,.342]],.013,'cream',.058,.036)
    stitch([[-.52,-.535,.174],[.53,-.535,.174]],.013,'teal',.064,.046)
  },{material:'fabric',priority:1}),
  item('cap','Corduroy cap',({ball,ribbon,tube,stitch})=>{
    ball([0,.04,-.14],[.68,.506,.512],'violet')
    ball([0,-.133,.006],[.656,.295,.592],'violet')
    ball([.053,-.301,.60],[.624,.083,.497],'lilac',[.12,.08,-.044])
    ribbon(steps(39,i=>{const t=i/38,a=(t-.5)*1.76;return [.60*sin(a),-.307+.058*cos(a),.35+.699*cos(a)]}),.037,.20,'cream')
    for(const x of [-.25,.25])tube([[x*.46,.503,-.13],[x,.459,.149],[x*1.33,.272,.345],[x*1.58,-.143,.492]],.016,'lilac')
    ball([0,.529,-.112],[.09,.045,.087],'lilac')
    ball([.044,.13,.489],[.161,.10,.031],'cream')
    stitch([[-.448,-.19,.523],[.389,-.19,.542]],.014,'blue',.061,.031)
  },{material:'fabric'}),
]

export const fantasy = [
  item('moon','Hand-shaped crescent',({poly,ball})=>{
    const outer=steps(44,i=>{const a=(.37+i/43*1.26)*PI;return [.90*cos(a),.90*sin(a)]})
    const [start,end]=[outer[0],outer.at(-1)]
    const inner=steps(35,i=>{
      const t=i/34
      return [end[0]-.409*sin(PI*t),end[1]+(start[1]-end[1])*t]
    })
    poly([0,0,0],[...outer,...inner.slice(1,-1)],.143,'yellow',.068,[0,0,-.20])
    for(const [x,y,r] of [[-.51,.37,.091],[-.61,-.016,.067],[-.44,-.43,.054],[-.679,-.217,.037]])ball([x,y,.164],[r,r,.021],'sand')
  },{material:'clay'}),
  item('star','Clay five-point star',({poly,ball})=>{
    const points=steps(10,i=>{
      const a=PI/2+i*TAU/10, r=i%2?.425:.9
      return [r*cos(a),r*sin(a)]
    })
    poly([0,0,0],points,.172,'yellow',.115,[0,0,.13])
    ball([0,0,.233],[.281,.263,.046],'yellow')
    for(const s of [-1,1])ball([s*.108,.021,.278],[.024,.028,.012],'brown')
  }),
  item('astronaut','Stitched astronaut',({box,ball,rod,ring,stitch})=>{
    box([0,-.168,-.116],[.423,.50,.282],'cream',.237)
    box([0,-.191,-.307],[.373,.400,.153],'blue',.137)
    ball([0,.466,.054],[.532,.489,.429],'cream')
    ball([0,.451,.342],[.414,.335,.236],'violet')
    ball([-.14,.535,.565],[.145,.064,.025],'blue',[0,0,-.32])
    ring([0,.452,.469],.371,.036,'blue',[1.48,0,0])
    for(const s of [-1,1]){
      rod([s*.414,.002,-.040],[s*.602,-.314,.021],.122,'cream')
      ball([s*.627,-.349,.065],[.15,.125,.108],'blue')
      rod([s*.213,-.564,-.039],[s*.257,-.719,-.007],.13,'cream')
      box([s*.269,-.772,.108],[.186,.107,.228],'blue',.087)
      stitch([[s*.367,-.227,.056],[s*.499,-.286,.111],[s*.61,-.316,.134]],.014,'coral',.034,.020)
    }
    box([0,-.209,.188],[.232,.151,.065],'coral',.059)
    for(const x of [-.08,.08])ball([x,-.2,.249],.050,'yellow')
  },{material:'fabric',finishMaterials:{violet:'clay',yellow:'clay'},priority:1}),
  item('ufo','Needle-felt UFO',({ball,lathe,ring,disk})=>{
    ball([0,-.05,0],[.955,.233,.716],'lilac')
    lathe([0,.002,0],[[.42,-.18],[.85,-.126],[.96,-.017],[.85,.144],[.51,.225],[.46,.164],[.75,.079],[.74,-.065],[.40,-.125]],'violet')
    ball([0,.239,0],[.50,.403,.46],'blue')
    ring([0,.151,0],.508,.062,'cream')
    disk([0,-.206,0],.314,.097,'violet')
    for(let i=0;i<10;i++){
      const a=i*TAU/10
      ball([.824*cos(a),-.017,.824*sin(a)],[.080,.063,.075],i%2?'yellow':'peach')
    }
    ball([-.117,.355,.336],[.144,.086,.043],'cream',[0,0,-.38])
  },{material:'felt',finishMaterials:{blue:'clay'},pitch:.45}),
  item('hot-air-balloon','Stitched hot-air balloon',({lathe,curve,ball,rod,box,stitch})=>{
    lathe([0,.25,0],[[0,-.50],[.151,-.47],[.43,-.270],[.595,.03],[.571,.36],[.426,.61],[.22,.742],[0,.79]],'coral')
    for(let i=0;i<8;i++){
      const a=i*TAU/8, x=cos(a), z=sin(a), tone=i%2?'rose':'cream'
      curve([[x*.118,-.237,z*.118],[x*.67,.08,z*.67],[x*.75,.83,z*.75],[x*.025,1.035,z*.025]],.031,tone,30)
    }
    for(const x of [-1,1])for(const z of [-1,1])rod([x*.16,-.201,z*.157],[x*.213,-.626,z*.216],.024,'cream')
    box([0,-.711,0],[.262,.130,.249],'sand',.091)
    stitch([[-.202,-.706,.25],[.213,-.706,.25]],.016,'cream',.051,.031)
    ball([0,-.556,0],[.102,.073,.088],'yellow')
  },{material:'fabric',priority:1}),
]

export const abstract = [
  item('knitted-heart','Knitted heart',({poly,ball,stitch})=>{
    const shape=steps(85,i=>{
      const t=i*TAU/85
      return [sin(t)**3*.92,(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*.050]
    })
    poly([0,0,0],shape,.173,'coral',.123,[0,0,.12])
    ball([-.292,.151,.132],[.481,.399,.203],'coral')
    ball([.302,.232,.130],[.447,.399,.207],'coral')
    stitch([[-.634,.271,.262],[-.472,-.133,.264],[-.191,-.465,.277],[.023,-.632,.267]],.012,'rose',.043,.041)
  },{material:'wool',priority:1}),
  item('fabric-flower','Fabric flower',({ball,ring,stitch})=>{
    for(let i=0;i<7;i++){
      const a=i*TAU/7, x=cos(a), y=sin(a)
      ball([x*.507,y*.507,0],[.439,.235,.141],i%2?'lilac':'blue',[.07,0,a])
      stitch([[x*.33,y*.33,.134],[x*.765,y*.765,.115]],.012,'cream',.054,.044)
    }
    ball([0,0,.123],[.338,.342,.238],'yellow')
    ring([0,0,.25],.242,.030,'cream',upright)
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      ball([.184*cos(a),.183*sin(a),.332],.027,'orange')
    }
  },{material:'fabric',finishMaterials:{yellow:'felt'},priority:1}),
  item('woven-sphere','Woven sphere',({ball,tube})=>{
    ball([0,0,0],.752,'teal')
    for(let i=0;i<7;i++){
      const rotation=i*TAU/7
      tube(steps(81,j=>{
        const a=j*TAU/80, r=.776+.032*cos(a*7+rotation*2), b=rotation+.46*sin(a)
        return [r*cos(a)*cos(b),r*sin(a),r*cos(a)*sin(b)]
      }),.047,i%3?'moss':'cream')
    }
    tube(steps(89,i=>{
      const a=i*TAU/88, r=.775+.027*cos(a*14)
      return [r*cos(a),.093*sin(a*2),r*sin(a)]
    }),.049,'yellow')
  },{material:'wool',priority:1}),
]
