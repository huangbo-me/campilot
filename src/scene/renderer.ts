import * as T from 'three'
import { createEnvironment, dispose } from './environment'
import { gestures } from './gestures'
import { ensemble } from './ensemble'
import { drawOverlay, type Target } from './overlay'
import { Observer, lensCamera } from './view'
import { useEditor, get, ui, current, type Action } from '../store/editor'

export function mountRenderer(
  el: HTMLDivElement,
  overlay: HTMLCanvasElement,
  preview: () => HTMLCanvasElement | null,
) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: false })
  gl.domElement.className = 'world'
  el.prepend(gl.domElement)
  const scene = new T.Scene(),
    view = new Observer()
  let frame = 0,
    disposed = false,
    previewDirty = true
  const render = () => {
    if (!frame && !disposed) frame = requestAnimationFrame(draw)
  }
  const environment = createEnvironment(scene, render)
  const models = ensemble(scene)
  let targets: Target[] = []
  const input = gestures(
    el,
    view,
    (mouse, x, y) => {
      const hit = models.hit(mouse, view.camera)
      if (hit) return hit
      return (
        targets
          .map((t) => ({ ...t, d: Math.hypot(x - t.x, y - t.y) }))
          .filter((t) => t.d < t.r)
          .sort((a, b) => a.d - b.d)[0]?.id ?? null
      )
    },
    render,
  )
  function fit() {
    view.fit(get().project, get().view)
    render()
  }
  function resize() {
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return

    view.width = w
    view.height = h
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    gl.setSize(w, h, false)
    overlay.width = gl.domElement.width
    overlay.height = gl.domElement.height
    previewDirty = true
    if (!view.adjusted) fit()
    else {
      view.update()
      render()
    }
  }
  function draw() {
    frame = 0
    const s = get(),
      p = s.project,
      cam = current(s),
      w = view.width,
      h = view.height
    if (Math.abs(view.zoom - s.zoom) > 0.0001) ui({ zoom: view.zoom })
    models.sync(p, s.selected)
    const out = preview()
    const full = s.full && !!cam
    overlay.hidden = full
    if (cam && (full || (previewDirty && out))) {
      environment(p, true)
      models.preview(true)
      const width = Math.min(w, (h * 16) / 9, full ? Infinity : 640)
      const height = (width * 9) / 16
      gl.setViewport((w - width) / 2, (h - height) / 2, width, height)
      gl.render(scene, lensCamera(cam))
      if (full) return
      if (out) {
        const scale = gl.getPixelRatio()
        out.width = 640
        out.height = 360
        out
          .getContext('2d')!
          .drawImage(
            gl.domElement,
            ((w - width) / 2) * scale,
            ((h - height) / 2) * scale,
            width * scale,
            height * scale,
            0,
            0,
            640,
            360,
          )
        previewDirty = false
      }
      models.sync(p, s.selected)
    }
    gl.setViewport(0, 0, w, h)
    environment(p)
    gl.render(scene, view.camera)
    targets = drawOverlay(overlay, view, p, s.selected, input.active())
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(el)
  const unsub = useEditor.subscribe((next, prev) => {
    if (next.tool !== prev.tool) input.cancel()
    if (
      next.project !== prev.project ||
      next.selected !== prev.selected ||
      next.full !== prev.full ||
      next.panel !== prev.panel ||
      next.hidden !== prev.hidden
    )
      previewDirty = true
    if (next.view !== prev.view || previewDirty) render()
  })
  function controls(event: Event) {
    const action = (event as CustomEvent<Action>).detail
    if (action === 'fit') fit()
    else if (action === 'cancel') input.cancel()
    else view.zoomBy(action === 'zoomIn' ? 1.2 : 1 / 1.2)
    render()
  }
  window.addEventListener('camplot-viewport', controls)
  resize()
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    input.destroy()
    unsub()
    resizeObserver.disconnect()
    window.removeEventListener('camplot-viewport', controls)
    dispose(scene)
    gl.dispose()
    gl.domElement.remove()
  }
}
