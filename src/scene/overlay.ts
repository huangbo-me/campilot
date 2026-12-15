import type { Observer } from './view'
import { factor, distance, type Project, type Point } from '../model/project'
export type Target = { x: number; y: number; id: string; r: number }

export function drawOverlay(
  canvas: HTMLCanvasElement,
  view: Observer,
  p: Project,
  selected: string | null,
  active: { a: Point; b: Point } | null,
) {
  const ratio = canvas.width / view.width
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, view.width, view.height)
  const small = view.width < 510 || view.height < 410
  const targets: Target[] = []
  function tag(x: number, y: number, text: string, accent: string, chosen = false) {
    ctx.font =
      '600 ' + (small ? 10 : 12) + 'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif'
    const w = ctx.measureText(text).width + (small ? 14 : 19),
      h = small ? 18 : 22
    ctx.fillStyle = chosen ? '#f2c579' : 'rgba(15,20,30,.91)'
    ctx.strokeStyle = chosen ? '#fde0a0' : '#ffffff32'
    ctx.beginPath()
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = chosen ? '#272015' : accent
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x, y + 0.5)
  }
  for (const m of active ? [...p.measures, active] : p.measures) {
    const a = view.project(m.a.x, 0, m.a.z),
      b = view.project(m.b.x, 0, m.b.z)
    const d = distance(m.a, m.b) * factor(p.unit)
    if (!a.show || !b.show) continue
    ctx.strokeStyle = '#eeb65b'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
    for (const v of [a, b]) {
      ctx.beginPath()
      ctx.arc(v.x, v.y, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#efc379'
      ctx.fill()
    }
    tag((a.x + b.x) / 2, (a.y + b.y) / 2 - 13, d.toFixed(2) + ' ' + p.unit, '#ffdb97')
  }
  for (const t of p.notes) {
    const pos = view.project(t.x, 0, t.z)
    if (pos.show) tag(pos.x, pos.y, t.text, '#fff')
  }
  ctx.lineWidth = 1
  for (const c of p.cameras) {
    if (!c.visible) continue
    const feet = view.project(c.x, 0, c.z),
      head = view.project(c.x, c.height, c.z)
    if (!feet.show) continue
    for (const v of [head, feet]) targets.push({ x: v.x, y: v.y, id: c.id, r: small ? 17 : 14 })
    if (!p.labels) continue
    const y = feet.y + (view.height < 410 ? 12 : small ? 17 : 22)
    const chosen = c.id === selected
    tag(feet.x, y, c.id, c.color, chosen)
    targets.push({ x: feet.x, y, id: c.id, r: 21 })
  }
  return targets
}
