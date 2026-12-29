import RAPIER from '@dimforge/rapier2d-compat'
import { createPortrait } from './voxel'

let engine:Promise<void>|undefined
export function initGravity(){return engine ??=RAPIER.init()}

type Position={x:number;y:number;angle:number}
interface Piece { el:HTMLElement; body:RAPIER.RigidBody; path:Position[]; width:number; height:number }

const sources=[
  '.wordmark','.main-nav a','.theme-button','.name-period','.hero-intro img','.hero-intro > span','.contacts a',
  '.project-tabs button','.project-nav .text-link','.project-story > *','.project-art','.activity-intro h2','.views button',
  '.calendar','.city','.activity-list li','.directory-preview h2','.key-links a','.friend-wall a',
  '.page-heading > *','.filter-tabs button','.search-field','.results-bar','.key-record > *','.key-directory-help > *',
  '.friend-entry','.exchange-links','.portfolio-image','.portfolio-project-body','.repository-item','.contribution-list > a',
  '.footer-signature','.footer-links a','.footer-bottom > span','.stratum h3','.artifacts a'
].join(',')

function capture(add:(node:HTMLElement,box:DOMRect)=>void){
  function intersects(b:DOMRect){
    return b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0&&b.right>0&&b.left<innerWidth
  }
  // Copies live in a modal plane. Never reparent or alter Vue's interactive nodes.
  for(const el of document.querySelectorAll<HTMLElement>(sources)){
    const box=el.getBoundingClientRect()
    if(!intersects(box)||box.height>innerHeight*1.2||box.top>innerHeight-box.height*.22)continue
    const copy=el.cloneNode(true) as HTMLElement
    const originals=[el,...el.querySelectorAll<HTMLElement>('*')]
    ;[copy,...copy.querySelectorAll<HTMLElement>('*')].forEach((clone,i)=>{
      const style=getComputedStyle(originals[i]!)
      for(const key of ['color','font','line-height','letter-spacing','white-space','display','background-color','padding','gap','align-items','justify-content','border-radius']){
        clone.style.setProperty(key,style.getPropertyValue(key))
      }
      clone.style.animation='none'
      clone.removeAttribute('id')
      clone.removeAttribute('autofocus')
      if(clone instanceof HTMLImageElement)clone.loading='eager'
    })
    add(copy,box)
  }
  const name=document.querySelector<HTMLElement>('.hero .name')
  const node=name?.firstChild
  if(name&&node instanceof Text&&intersects(name.getBoundingClientRect())){
    const range=new Range()
    const style=getComputedStyle(name)
    for(let i=0;i<node.length;i++){
      range.setStart(node,i);range.setEnd(node,i+1)
      const box=range.getBoundingClientRect()
      const letter=document.createElement('span')
      letter.style.font=style.font
      letter.style.lineHeight=box.height+'px'
      letter.textContent=node.data[i]!
      add(letter,box)
    }
  }
  const avatar=document.querySelector('.voxel-scene .object')
  const box=avatar?.getBoundingClientRect()
  if(!box||!intersects(box))return
  const face=document.createElement('canvas')
  face.width=800;face.height=680
  const ctx=face.getContext('2d')!
  createPortrait(ctx)(.57,.36,0)
  // Divide the projected helmet into independent clusters; keep transparent tiles out.
  const pixels=ctx.getImageData(0,0,800,680).data
  for(let y=0;y<680;y+=64)for(let x=0;x<800;x+=64){
    let opaque=false
    for(let j=y;j<Math.min(y+64,680);j+=4)for(let i=x;i<Math.min(x+64,800);i+=4)if(pixels[(j*800+i)*4+3])opaque=true
    if(!opaque)continue
    const tile=document.createElement('canvas')
    tile.width=tile.height=64
    tile.getContext('2d')!.drawImage(face,-x,-y)
    const k=box.width/800
    add(tile,new DOMRect(box.x+x*k,box.y+y*k,64*k,64*k))
  }
}

