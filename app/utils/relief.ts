export type Column = {x:number;y:number;light:number;colors:string[]}

// A stack of unit voxels has the same silhouette as a single prism.
// Draw the three camera-facing surfaces once per nontransparent pixel.
export function columns(pixels:Uint8ClampedArray,w:number,h:number){
  const result:Column[]=[]
  for(let i=0;i<w*h;i++){
    if(pixels[i*4+3]!<32)continue
    const r=pixels[i*4]!,g=pixels[i*4+1]!,b=pixels[i*4+2]!
    const light=(.2126*r+.7152*g+.0722*b)/255
    const colors=[1,.68,.84].map(k=>'rgb('+[r,g,b].map(v=>Math.round(v*k)).join(',')+')')
    result.push({x:i%w-w/2+.5,y:Math.floor(i/w)-h/2+.5,light,colors})
  }
  return result
}
export function renderRelief(ctx:CanvasRenderingContext2D,data:Column[],resolution:number,depth:number,yaw:number,pitch:number,zoom:number) {
  const c=Math.cos(yaw), s=Math.sin(yaw), t=Math.cos(pitch), u=Math.sin(pitch)
  const {width,height}=ctx.canvas
  const scale=.78*Math.min(width,height)/resolution*zoom
  ctx.clearRect(0,0,width,height)
  ctx.save()
  ctx.translate(width/2,height/2)
  ctx.scale(scale,scale)
  const signX=Math.sign(s), signY=-Math.sign(u)
  const visible=data.map(p=>({p,dist:p.x*s*t-p.y*u}))
  visible.sort((a,b)=>a.dist-b.dist)
  for(const {p} of visible){
    const z0=-depth*.25-.5,z1=z0+1+Math.round(p.light*depth)
    const v=(a:number,b:number,z:number)=>{
      const x=p.x+a*.493, y=p.y+b*.493
      ctx.lineTo(x*c-z*s,y*t+(x*s+z*c)*u)
    }
    ctx.fillStyle=p.colors[1]!
    ctx.beginPath()
    v(signX,-1,z0);v(signX,1,z0);v(signX,1,z1);v(signX,-1,z1)
    ctx.fill()
    ctx.fillStyle=p.colors[2]!
    ctx.beginPath()
    v(-1,signY,z0);v(1,signY,z0);v(1,signY,z1);v(-1,signY,z1)
    ctx.fill()
    const z=c>0?z1:z0
    ctx.fillStyle=p.colors[0]!
    ctx.beginPath()
    v(-1,-1,z);v(1,-1,z);v(1,1,z);v(-1,1,z)
    ctx.fill()
  }
  ctx.restore()
}
