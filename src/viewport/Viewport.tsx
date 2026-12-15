import { useLayoutEffect, useRef, useState } from 'react'
import { Minimize2 } from 'lucide-react'
import { mountRenderer } from '../scene/renderer'
import { current, useEditor, ui } from '../store/editor'
import { Toolbar } from './Toolbar'
export function Viewport() {
  const host = useRef<HTMLDivElement>(null),
    overlay = useRef<HTMLCanvasElement>(null)
  const s = useEditor(),
    c = current(s)
  const [failed, setFailed] = useState(false)
  useLayoutEffect(() => {
    try {
      return mountRenderer(
        host.current!,
        overlay.current!,
        () => document.getElementById('lens-preview') as HTMLCanvasElement | null,
      )
    } catch (error) {
      console.error(error)
      setFailed(true)
    }
  }, [])
  return (
    <main className={'viewport ' + (s.full ? 'full ' : '') + (s.project.light ? 'paper' : '')}>
      <div className="stageHost" ref={host} data-tool={s.tool}>
        <canvas className="overlay" ref={overlay} />
      </div>
      {failed ? (
        <div className="failure">
          无法启动 WebGL 2 三维视图，请尝试开启浏览器硬件加速。
          <button className="btn" onClick={() => ui({ dialog: 'drawing' })}>
            查看平面图
          </button>
        </div>
      ) : s.full && c ? (
        <>
          <div className="shotTitle glass">
            {c.id}　{c.name}　·　{c.focal} mm
          </div>
          <button className="backToEdit glass" onClick={() => ui({ full: false })}>
            <Minimize2 />
            返回布机
          </button>
        </>
      ) : (
        <Toolbar />
      )}
    </main>
  )
}
