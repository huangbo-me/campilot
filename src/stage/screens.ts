import * as T from 'three'
import { Fixtures } from './fixtures'

function silk() {
  const surface = document.createElement('canvas')
  surface.width = 1536
  surface.height = 864
  const c = surface.getContext('2d')!
  let state = 4419
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  const sky = c.createLinearGradient(0, 0, 0, 864)
  for (const [i, color] of [
    '#0d1c56',
    '#2447b7',
    '#463ecb',
    '#9741b1',
    '#20217c',
    '#0c204a',
  ].entries()) {
    sky.addColorStop(i / 5, color)
  }
  c.fillStyle = sky
  c.fillRect(0, 0, 1536, 864)
  c.globalCompositeOperation = 'lighter'
  function haze(x: number, y: number, w: number, h: number, color: string) {
    c.save()
    c.translate(x, y)
    c.scale(w, h)
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, 'transparent')
    c.fillStyle = gradient
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  haze(510, 565, 900, 380, '#46316b')
  haze(360, 180, 650, 460, '#227ac4')
  haze(1370, 456, 440, 420, '#75476c')
  haze(860, 578, 890, 100, '#e75656')
  // Fine ribbons drift toward a single horizon, with a separate reflected lower sweep.
  for (let i = 0; i < 310; i++) {
    const t = i / 310
    c.strokeStyle = i % 24 === 0 ? '#aaf7ffbd' : '#63dcff21'
    c.lineWidth = random() * 2.8
    c.beginPath()
    c.moveTo(-18, 90 + t * 290)
    c.bezierCurveTo(675, 125 + t * 545, 726, 940 - t * 285, 1555, 130 + t * 255)
    c.stroke()
    c.strokeStyle = i % 19 === 0 ? '#fac2ffb8' : '#fa85fd1c'
    c.beginPath()
    c.moveTo(-12, 766 - t * 106)
    c.bezierCurveTo(450, 870 - t * 450, 1076, 385 + t * 238, 1550, -10 + t * 540)
    c.stroke()
  }
  for (let i = 0; i < 2100; i++) {
    const x = random() * 1536,
      y = random() * 864,
      r = 0.4 + random() ** 4 * 3.9
    c.fillStyle = 'rgba(201,234,255,' + random() * 0.8 + ')'
    c.fillRect(x, y, r, r)
    if (i % 19 === 0) haze(x, y, r * 7, r * 7, '#d9f4ffac')
  }
  for (let i = 0; i < 600; i++) {
    const x = random() * 1550,
      y = random() ** 2 * 272 + 592
    c.fillStyle = '#748bfe69'
    c.fillRect(x, y, random() * 50, random() * 2)
  }
  haze(882, 587, 261, 104, '#ff988a')
  haze(882, 587, 734, 6, '#ffffce')
  haze(882, 587, 9, 122, '#fefbfc')
  const map = new T.CanvasTexture(surface)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function screens(stage: T.Group, b: Fixtures) {
  const screen = new T.MeshBasicMaterial({ map: silk(), toneMapped: false })
  function panel(x: number, y: number, z: number, w: number, h: number, angle = 0) {
    b.box([x, y, z], [w + 0.085, h + 0.085, 0.19], 0x1e2430, angle)
    const geometry = new T.PlaneGeometry(w, h)
    if (x !== 0) {
      // Side strips sample off-centre regions rather than squeezing the main artwork.
      const uv = geometry.attributes.uv
      const edge = Math.abs(x) > 6 ? 0.06 : 0.18
      for (let i = 0; i < uv.count; i++) {
        const u = edge + uv.getX(i) * 0.22
        const v = Math.abs(x) < 6 ? uv.getY(i) : (uv.getY(i) + (y > 3 ? 1 : 0)) * 0.5
        uv.setXY(i, x < 0 ? u : 1 - u, v)
      }
    }
    const face = new T.Mesh(geometry, screen)
    face.position.set(x + Math.sin(angle) * 0.1, y, z + Math.cos(angle) * 0.1)
    face.rotation.y = angle
    stage.add(face)
  }
  panel(0, 3.41, -5.6, 8.3, 4.67)
  for (const side of [-1, 1]) {
    panel(side * 5.16, 3.0, -5.22, 1.48, 3.88, -side * 0.32)
    panel(side * 7.12, 2.12, -5.16, 1.16, 2.08, -side * 0.25)
    panel(side * 7.12, 4.55, -5.16, 1.16, 2.38, -side * 0.25)
  }
}
