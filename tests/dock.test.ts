import { expect,test } from 'bun:test'
import { dockHeight, flightPose, flightProgress } from '../shared/dock'

test('the floating portrait stays inside its vertical bounds and avoids controls on its side',()=>{
  const control={top:710,bottom:765,left:300,right:370}
  expect(dockHeight(720,600,730,310,56,[control])).toBe(644)
  expect(dockHeight(720,600,730,10,56,[control])).toBe(720)
  expect(dockHeight(575,600,730,10,56,[])).toBe(600)
  expect(dockHeight(820,600,730,10,56,[])).toBe(730)
})
test('the portrait finds the closest gap between neighboring links',()=>{
  const links=[{top:100,bottom:155,left:10,right:90},{top:250,bottom:295,left:10,right:90}]
  expect(dockHeight(250,100,500,10,56,links)).toBe(305)
  expect(dockHeight(230,100,500,10,56,links)).toBe(184)
})

test('flight starts at the header and finishes when the last visible voxels leave',()=>{
  expect(flightProgress(244,500,84)).toBe(0)
  expect(flightProgress(84,500,84)).toBe(0)
  expect(flightProgress(-131,500,84)).toBe(.5)
  expect(flightProgress(-346,500,84)).toBe(1)
  expect(flightProgress(-900,500,84)).toBe(1)
})

test('flight joins both canvas centres and shrinks monotonically on either side',()=>{
  const hero={left:720,top:84,width:600,height:510}
  for(const x of [22,1340]){
    const pose=(t:number)=>flightPose(t,hero,84,{x,y:788,size:78})
    expect(pose(0)).toMatchObject({x:1020,y:339,width:600,blend:0,decor:1})
    expect(pose(1).x).toBe(x+39)
    expect(pose(1).y).toBeCloseTo(817.25)
    expect(pose(1).width).toBeCloseTo(109.2)
    expect(pose(1).blend).toBe(1)
    expect(pose(.9).blend).toBeGreaterThan(0)
    const widths=Array.from({length:101},(_,i)=>pose(i/100).width)
    expect(widths.every((width,i)=>i===0||width<=widths[i-1]!)).toBe(true)
  }
})
