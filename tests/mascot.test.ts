import {expect,test} from 'bun:test'
import { Scene, Group, InstancedMesh, Matrix4, Vector3 } from 'three'
import {visit,bounce,idleGesture,hitZone,type Gesture} from '../shared/mascot'
import {drawFace,eyelids,screenWidth,screenHeight} from '../app/utils/facePixels'
import {robotHands} from '../app/utils/robotHands'
import type {FaceMode} from '../app/utils/visor'

test('the display has separate eyes, distinct emotions and a bounded blink cycle',()=>{
  const pixels=new Uint8Array(screenWidth*screenHeight*4)
  const modes:FaceMode[]=['winkL','winkR','happy','squint','angry','hurt','shy','think','near','yawn','asleep','dizzy','prompt','busy','offline','lost']
  const frames=modes.map(m=>{
    drawFace(pixels,m)
    expect(pixels.some(n=>n>0)).toBe(true)
    return pixels.join(',')
  })
  expect(new Set(frames).size).toBe(modes.length)
  drawFace(pixels,'off')
  expect(pixels.some(Boolean)).toBe(false)
  expect([0,30,80,140,190].map(eyelids)).toEqual([0,30/62,1,.5,0])
})
test('head, eyes and the rest of the shell have distinct interactions',()=>{
  expect(hitZone(1,1,-4)).toBe('hair')
  expect(hitZone(2,-3,1)).toBe('left')
  expect(hitZone(2,3,1)).toBe('right')
  expect(hitZone(2,0,1)).toBe('shell')
  expect(hitZone(5,4,1)).toBe('shell')
})
test('all hand poses draw finite instances within their shared capacity and retract',()=>{
  const scene=new Scene()
  const head=new Group()
  scene.add(head)
  const hands=robotHands(scene,head)
  const rig=head.children.find(c=>c instanceof InstancedMesh) as InstancedMesh
  const poses:Gesture[]=['wave','heart','type','cube','reach','push','coffee','hang','repair','shield','groom','tinker','turn']
  for(const pose of poses){
    hands.hide()
    hands.draw(pose,.04,12,0,0)
    expect(rig.count).toBeGreaterThan(12)
    expect(rig.count).toBeLessThanOrEqual(rig.instanceMatrix.count)
    expect(rig.instanceMatrix.array.every(Number.isFinite)).toBe(true)
  }
  for(let i=0;i<30;i++)hands.draw('rest',.02,12,0,0)
  expect(rig.visible).toBe(false)
  hands.dispose()
  expect(head.children.length).toBe(0)
  scene.remove(head)
  expect(scene.children.length).toBe(0)
})
test('hands and props inherit the head pose without changing their local offsets',()=>{
  const scene=new Scene(),head=new Group()
  scene.add(head)
  const hands=robotHands(scene,head)
  const rig=head.children[0] as InstancedMesh
  for(const gesture of ['turn','hang','heart','type'] as const){
    hands.hide()
    hands.draw(gesture,1,2,0,0)
    head.position.set(3,2,0)
    head.rotation.set(.35,-1.2,.18,'ZXY')
    head.scale.setScalar(.87)
    scene.updateMatrixWorld()
    for(let i=0;i<rig.count;i++){
      const local=new Matrix4()
      rig.getMatrixAt(i,local)
      const actual=new Vector3().setFromMatrixPosition(local).applyMatrix4(rig.matrixWorld)
      const expected=new Vector3().setFromMatrixPosition(local).applyMatrix4(head.matrixWorld)
      expect(actual.distanceTo(expected)).toBeLessThan(1e-6)
    }
    const wrist=new Matrix4()
    rig.getMatrixAt(0,wrist)
    expect(new Vector3().setFromMatrixScale(wrist).x).toBeCloseTo(1.15*1.25*(gesture==='type' ? .78 : 1))
  }
  hands.dispose()
})
test('local memory only carries the counters and last day, even if damaged',()=>{
  expect(visit('{',78)).toEqual({memory:{visits:1,pets:0,lastDay:78},reunion:false})
  expect(visit('{"visits":4,"pets":8,"other":12,"lastDay":71}',78)).toEqual({memory:{visits:5,pets:8,lastDay:78},reunion:true})
  expect(visit('{"visits":-1,"lastDay":76}',78).reunion).toBe(false)
})
test('idle actions have quiet gaps and wall impacts lose speed',()=>{
  expect(idleGesture(18500,false,.5)).toBe('groom')
  expect(idleGesture(22400,false,.5)).toBe('rest')
  expect(idleGesture(52500,true,.5)).toBe('coffee')
  expect(idleGesture(52500,false,.5)).toBe('type')
  expect(idleGesture(200000,true,0)).toBe('rest')
  const hit=bounce(100,900,0,110,.02)
  expect(hit.value).toBe(110)
  expect(hit.velocity).toBeLessThan(0)
  expect(Math.abs(hit.velocity)).toBeLessThan(900)
})
