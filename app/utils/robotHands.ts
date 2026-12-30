import * as T from 'three'
import type { Gesture } from '../../shared/mascot'

const steel=0x59646a, rubber=0x232930, ivory=0xf6e9ce, red=0xf4432a, teal=0x64ffdb, gold=0xffbe39
const colors=[red,ivory,teal,0x4582f5,gold,0x5ad17e]

const handSize=1.25

// All hand poses and held objects are in head-local coordinates. The key
// light stays fixed in the scene as the character turns underneath it.
export function robotHands(scene:T.Scene, head:T.Group){
  const rig=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),180)
  rig.frustumCulled=false
  rig.visible=false
  const sky=new T.HemisphereLight(0xfff9ee,0xb1b7c3,1.75)
  const key=new T.DirectionalLight(0xfff5e5,2.1)
  key.position.set(-3,8,6)
  head.add(rig)
  scene.add(sky,key)
  const parent=new T.Object3D(),item=new T.Object3D()
  const matrix=new T.Matrix4(),color=new T.Color()
  let count=0, amount=0, last:Gesture='rest'
  function base(x:number,y:number,z:number,rx=0,ry=0,rz=0,k=1){
    parent.position.set(x,y,z)
    parent.rotation.set(rx,ry,rz)
    parent.scale.setScalar(k*amount)
    parent.updateMatrix()
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,rx=0,ry=0,rz=0){
    item.position.set(x,y,z)
    item.scale.set(w,h,d)
    item.rotation.set(rx,ry,rz)
    item.updateMatrix()
    rig.setMatrixAt(count,matrix.multiplyMatrices(parent.matrix,item.matrix))
    rig.setColorAt(count++,color.setHex(tint))
  }
  function palm(side:number,curl:number){
    box(0,-1.35,0,1.15,.53,.92,rubber)
    box(0,-1.09,0,1.5,.36,1.15,red)
    box(0,-.35,0,2.05,1.3,1.15,rubber)
    box(0,-.28,.57,1.83,1.1,.36,steel)
    box(0,-.28,.77,1.22,.73,.11,red)
    box(0,-.28,.85,.65,.17,.1,teal)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.54
      const length=i===0||i===3 ? .68 : .96
      box(x,.28,.04,.44,.42,.76,steel)
      box(x,.43+length/2,.12,.46,length,.68,ivory)
      const angle=curl*(1.32+.08*i)
      box(x,.43+length+Math.cos(angle)*.33,.12+Math.sin(angle)*.33,.45,.66,.64,ivory,angle)
    }
    box(-side*1.15,-.25,.22,.55,.64,.73,steel,0,0,-side*.5)
    box(-side*1.41,.18,.36,.58,.83,.66,ivory,curl*.65,0,side*.08)
  }
  function draw(action:Gesture,dt:number,time:number,x:number,y:number){
    if(action==='rest' && amount===0){rig.visible=false;return false}
    const deploying=action!=='rest' && (last==='rest'||action===last)
    if(last==='rest')last=action
    amount=T.MathUtils.damp(amount,deploying?1:0,deploying?20:22,dt)
    if(amount<.02&&!deploying){
      rig.visible=false;amount=0;last='rest'
      return action!=='rest'
    }
    const act=last
    count=0
    const wave=Math.sin(time*9)
    const slow=Math.sin(time*3)
    const single=['wave','repair','reach','groom','coffee','tinker'].includes(act)
    for(const side of [-1,1]){
      if(single && side!==(act==='reach'&&x<0?-1:1))continue
      const a=side
      let px=a*11.55,py=-2+slow*.36,pz=2.2
      let rx=.22,ry=-a*.38,rz=-a*.24,curl=.32,k=1
      if(act==='wave'){px=12.35;py=3+slow;pz=.6;rz=.58*wave;curl=.02;k=1.26}
      if(act==='groom'){px=3.5+3*slow;py=9.4+.4*wave;pz=3;rx=-.4;rz=2.05;curl=.64}
      if(act==='shield'){px=a*2.25;py=-1.35+.34*wave;pz=9.65;rz=-a*.32;curl=.18}
      if(act==='push'){px=a*3.25;py=-1;pz=10.3+slow;rz=-a*.24;curl=.25;k=1.05+slow*.17}
      if(act==='heart'){px=a*2.85;py=-5.85;pz=9.35;rz=a*.89;ry=a*.05;curl=.71}
      if(act==='hang'){px=a*11.65;py=-2.85+wave*.42;rz=-a*(1.97+slow*.25)}
      if(act==='tinker'){px=11.6;py=.25+slow;pz=3.7;rz=.65;curl=.65}
      if(act==='cube'){px=a*3.56;py=-6.5;rz=a*1.23;curl=.65;pz=9.8}
      if(act==='type'){px=a*2.25;py=-6.1+.27*Math.sin(time*18+a);rx=1.04;rz=a*2.86;curl=.4;pz=9.5;k=.78}
      if(act==='coffee'||act==='repair'){px=10;py=-2+slow;pz=6.6;rz=.55;curl=.82}
      if(act==='reach'){px=T.MathUtils.clamp(x,-10,10);py=T.MathUtils.clamp(y-1,-7,7);pz=9.6;curl=.48+.47*slow}
      base(px,py,pz,rx,ry,rz,k*handSize)
      palm(a,curl)
    }
    if(act==='cube'){
      base(0,-6.1,9.8,time*.96,time*1.45,.15)
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
        box(a*1.12,b*1.12,c*1.12,1.05,1.05,1.05,colors[(a*3+b*2+c+12)%6]!)
      }
    }
    if(act==='heart'){
      base(0,-4.8,10.7,.16,.05,0,1.08+.06*wave)
      const rows=['0110110','1111111','1111111','0111110','0011100','0001000']
      rows.forEach((row,j)=>[...row].forEach((v,i)=>{
        if(v==='1')box((i-3)*.39,(2-j)*.39,0,.4,.4,.5,i===1&&j===1?ivory:0xff385b)
      }))
    }
    if(act==='type'){
      base(0,-8.15,9.5,.48,0,0)
      box(0,0,0,9,.55,3,steel)
      for(let i=0;i<22;i++)box((i%11-5)*.73,.34,(i<11?-.5:.5),.64,.26,.7,i%5===0?red:ivory)
      box(0,1.47,1.54,9,3.2,.42,rubber,-.1)
      box(0,1.47,1.81,1.6,.24,.12,teal)
    }
    if(act==='coffee'){
      base(8.45,-1.05+slow,8.65,.25,-.3,.05)
      box(0,0,0,2.05,2,1.8,ivory)
      box(0,1.02,0,1.68,.08,1.45,0x45271b)
      box(1.4,0,0,.94,1.08,.52,ivory)
      box(0,0,.92,.88,.58,.1,red)
      for(let i=0;i<4;i++)box(Math.sin(time*5+i)*.28,1.5+i*.46,0,.27,.37,.27,ivory)
    }
    if(act==='repair'){
      base(9,-1.5+slow,8.3,.05,0,.65+wave*.22)
      box(0,0,0,.56,4.3,.48,steel)
      box(0,2,0,1.9,.58,.58,ivory)
      for(const s of [-1,1])box(s*.81,2.53,0,.53,1.3,.55,ivory)
    }
    rig.count=count
    rig.visible=true
    rig.instanceMatrix.needsUpdate=true
    rig.instanceColor!.needsUpdate=true
    return true
  }
  function hide(){rig.visible=false;last='rest';amount=0}
  function dispose(){head.remove(rig);scene.remove(sky,key);rig.geometry.dispose();rig.material.dispose();rig.dispose()}
  return {draw,hide,dispose}
}
