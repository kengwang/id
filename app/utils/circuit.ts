import * as T from 'three'
import { portraitMaterial } from './portraitMaterial'

// Build six populated board faces around one metal frame. All parts share a draw call.
export function circuit() {
  const pieces: { transform:T.Matrix4; color:string }[] = []
  for (let side=0; side<6; side++) {
    const turn = side<4 ? new T.Matrix4().makeRotationY(side*Math.PI/2) : new T.Matrix4().makeRotationX(side===4 ? Math.PI/2 : -Math.PI/2)
    function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string) {
      const transform = new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z).premultiply(turn)
      pieces.push({transform,color})
    }
    box(0,0,4.65,9.6,9.6,.3,'#0a272c')
    box(0,0,5.05,3.5,3.5,.52,'#081017')
    box(0,0,5.35,2.84,2.84,.16,'#637777')
    box(0,0,5.46,2.52,2.52,.14,'#102b35')
    box(0,0,5.56,1.45,1.45,.11,'#20edca')
    for (const dir of [-1,1]) {
      box(4.67*dir,0,5,.24,9.6,.48,'#718489')
      box(0,4.67*dir,5,9.6,.24,.48,'#495665')
      for (const corner of [-1,1]) {
        box(3.42*dir,3.4*corner,5.03,1.52,1.3,.48,'#080e13')
        for(let j=-2;j<=2;j++) {
          box(3.42*dir+j*.26,2.6*corner,4.97,.12,.38,.28,'#ffb354')
          box(3.42*dir+j*.26,4.2*corner,4.97,.12,.38,.28,'#90a4a8')
        }
        box(2.37*dir,3.3*corner,5,.18,1.06,.31,'#e44420')
      }
      for(let i=-5;i<=5;i++) {
        const a = i*.28, b = i*.398
        const tint = (i+side)%3===0 ? '#17dfbb' : '#227878'
        const bend = 2.34+.17*Math.abs(i)
        for(const vertical of [true,false]) {
          const trace = (x:number,y:number,w:number,h:number,color:string,z=4.86) =>
            vertical ? box(x,y*dir,z,w,h,.10,color) : box(y*dir,x,z,h,w,.10,color)
          trace(a,(bend+1.7)/2,.065,bend-1.7,tint)
          trace((a+b)/2,bend,Math.abs(a-b)+.06,.065,tint)
          trace(b,(bend+4.55)/2,.065,4.55-bend,tint)
          trace(a,1.95,.14,.36,'#efb565',5)
          if (i%2) trace(b,3.82,.19,.34,tint,5)
        }
      }
    }
  }
  const mesh = new T.InstancedMesh(new T.BoxGeometry(),portraitMaterial(true),pieces.length)
  pieces.forEach(({transform,color},i) => {
    mesh.setMatrixAt(i,transform)
    mesh.setColorAt(i,new T.Color(color))
  })
  return mesh
}
