import { Copy, Trash2, ScanEye, Settings2, PanelRightClose, MousePointer2 } from 'lucide-react'
import { current, useEditor, addCamera, ui } from '../store/editor'
import { IconButton } from '../components/Controls'
import { Monitor } from './Monitor'
import { CameraForm } from './CameraForm'
export function Inspector() {
  const cam = useEditor(current),
    unit = useEditor((s) => s.project.unit)
  return (
    <aside className="inspector">
      <div className="inspectorTitle">
        <Settings2 />
        机位参数{cam && <b>{cam.id}</b>}
        <IconButton title="收起参数" className="desktop" onClick={() => ui({ hidden: true })}>
          <PanelRightClose />
        </IconButton>
      </div>
      {cam ? (
        <>
          <div className="properties">
            <Monitor camera={cam} />
            <CameraForm c={cam} unit={unit} key={cam.id} />
          </div>
          <div className="inspectorFoot">
            <button className="btn" onClick={() => addCamera(cam.kind, cam)}>
              <Copy />
              复制机位
            </button>
            <IconButton title="删除机位" className="danger" onClick={() => ui({ dialog: 'remove' })}>
              <Trash2 />
            </IconButton>
          </div>
        </>
      ) : (
        <div className="noSelection">
          <MousePointer2 />
          <p>选择机位查看参数和画面</p>
          <button className="btn" onClick={() => ui({ dialog: 'analysis' })}>
            <ScanEye />
            分析台
          </button>
        </div>
      )}
    </aside>
  )
}
