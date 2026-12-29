import { expect, test } from 'bun:test'
import { BoxGeometry } from 'three'
import { blocks, mesh, parts } from '../app/utils/voxel'
import { lit, type FaceMode } from '../app/utils/visor'
import { bakeContacts } from '../app/utils/portraitMaterial'
import { circuit } from '../app/utils/circuit'

const layout = blocks()
const pieces = mesh(layout)

test('the portrait only draws exposed voxels and surfaces revealed on separation', () => {
  expect(pieces.length).toBeLessThan(layout.size)
  expect(new Set(pieces.map(piece => piece.part)).size).toBe(parts.length)
  expect(pieces.every(piece => piece.faces.length && piece.offset.length === 3)).toBe(true)
  expect(pieces.every(piece => piece.faces.every(({axis,side}) => {
    const neighbor = piece.p.slice()
    neighbor[axis] = neighbor[axis]! + side
    return layout.get(neighbor.join())?.part !== piece.part
  }))).toBe(true)
})

test('the visor uses distinct expressions that stay within its 11 by 5 display', () => {
  const modes: FaceMode[] = ['prompt','blink','near','dizzy','flat','check','asleep','night','awake','left','right']
  const shapes = modes.map(mode => {
    const pixels = pieces.filter(piece => lit(piece.p,mode))
    expect(pixels.length).toBeGreaterThan(0)
    expect(pixels.every(({p:[x,y,z]}) => z===7 && Math.abs(x)<=5 && y>=-1 && y<=3)).toBe(true)
    return pixels.map(piece => piece.p.join()).join('|')
  })
  expect(new Set(shapes).size).toBe(modes.length)
})

test('ambient shading is bounded on every corner and the circuit has valid transforms', () => {
  const geometry = new BoxGeometry()
  bakeContacts(geometry,pieces,layout)
  for(let i=0;i<6;i++) {
    const attr = geometry.getAttribute('contact'+i)
    expect(attr.count).toBe(pieces.length)
    expect(attr.array.every(n => n>.5 && n<=1)).toBe(true)
  }
  geometry.dispose()
  const board = circuit()
  expect(board.count).toBeGreaterThan(0)
  expect(board.instanceMatrix.array.every(Number.isFinite)).toBe(true)
  board.geometry.dispose()
  board.material.dispose()
  board.dispose()
})
