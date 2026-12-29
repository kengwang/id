// Sample the same paths as the wordmark, then resolve collisions in screen space.
export function useMarkDrag(){
  const flying=ref(false)
  let start: {x:number; y:number; id:number; link:HTMLElement}|undefined
  let cancel:(()=>void)|undefined
  let suppress=false
  function down(e:PointerEvent){
    suppress=false
    if (!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const link=e.currentTarget as HTMLElement
    start={x:e.clientX,y:e.clientY,id:e.pointerId,link}
    link.setPointerCapture(e.pointerId)
  }
  function move(e:PointerEvent){
    if(!start||start.id!==e.pointerId||flying.value)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(Math.hypot(dx,dy)<7)return
    const svg=start.link.querySelector('svg')
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d')
    if(!svg||!ctx)return
    const rect=svg.getBoundingClientRect()
    const size=rect.width/15
    const pieces=Array.from(svg.querySelectorAll('path')).flatMap(path=>{
      const color=getComputedStyle(path).fill
      const shape=new Path2D(path.getAttribute('d')!)
      const pixels=[]
      for(let y=2;y<30;y+=4)for(let x=2;x<60;x+=4){
        if(!ctx.isPointInPath(shape,x,y))continue
        const ox=rect.left+x*size/4,oy=rect.top+y*size/4
        pixels.push({x:ox,y:oy,ox,oy,color,vx:Math.min(520,Math.max(-520,dx*12))+Math.random()*400-200,vy:Math.min(320,Math.max(-320,dy*8))-Math.random()*260})
      }
      return pixels
    })
    suppress=flying.value=true
    canvas.width=innerWidth; canvas.height=innerHeight
    canvas.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:99'
    document.body.append(canvas)
    const began=performance.now()
    let prev=began, raf=0
    cancel=()=>{cancelAnimationFrame(raf);canvas.remove();flying.value=false;cancel=undefined}
    function tick(now:number){
      const dt=Math.min(.032,(now-prev)/1000)
      prev=now
      const age=now-began
      if(age>2000){cancel?.();return}
      ctx!.clearRect(0,0,canvas.width,canvas.height)
      for(const p of pieces){
        if(age<1250){
          p.vy+=1560*dt
          p.x+=p.vx*dt;p.y+=p.vy*dt
          if(p.x<0||p.x>=canvas.width){ p.x=Math.max(0,Math.min(p.x,canvas.width-1));p.vx*=-.74 }
          if(p.y<0||p.y>=canvas.height){ p.y=Math.max(0,Math.min(p.y,canvas.height-1));p.vy*=-.65 }
        }else{
          const k=1-Math.exp(-dt*10)
          p.x+=(p.ox-p.x)*k;p.y+=(p.oy-p.y)*k
        }
      }
      if(age<1250) for(const [i,a] of pieces.entries())for(let j=0;j<i;j++){
        const b=pieces[j]!, x=a.x-b.x,y=a.y-b.y
        const d=x*x+y*y
        if(!d||d>size*size)continue
        const force=.9*((a.vx-b.vx)*x+(a.vy-b.vy)*y)/d
        if(force<0){a.vx-=x*force;a.vy-=y*force;b.vx+=x*force;b.vy+=y*force}
      }
      for(const p of pieces){ ctx!.fillStyle=p.color; ctx!.fillRect(p.x-size/2,p.y-size/2,size,size) }
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
  }
  function up(){ start=undefined }
  function click(e:MouseEvent){
    if(suppress&&e.detail){ e.preventDefault();e.stopImmediatePropagation();suppress=false }
  }
  onBeforeUnmount(()=>cancel?.())
  return {flying, down,move,up,click}
}
