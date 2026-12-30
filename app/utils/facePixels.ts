import {lit, type FaceMode} from './visor'

export const screenWidth=44, screenHeight=20
const mint=[160,255,231], white=[233,255,248], pink=[255,110,132], ember=[255,158,81]

// Each glass block holds 4×4 LEDs. Keep the 11×5 font for badges and small screens.
export function drawFace(data:Uint8Array,mode:FaceMode,lookX=0,lookY=0,blink=0,time=0){
  data.fill(0)
  function rect(x:number,y:number,w:number,h:number,rgb=mint){
    for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++){
      if(col<0||col>=screenWidth||row<0||row>=screenHeight)continue
      const i=(row*screenWidth+col)*4
      data[i]=rgb[0]!;data[i+1]=rgb[1]!;data[i+2]=rgb[2]!;data[i+3]=255
    }
  }
  if(['off','offline','prompt','blink','check','dizzy','lost','up','down','wonder'].includes(mode)){
    for(let i=0;i<11;i++)for(let j=0;j<5;j++){
      if(lit([i-5,j-1,7],mode))rect(i*4,j*4,4,4,mode==='offline'?ember:mint)
    }
    return
  }
  if(mode==='busy'){
    for(let i=0;i<3;i++)rect(12+i*8,Math.round(8+2*Math.sin(time*7-i)),4,4)
    return
  }
  const glance=mode==='left' ? -.8 : mode==='right' ? .8 : 0
  const dx=Math.round(Math.min(1,Math.max(-1,lookX+glance))*2)
  const dy=Math.round(Math.min(1,Math.max(-1,lookY))*2)
  for(const side of [-1,1]){
    const x=22+side*12
    const wink=(side===-1?mode==='winkL':mode==='winkR')
    if(mode==='peek' && side===1)continue
    if(mode==='shy'){
      for(let i=-3;i<=3;i++)rect(x+side*Math.abs(i),8+i,3,1)
    }else if(mode==='happy'||wink){
      for(let i=-4;i<=4;i++)rect(x+i,6+Math.abs(i),1,3)
    }else if(['squint','asleep','flat','yawn','tired'].includes(mode)){
      rect(x-4,9,9,2)
      if(mode!=='flat'){rect(x-5,7,2,2);rect(x+4,7,2,2)}
    }else if(mode==='hurt'){
      rect(x-5,5,11,2)
      rect(x-1,7,3,10,[101,198,255])
    }else{
      const radius=mode==='near'||mode==='surprise'&&side===1?6:mode==='night'?2:4
      const y=8+dy
      const lid=Math.round(radius*Math.max(0,1-blink))
      rect(x-2+dx,y-lid,5,2*lid+2)
      rect(x-3+dx,y-Math.max(0,lid-1),7,Math.max(0,2*lid))
      if(lid>2){
        rect(x-1+dx,y-lid+2,3,lid*2-3,[17,59,64])
        rect(x-2+dx,y-lid+1,2,2,white)
      }
      if(mode==='angry'){
        for(let i=-4;i<=4;i++)rect(x+i,2-Math.round(side*i*.55),1,2,ember)
      }else if(mode==='think'&&side===1)rect(x-4,1,8,2)
    }
    if(mode==='shy'||mode==='squint'||mode==='happy'){
      for(let i=0;i<3;i++){rect(x-3+3*i,14,1,2,pink);rect(x-4+3*i,16,1,1,pink)}
    }
  }
  if(mode==='asleep'||mode==='peek')return
  if(['yawn','tired','near','surprise'].includes(mode)){
    const r=mode==='yawn'?4:2
    rect(20,14-r,5,2*r+1);rect(19,15-r,7,2*r-1)
    rect(21,15-r,3,2*r-1,[15,46,55])
  }else if(mode==='hurt'||mode==='angry'){
    rect(19,14,6,2);rect(17,16,2,2);rect(25,16,2,2)
  }else if(mode==='shy'){
    rect(21,16,3,2)
  }else if(['flat','night','think'].includes(mode)){
    rect(19,15,6,2)
  }else{
    rect(18,14,2,2);rect(20,16,4,2);rect(24,14,2,2)
    if(mode==='squint')rect(21,14,2,2)
  }
}

export function eyelids(elapsed:number){
  // A short closing sweep, followed by a softer opening.
  return elapsed<0 || elapsed>190 ? 0 : Math.min(1,elapsed/62,(190-elapsed)/100)
}
