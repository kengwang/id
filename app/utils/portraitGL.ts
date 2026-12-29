import * as T from 'three'
import { blocks, mesh, parts } from './voxel'
import { lit, type FaceMode } from './visor'
import { bakeContacts, portraitMaterial } from './portraitMaterial'
import { circuit } from './circuit'

export interface Cursor { x:number; y:number; vx:number; vy:number }
interface Pose {
  yaw:number; pitch:number; spread:number; dt:number; time:number; mode:FaceMode
  fault:number; idle:number; light:number; pointer?:Cursor; scan?:Cursor; debug:boolean; reduced:boolean; scatter:boolean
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
  const shell = new T.InstancedMesh(geometry,material,pieces.length)
  shell.frustumCulled = false
  shell.instanceMatrix.setUsage(T.DynamicDrawUsage)
  let board: ReturnType<typeof circuit> | undefined
  const states = pieces.map(({p,color,offset},i) => {
    const base = new T.Color(color)
    shell.setColorAt(i,base)
    return {
      pos:new T.Vector3(p[0],-p[1],p[2]), part:new T.Vector3(offset[0],-offset[1],offset[2]), base,
      delta:new T.Vector3(), speed:new T.Vector3(), scatter:new T.Vector3(), twist:0,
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
  const led = new T.Color('#baffef')
  let face:FaceMode|undefined, floating = false
  let selected = -1

  function resize(pixel:boolean) {
    const width = pixel ? 160 : Math.min(1240,Math.round((canvas.parentElement?.clientWidth || 480) * Math.max(1.65,devicePixelRatio)))
    renderer.setSize(width,Math.round(width*.85),false)
  }

  function select(x:number,y:number) {
    ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera)
    shell.computeBoundingSphere()
    selected = ray.intersectObject(shell,false)[0]?.instanceId ?? -1
    return details()
  }

  function details() {
    const piece = pieces[selected]
    if (!piece) return ''
    const color = shell.getColorAt(selected,new T.Color())
    return parts[piece.part] + ' [' + piece.p.join(', ') + '] #' + color.getHexString().toUpperCase()
  }

  function draw(pose:Pose) {
    const { yaw,pitch,spread,scatter,mode,dt,reduced,debug,scan,pointer,time } = pose
    const scale = 32/(32 + spread*4.5)
    body.rotation.set(pitch,-yaw,0)
    body.scale.setScalar(scale)
    inverse.copy(body.quaternion).invert()
    if (scatter && !floating) {
      for (const state of states) {
        const {pos} = state
        state.scatter.randomDirection().addScaledVector(pos,.14).normalize().multiplyScalar(4+8*Math.random()).sub(pos)
        state.twist = Math.random()*2-1
      }
    }
    floating = scatter
    let active = false
    const field = !reduced && !scan && !debug && !scatter && pointer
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
        desired.set(6,3+Math.sin(time*3),-1.8).multiplyScalar(pose.idle)
        state.twist=Math.sin(time*2)*.5
      } else if (scatter) {
        desired.copy(state.scatter).add(pos).sub(local)
        desired.y += Math.sin(time*1.85 + i)*.55
        desired.x += Math.cos(time*1.12 + i)*.48
      } else if (field) {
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
      if (face !== mode && block.p[2]===7) shell.setColorAt(i,lit(block.p,mode) ? led : state.base)
      if (debug) {
        box.expandByPoint(local)
        if (selected===i) normalLines.position.copy(local)
      }
    }
    if (face !== mode) { shell.instanceColor!.needsUpdate=true; face=mode }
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
    material.uniforms.apart!.value = Math.min(1,spread + Number(scatter))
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
    renderer.dispose()
  }
  return { draw, resize, select, details, dispose }
}