export function startGravity(stage:HTMLElement,finish:()=>void){
  const unit=70
  const world=new RAPIER.World({x:0,y:21})
  const width=innerWidth/unit,height=innerHeight/unit
  const pieces:Piece[]=[]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  for(const [x,y,w,h] of [[-1,height/2,1,height],[width+1,height/2,1,height],[width/2,-1,width,1],[width/2,height+1,width,1]] as const)
    world.createCollider(RAPIER.ColliderDesc.cuboid(w,h).setTranslation(x,y).setRestitution(.28))
  capture((node,box)=>{
    const w=Math.min(box.width/unit,width*.86),h=Math.min(box.height/unit,height*.68)
    const x=Math.max(w/2,Math.min(width-w/2,(box.x+box.width/2)/unit))
    const y=Math.max(h/2,Math.min(height-h/2,(box.y+box.height/2)/unit))
    const el=document.createElement('div')
    el.className='falling'
    el.style.width=box.width+'px'
    el.style.height=box.height+'px'
    node.style.cssText+=';margin:0;position:relative;inset:auto;width:100%;height:100%;transform:none;max-width:none'
    node.inert=true
    el.append(node)
    stage.append(el)
    const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,y).setLinearDamping(.5)
      .setAngularDamping(1.25).setAngvel((Math.random()-.5)*2).setLinvel(Math.random()*3-1.5,0).setCcdEnabled(true))
    world.createCollider(RAPIER.ColliderDesc.cuboid(w*.485,h*.47).setRestitution(.39).setFriction(.55),body)
    pieces.push({el,body,width:w,height:h,path:[{x:(box.x+box.width/2)/unit,y:(box.y+box.height/2)/unit,angle:0}]})
  })
  let grab:{piece:Piece;id:number;dx:number;dy:number;x:number;y:number;vx:number;vy:number;time:number}|undefined
  let raf=0,rewinding=false,disposed=false
  let last=performance.now(), accumulator=0
  function down(e:PointerEvent){
    if(grab||rewinding||e.button!==0)return
    const piece=pieces.find(p=>p.el===e.target)
    if(!piece)return
    const {x,y}=piece.body.translation()
    grab={piece,id:e.pointerId,dx:x-e.clientX/unit,dy:y-e.clientY/unit,x,y,vx:0,vy:0,time:e.timeStamp}
    stage.setPointerCapture(e.pointerId)
    piece.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased,true)
    piece.el.classList.add('grab')
  }
  function drag(e:PointerEvent){
    if(!grab||grab.id!==e.pointerId)return
    const {piece}=grab
    const x=Math.max(piece.width/2,Math.min(width-piece.width/2,e.clientX/unit+grab.dx))
    const y=Math.max(piece.height/2,Math.min(height-piece.height/2,e.clientY/unit+grab.dy))
    const dt=Math.max(16,e.timeStamp-grab.time)
    grab.vx=(x-grab.x)*1000/dt;grab.vy=(y-grab.y)*1000/dt
    grab.x=x;grab.y=y;grab.time=e.timeStamp
    piece.body.setNextKinematicTranslation({x,y})
  }
  function up(e:PointerEvent){
    if(!grab||grab.id!==e.pointerId)return
    const {piece,vx,vy}=grab
    const k=e.timeStamp-grab.time<100?Math.min(1,18/Math.max(1,Math.hypot(vx,vy))):0
    piece.el.classList.remove('grab')
    piece.body.setBodyType(RAPIER.RigidBodyType.Dynamic,true)
    piece.body.setLinvel({x:vx*k,y:vy*k},true)
    grab=undefined
  }
  function draw(p:Piece,v:Position){
    p.el.style.transform='translate3d('+v.x*unit+'px,'+v.y*unit+'px,0) translate(-50%,-50%) rotate('+v.angle+'rad)'
  }
  function tick(now:number){
    accumulator+=Math.min(.05,(now-last)/1000)
    last=now
    while(accumulator>=1/60){ world.step();accumulator-=1/60 }
    for(const p of pieces){
      if(p.body.isSleeping())continue
      const v={...p.body.translation(),angle:p.body.rotation()}
      draw(p,v)
      if(p.path.length>720)p.path=p.path.filter((_,i)=>i%2===0)
      p.path.push(v)
    }
    raf=requestAnimationFrame(tick)
  }
  function restore(){
    if(rewinding)return
    rewinding=true
    cancelAnimationFrame(raf)
    const start=performance.now()
    function reverse(now:number){
      // A callback in the current frame can precede performance.now().
      const t=Math.min(1,Math.max(0,1-(now-start)/900))
      for(const p of pieces){
        const n=t*(p.path.length-1)
        const a=p.path[Math.floor(n)]!,b=p.path[Math.ceil(n)]!,f=n%1
        draw(p,{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,angle:a.angle+(b.angle-a.angle)*f})
      }
      if(t>0)raf=requestAnimationFrame(reverse)
      else finish()
    }
    if(reduced)finish()
    else raf=requestAnimationFrame(reverse)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    cancelAnimationFrame(raf)
    stage.removeEventListener('pointerdown',down)
    stage.removeEventListener('pointermove',drag)
    stage.removeEventListener('pointerup',up)
    stage.removeEventListener('pointercancel',up)
    world.free()
    stage.replaceChildren()
  }
  stage.addEventListener('pointerdown',down)
  stage.addEventListener('pointermove',drag)
  stage.addEventListener('pointerup',up)
  stage.addEventListener('pointercancel',up)
  if(reduced)for(let i=0;i<150;i++)world.step()
  for(const p of pieces)draw(p,reduced?{...p.body.translation(),angle:p.body.rotation()}:p.path[0]!)
  raf=requestAnimationFrame(tick)
  return {restore,dispose}
}
