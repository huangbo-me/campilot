import { Maximize2 } from 'lucide-react'
import type { Cam } from '../model/project'
import { ui } from '../store/editor'
export function Monitor({ camera: c }: { camera: Cam }) {
  return (
    <button
      className="monitor"
      onClick={() => ui({ full: true, panel: null })}
      aria-label="放大机位预览"
    >
      <canvas id="lens-preview" width="640" height="360" />
      <span className="monitorId">
        <i />
        {c.id}
      </span>
      <Maximize2 />
      <small>{c.focal} mm · 16:9</small>
    </button>
  )
}
