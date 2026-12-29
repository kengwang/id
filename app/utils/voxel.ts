import { lit, type FaceMode } from './visor'

// Shared layout and fallback orthographic renderer. Coordinates increase right, down and toward the viewer.
export type Point = [number, number, number]
export type Block = { p: Point; color: string; part: number }
type Face = { axis: number; side: number; shade: string; corners: Point[] }
type Piece = Block & { faces: Face[]; offset: Point; depth: number; screen: Point }

const cherry = ['#fb371d','#ea2818','#fa301c','#f34421','#db2013']
const ruby = ['#c31913','#af1612','#db2114','#be1613']
const coal = ['#24272c','#303337','#24262b','#292b30']
const stone = ['#55595d','#474b51','#606266']
const glass = ['#153339','#1b393d','#1d3739','#163034']
const copper = ['#f5b47d','#f8bb8d','#f3ae7f','#ed9e6c']
export const parts = ['内核', '顶盖', '护目镜', '底座', '右侧模块', '左侧模块', '背板']
export const directions: Point[] = [[0,0,0], [0,-4,0], [0,0,4], [0,3,0], [4,0,0], [-4,0,0], [0,0,-3]]

export function blocks() {
  const map = new Map<string, Block>()
  const put = (x: number, y: number, z: number, palette: string[] | string, part: number) => {
    const index = Math.abs(Math.floor(Math.sin(x*93.47 + y*77.27 + z*33.51) * 34173))
    const color = typeof palette === 'string' ? palette : palette[index % palette.length]!
    map.set([x,y,z].join(), { p:[x,y,z], color, part })
  }
  // Hair, skin, inner chassis and the jacket collar.
  for (let x=-6;x<=6;x++) for (let z=-5;z<=5;z++) {
    for (let y=-6;y<=6;y++) {
      const back = z < -2
      if (y < -2) put(x,y,z, y < -4 ? cherry : ruby, 1)
      else if (y > 4) put(x,y,z, y === 5 ? '#321f22' : ruby, 3)
      else if (back) put(x,y,z,y < 1 ? ruby : coal,6)
      else put(x,y,z, y > 2 ? copper : coal,0)
    }
  }
  // Swept fringe with a brighter raised section.
  for (let x=-6;x<=6;x++) {
    const end = [-1,-1,-2,-3,-2,-2,-3,-2,-3,-4,-3,-2,-1][x+6]!
    for (let y=-6;y<=end;y++) put(x,y,6, y < -3 ? cherry : ruby,1)
    if (x >= -5 && x <= 1) for (let z=2;z<=6;z++) put(x,-7,z,cherry,1)
    if (x >= 3 && x <= 5) for (let z=-3;z<=1;z++) put(x,-7,z,ruby,1)
  }
  // Text is part of the voxel face. The screen and rim lift off as one part.
  for (let x=-6;x<=6;x++) for (let y=-2;y<=4;y++) {
    const rim = Math.abs(x) === 6 || y === -2 || y === 4
    const tint = x + y === -4 || x + y === -5 ? '#345358' : glass
    put(x,y,6, rim ? coal : '#09171b',2)
    put(x,y,7, rim ? y === -2 ? stone : coal : tint,2)
  }
  for (const sign of [-1,1]) {
    const part = sign > 0 ? 4 : 5
    for (let z=-4;z<=6;z++) for (let y=-2;y<=3;y++) {
      if (z > 2 && y > -1 && y < 2) put(7*sign,y,z,'#83b6a8',part)
      else put(7*sign,y,z, z < -2 || y >= 3 ? coal : stone,part)
    }
    for (let z=-3;z<=2;z++) for (let y=-3;y<=3;y++) {
      if ((z===-3 || z===2) && Math.abs(y)===3) continue
      put(8*sign,y,z,coal,part)
      if (z>=-2 && z<=1 && Math.abs(y)<=2) put(9*sign,y,z,y===2 ? ruby : cherry,part)
    }
    for(let y=4;y<=6;y++) for(let z=-5;z<=-1;z++) put(7*sign,y,z, y===4 ? stone : coal,3)
    for(let z=3;z<=5;z++) put(7*sign,6,z,cherry,3)
  }
  return map
}

function shade(color:string, strength:number) {
  const rgb = parseInt(color.slice(1),16)
  return '#' + [16,8,0].map(shift => Math.min(255,Math.round(((rgb >> shift) & 255)*strength)).toString(16).padStart(2,'0')).join('')
}

export function mesh(map = blocks()): Piece[] {
  const pieces: Piece[] = []
  for (const block of map.values()) {
    const {p, part, color} = block
    const faces: Face[] = []
    for (const axis of [0,1,2]) for (const side of [1,-1]) {
      const q: Point = [...p]
      q[axis] = q[axis]! + side
      const adjacent = map.get(q.join())
      if (adjacent?.part === part) continue
      const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]):Point => {
        const v: Point = [0,0,0]
        v[axis] = side / 2
        v[(axis+1)%3] = a! / 2
        v[(axis+2)%3] = b! / 2
        return v
      })
      const strength = axis===0 ? .77 : axis===1 ? side<0 ? 1.16 : .48 : 1
      faces.push({axis,side,corners,shade:shade(color, strength)})
    }
    if (faces.length) pieces.push({...block,faces,offset:directions[part]!,depth:0,screen:[0,0,0]})
  }
  return pieces
}

export function createPortrait(ctx: CanvasRenderingContext2D) {
  const pieces = mesh()
  const width = ctx.canvas.width
  const half = ctx.canvas.width / 2
  const originY = ctx.canvas.height * .49
  ctx.lineJoin = 'round'
  return (yaw:number, pitch:number, spread:number, mode:FaceMode = 'prompt') => {
    const unit = width / (32 + spread * 4.5)
    const c = Math.cos(yaw), s = Math.sin(yaw), t = Math.cos(pitch), u = Math.sin(pitch)
    const toward = [s*t,-u,c*t]
    const project = (x:number, y:number, z:number):Point =>
      [(c*x-s*z)*unit,(u*(s*x+c*z)+t*y)*unit, s*t*x-u*y+c*t*z]
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
    const faces = new Map<number,Point[]>()
    for (const piece of pieces) {
      const [x,y,z] = piece.p, [i,j,k] = piece.offset
      piece.screen = project(x+i*spread,y+j*spread,z+k*spread)
      piece.depth = piece.screen[2]
    }
    pieces.sort((a,b) => a.depth-b.depth)
    for (const piece of pieces) {
      const [px,py] = piece.screen
      for (const face of piece.faces) {
        if (toward[face.axis]! * face.side < .001) continue
        const key = face.axis*3+face.side
        let points = faces.get(key)
        if (!points) {
          points = face.corners.map(v => project(...v))
          faces.set(key,points)
        }
        ctx.beginPath()
        for (const [dx,dy] of points) ctx.lineTo(half+px+dx,originY+py+dy)
        ctx.closePath()
        ctx.fillStyle = ctx.strokeStyle = lit(piece.p, mode) ? '#baffef' : face.shade
        ctx.lineWidth = 1.05
        ctx.fill()
        ctx.stroke()
      }
    }
  }
}
