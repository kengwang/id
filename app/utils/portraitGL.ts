import * as T from 'three'
import { blocks, mesh, parts } from './voxel'
import type { FaceMode } from './visor'
import type { Gesture } from '../../shared/mascot'
import {hitZone} from '../../shared/mascot'
import {drawFace,screenHeight,screenWidth} from './facePixels'
import {robotHands} from './robotHands'
import { bakeContacts, portraitMaterial } from './portraitMaterial'
import { circuit } from './circuit'

export interface Cursor { x:number; y:number; vx:number; vy:number }
interface Pose {
  action:Gesture; blink:number; lift:{x:number;y:number;angle:number}
  yaw:number; pitch:number; spread:number; dt:number; time:number; mode:FaceMode
  fault:number; idle:number; light:number; pointer?:Cursor; scan?:Cursor; debug:boolean; reduced:boolean
}

export function createGL(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2',{ alpha:true, antialias:true, powerPreference:'low-power' })
  if (!context) return
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true})
  const camera = new T.OrthographicCamera(-16,16,13.6,-13.6,.1,100)
  camera.position.z = 50
  const scene = new T.Scene()
  const body = new T.Group()
  scene.add(body)

  const geometry = new T.BoxGeometry()
  const layout = blocks()
  const pieces = mesh(layout)
  bakeContacts(geometry,pieces,layout)
  const material = portraitMaterial(false)
  const screen=new Uint8Array(screenWidth*screenHeight*4)
  const previous=new Uint8Array(screen.length)
  let modeBefore:FaceMode|undefined, changedAt=0
  const visor=new T.DataTexture(screen,screenWidth,screenHeight)
  visor.colorSpace=T.SRGBColorSpace
  material.uniforms.visor!.value=visor
  const cells=new Float32Array(pieces.length*2).fill(-2)
  pieces.forEach(({p:[x,y,z]},index)=>{
    if(z===7&&Math.abs(x)<=5&&y>=-1&&y<=3)cells.set([x+5,y+1],index*2)
  })
  geometry.setAttribute('displayCell',new T.InstancedBufferAttribute(cells,2))
  const hands=robotHands(scene,body)
  const shell = new T.InstancedMesh(geometry,material,pieces.length)
  shell.frustumCulled = false
  shell.instanceMatrix.setUsage(T.DynamicDrawUsage)
  let board: ReturnType<typeof circuit> | undefined
  const states = pieces.map(({p,color,offset},i) => {
    const base = new T.Color(color)
    shell.setColorAt(i,base)
    return {
      pos:new T.Vector3(p[0],-p[1],p[2]), part:new T.Vector3(offset[0],-offset[1],offset[2]), base,
      delta:new T.Vector3(), speed:new T.Vector3(), twist:0,
      stiffness: 10 + Math.random()*5,
    }
  })
  body.add(shell)
  const inspector = new T.Group()
  const bounds = new T.Box3Helper(new T.Box3(),0xea533b)
  const axes = new T.AxesHelper(3.3)
  const normalLines = new T.Group()
  function clearNormals() {
    for (const arrow of normalLines.children as T.ArrowHelper[]) arrow.dispose()
    normalLines.clear()
  }
  axes.position.set(-9,-7,8)
  inspector.add(bounds,axes,normalLines)
  body.add(inspector)
  const ray = new T.Raycaster()
  const tmp = new T.Object3D()
  const view = new T.Vector3(), local = new T.Vector3(), desired = new T.Vector3()
  const inverse = new T.Quaternion()
  let selected = -1

  function resize(pixel:boolean) {
    const width = pixel ? 160 : Math.min(1240,Math.round((canvas.parentElement?.clientWidth || 480) * Math.max(1.65,devicePixelRatio)))
    renderer.setSize(width,Math.round(width*.85),false)
  }

  function hit(x:number,y:number) {
    ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera)
    shell.computeBoundingSphere()
    return ray.intersectObject(shell,false)[0]?.instanceId ?? -1
  }
  function zone(x:number,y:number){
    const piece=pieces[hit(x,y)]
    return piece?hitZone(piece.part,piece.p[0],piece.p[1]):'shell'
  }
  function select(x:number,y:number) {
    selected = hit(x,y)
    return details()
  }

  function details() {
    const piece = pieces[selected]
    if (!piece) return ''
    const color = shell.getColorAt(selected,new T.Color())
    return parts[piece.part] + ' [' + piece.p.join(', ') + '] #' + color.getHexString().toUpperCase()
  }

  function draw(pose:Pose) {
    const { yaw,pitch,spread,mode,dt,reduced,debug,scan,pointer,time,action,lift } = pose
    const scale = 32/(32 + spread*4.5 + Math.abs(lift.x)*1.4)
    const lookX=pointer ? (pointer.x-.4)*3.7:0
    const lookY=pointer ? (pointer.y-.55)*3.5:0
    if(modeBefore!==mode){
      previous.set(screen)
      changedAt=modeBefore&&!reduced?time:time-1
      modeBefore=mode
    }
    drawFace(screen,mode,lookX,lookY,pose.blink,time)
    // Scan the new expression across the visor over a few frames.
    const scanningDisplay=!reduced && time-changedAt<.115
    if(scanningDisplay){
      const row=Math.floor((time-changedAt)/.115*screenHeight)
      const from=Math.max(0,row)*screenWidth*4
      screen.set(previous.subarray(from),from)
    }
    visor.needsUpdate=true
    body.rotation.set(pitch,-yaw,lift.angle,'ZXY')
    body.position.set(lift.x,lift.y,0)
    body.scale.setScalar(scale)
    inverse.copy(body.quaternion).invert()
    let active = scanningDisplay
    const field = !reduced && !scan && !debug && action==='rest' && pointer
    const box = bounds.box.makeEmpty()
    for (let i=0; i<states.length; i++) {
      const state = states[i]!
      const {pos,part,delta,speed,stiffness} = state
      const block = pieces[i]!
      local.copy(pos).addScaledVector(part,spread)
      desired.setScalar(0)
      if (pose.fault && pos.z<7 && (i%29===0 || (pos.y<-4 && i%7===0))) {
        const floor = 10.1 + (i%3)*.55
        // Keep the scattered blocks on a level plane in screen space.
        const dx=Math.sign(pos.x)*(i%4)*.55
        const depth=Math.sin(yaw)*(pos.x+dx)+Math.cos(yaw)*(pos.z+.5)
        desired.set(dx,(depth*Math.sin(pitch)-floor)/Math.cos(pitch)-pos.y,.5)
        desired.multiplyScalar(pose.fault)
      } else if (pose.idle && pos.x===9 && pos.y===0 && pos.z===1) {
        desired.set(10.15,2.9+Math.sin(time*3),4.5).sub(pos).multiplyScalar(pose.idle)
        state.twist=Math.sin(time*2)*.5
      } else if ((action==='heart'||action==='groom') && block.part===1 && pos.y>=5){
        desired.y=.32*Math.sin(time*9+pos.x*.65+pos.z*.3)
      } else if (field && block.part!==2) {
        view.copy(local).applyQuaternion(body.quaternion).multiplyScalar(scale)
        const dx = view.x - (field.x-.5)*32, dy = view.y - (.5-field.y)*27.2
        const distance = Math.hypot(dx,dy)
        if (distance < 3.3 && view.z > 1) {
          const force = (1-distance/3.3)**2
          desired.set(dx*.77 + field.vx,dy*.77-field.vy,.85).multiplyScalar(force).applyQuaternion(inverse)
        }
      }
      // Exact critically damped spring solution, stable even after slow frames.
      if (reduced || debug) { delta.copy(desired); speed.setScalar(0) }
      else if (desired.lengthSq() || delta.lengthSq() || speed.lengthSq()) {
        const decay = Math.exp(-stiffness*dt)
        delta.sub(desired)
        speed.addScaledVector(delta,stiffness)
        delta.addScaledVector(speed,dt).multiplyScalar(decay)
        speed.multiplyScalar(decay).addScaledVector(delta,-stiffness)
        delta.add(desired)
        if (speed.lengthSq() + delta.distanceToSquared(desired) > .0001) active = true
        else { delta.copy(desired); speed.setScalar(0) }
      }
      const distance = delta.length()
      const angle = state.twist * Math.min(distance*.32, 2.2)
      tmp.rotation.set(angle,angle*.6,angle*.2)
      tmp.scale.setScalar(1 - .44*Math.min(distance/4,1))
      tmp.position.copy(local).add(delta)
      tmp.updateMatrix()
      shell.setMatrixAt(i,tmp.matrix)
      if (debug) {
        box.expandByPoint(local)
        if (selected===i) normalLines.position.copy(local)
      }
    }
    if(reduced||debug||scan||spread>.05)hands.hide()
    else {
      // A screen-space pointer is the sole input that needs converting.
      view.set(((pointer?.x??.5)-.5)*32-lift.x,(.5-(pointer?.y??.5))*27.2-lift.y,0)
        .divideScalar(scale).applyQuaternion(inverse)
      if(hands.draw(action,dt,time,view.x,view.y))active=true
    }
    shell.instanceMatrix.needsUpdate=true
    inspector.visible = debug
    if (debug) {
      box.expandByScalar(.52)
      normalLines.visible = selected>=0
      if (selected>=0 && normalLines.userData.id!==selected) {
        normalLines.userData.id=selected
        clearNormals()
        for (const {axis,side} of pieces[selected]!.faces) {
          const n = new T.Vector3().setComponent(axis,axis===1 ? -side : side)
          const arrow = new T.ArrowHelper(n,n.clone().multiplyScalar(.5),1.85,0xffbf40,.48,.28)
          for (const shape of [arrow.line,arrow.cone]) {
            shape.renderOrder=3
            const material = shape.material as T.Material
            material.depthTest=false
          }
          normalLines.add(arrow)
        }
      }
    }
    material.uniforms.apart!.value = spread
    material.uniforms.lightLevel!.value=pose.light
    material.uniforms.debug!.value = debug
    material.uniforms.selected!.value = selected
    if (scan && !board) { board = circuit(); body.add(board) }
    if (board) board.visible = !!scan
    for (const mat of board && scan ? [material,board.material] : [material]) {
      mat.uniforms.time!.value = reduced ? 0 : time
      mat.uniforms.lens!.value.set((scan?.x ?? .5)*canvas.width,(1-(scan?.y ?? .5))*canvas.height,scan ? canvas.width*.205 : 0)
    }
    renderer.render(scene,camera)
    return { active, calls:renderer.info.render.calls, count:shell.count }
  }
  function dispose() {
    for (const model of [shell,board]) {
      if (!model) continue
      model.geometry.dispose()
      model.material.dispose()
      model.dispose()
    }
    bounds.dispose()
    axes.dispose()
    clearNormals()
    visor.dispose()
    hands.dispose()
    renderer.dispose()
  }
  return { draw, resize, select, zone, details, dispose }
}
