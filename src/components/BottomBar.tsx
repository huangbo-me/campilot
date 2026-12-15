import { Blocks, Ellipsis, SlidersHorizontal, X } from 'lucide-react'
import { useRef } from 'react'
import { useEditor, ui } from '../store/editor'
import { IconButton } from './Controls'
import { Sidebar } from '../library/SceneList'
import { Inspector } from '../inspector/Inspector'
import { ProjectTools } from './ProjectTools'

export function BottomBar() {
  const panel = useEditor((s) => s.panel)
  const start = useRef(0)
  const close = () => ui({ panel: null })
  return (
    <>
      <nav className="phone bottomBar">
        {(
          [
            ['library', '工具库', Blocks],
            ['params', '参数', SlidersHorizontal],
            ['more', '更多', Ellipsis],
          ] as const
        ).map(([key, title, Icon]) => (
          <button
            key={key}
            className={panel === key ? 'active' : ''}
            onClick={() =>
              panel === key
                ? close()
                : ui({ panel: key, ...(key === 'library' ? { tab: 'library' as const } : {}) })
            }
          >
            <Icon />
            {title}
          </button>
        ))}
      </nav>
      {panel && (
        <>
          <div className="panelDismiss" onClick={close} />
          <div className={'sheet ' + (panel === 'more' ? 'projectMenu' : 'phone')} key={panel}>
            <div
              className="sheetHead phone"
              onPointerDown={(e) => {
                if (e.target === e.currentTarget) {
                  start.current = e.clientY
                  e.currentTarget.setPointerCapture(e.pointerId)
                }
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId) && e.clientY - start.current > 40)
                  close()
              }}
            >
              <i />
              <IconButton title="关闭面板" onClick={close}>
                <X />
              </IconButton>
            </div>
            {panel === 'more' ? <ProjectTools /> : panel === 'params' ? <Inspector /> : <Sidebar />}
          </div>
        </>
      )}
    </>
  )
}
