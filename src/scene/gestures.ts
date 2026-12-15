import * as T from 'three'
import { clamp, distance, type Point } from '../model/project'
import {
  begin,
  finish,
  get,
  ui,
  select,
  patchCamera,
  edit,
  addNote,
  message,
  current,
} from '../store/editor'
import type { Observer } from './view'

type Pick = (mouse: T.Vector2, x: number, y: number) => string | null
export function gestures(el: HTMLElement, view: Observer, hit: Pick, render: () => void) {
  const touches = new Map<number, T.Vector2>()
  const abort = new AbortController()
  const options = { signal: abort.signal }
  const ndc = (v: T.Vector2) => new T.Vector2((v.x / view.width) * 2 - 1, 1 - (v.y / view.height) * 2)
  function xy(e: PointerEvent) {
    const rect = el.getBoundingClientRect()
    return new T.Vector2(e.clientX - rect.left, e.clientY - rect.top)
  }
  let first: Point | undefined, hover: Point | undefined, offset: Point | undefined
  let pressedAt = 0
  let id: string | null = null,
    moved = false,
    origin = new T.Vector2(),
    pan = false,
    previousTap = { time: 0, id: '' }
  function cancel() {
    touches.clear()
    first = hover = offset = undefined
    id = null
    finish(true)
    render()
  }
  function point(pt: Point) {
    const { tool, project: p } = get()
    if (tool === '标注') {
      addNote(pt)
      ui({ tool: '选择' })
      return
    }
    if (!first) {
      first = pt
      hover = pt
      render()
      return
    }
    const len = distance(first, pt)
    if (len < 0.01) return
    if (tool === '测距') edit({ measures: [...p.measures, { a: first, b: pt }] })
    if (tool === '标定' && p.floor) {
      const meters = Number(prompt('两点间的实际距离（米）'))
      const width = (p.floor.width * meters) / len
      if (meters > 0 && width >= 0.5 && width <= 150) {
        edit({ floor: { ...p.floor, width } })
        message('标定完成，底图宽 ' + width.toFixed(2) + ' m')
      } else message('已取消，或标定后的宽度超出 0.5–150 m')
    }
    first = hover = undefined
    ui({ tool: '选择' })
  }
  el.addEventListener(
    'pointerdown',
    (e) => {
      if (get().full || e.button === 2) return
      el.setPointerCapture(e.pointerId)
      const pos = xy(e)
      touches.set(e.pointerId, pos)
      if (touches.size > 1) {
        finish()
        id = null
        offset = undefined
        moved = true
        return
      }
      origin = pos
      moved = false
      pressedAt = e.timeStamp
      const s = get()
      pan = e.button === 1 || e.shiftKey || s.tool === '平移'
      id = pan || s.tool !== '选择' ? null : hit(ndc(pos), pos.x, pos.y)
      if (id) {
        select(id)
        const c = current(get())!
        const at = view.ground(ndc(pos))
        if (at) offset = { x: c.x - at.x, z: c.z - at.z }
        begin()
      }
    },
    options,
  )
  el.addEventListener(
    'pointermove',
    (e) => {
      const p = xy(e),
        last = touches.get(e.pointerId)
      if (first) {
        hover = view.ground(ndc(p)) ?? undefined
        render()
      }
      if (!last) return
      if (touches.size === 2) {
        const other = [...touches.entries()].find(([n]) => n !== e.pointerId)![1]
        if (last.distanceTo(other) > 1) {
          view.zoomBy(p.distanceTo(other) / last.distanceTo(other))
          if (get().view === '自由视角') {
            view.azimuth +=
              Math.atan2(p.y - other.y, p.x - other.x) - Math.atan2(last.y - other.y, last.x - other.x)
          }
        }
        view.pan((p.x - last.x) / 2, (p.y - last.y) / 2)
        touches.set(e.pointerId, p)
        render()
        return
      }
      if (!moved && origin.distanceTo(p) < 3) return
      moved = true
      touches.set(e.pointerId, p)
      const dx = p.x - last.x,
        dy = p.y - last.y
      const s = get()
      if (id) {
        if (s.view === '正视') {
          const c = current(s)!
          patchCamera({
            x: clamp(c.x + (dx * view.scale) / view.height / view.zoom, -80, 80),
            height: clamp(c.height - (dy * view.scale) / view.height / view.zoom, 0.6, 6),
          })
        } else {
          const at = view.ground(ndc(p))
          if (at && offset) {
            const round = (v: number) =>
              clamp(s.project.snap ? Math.round(v * 2) / 2 : Math.round(v * 100) / 100, -80, 80)
            patchCamera({ x: round(at.x + offset.x), z: round(at.z + offset.z) })
          }
        }
      } else if (pan || ((s.view === '俯视' || s.view === '正视') && s.tool !== '旋转')) view.pan(dx, dy)
      else if (s.tool === '选择' || s.tool === '旋转') {
        if (s.view !== '自由视角') ui({ view: '自由视角' })
        view.orbit(dx, dy)
      }
      render()
    },
    options,
  )
  el.addEventListener(
    'pointerup',
    (e) => {
      if (!touches.has(e.pointerId)) return
      touches.delete(e.pointerId)
      if (touches.size) return
      if (!moved) {
        const s = get()
        if (id) {
          if (e.pointerType === 'touch' && e.timeStamp - pressedAt >= 500) select(id, true)
          else if (previousTap.id === id && e.timeStamp - previousTap.time < 350)
            ui({ full: true, panel: null })
          previousTap = { time: e.timeStamp, id }
        } else if (['标定', '测距', '标注'].includes(s.tool)) {
          const at = view.ground(ndc(xy(e)))
          if (at) point(at)
          else message('请在俯视或透视视图的地面上选择点')
        } else if (!pan && s.tool === '选择') select(null)
      }
      if (id) finish()
      offset = undefined
      id = null
      render()
    },
    options,
  )
  el.addEventListener('pointercancel', cancel, options)
  el.addEventListener(
    'contextmenu',
    (e) => {
      e.preventDefault()
      cancel()
      ui({ tool: '选择', panel: null, full: false })
    },
    options,
  )
  el.addEventListener(
    'wheel',
    (e) => {
      if (get().full) return
      e.preventDefault()
      view.zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0013)))
      render()
    },
    { ...options, passive: false },
  )
  return {
    cancel,
    active: () => (first && hover ? { a: first, b: hover } : null),
    destroy: () => abort.abort(),
  }
}
