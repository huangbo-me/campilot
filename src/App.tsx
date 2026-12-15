import { useEffect, useSyncExternalStore } from 'react'
import { HardDrive, Mouse, CheckCircle2 } from 'lucide-react'
import { Header } from './components/Header'
import { Sidebar } from './library/SceneList'
import { Inspector } from './inspector/Inspector'
import { BottomBar } from './components/BottomBar'
import { Viewport } from './viewport/Viewport'
import { Dialogs } from './components/Dialogs'
import { useEditor, get, ui, undo, viewport, mobile, mobileQuery } from './store/editor'
import { save } from './model/files'
import './styles/base.css'
import './styles/dialogs.css'
import './styles/inspector.css'
import './styles/panels.css'
import './styles/viewport.css'
import './styles/mobile.css'

function keyboard(e: KeyboardEvent) {
  const state = get()
  if (e.key === 'Escape') {
    if (state.dialog) ui({ dialog: null })
    else if (state.panel) ui({ panel: null })
    else if (state.full) ui({ full: false })
    else {
      viewport('cancel')
      ui({ tool: '选择' })
    }
    return
  }
  if (state.dialog || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)
    return
  if (e.ctrlKey || e.metaKey) {
    if (e.key.toLowerCase() === 'z') {
      e.preventDefault()
      undo(e.shiftKey)
    }
    if (e.key.toLowerCase() === 's') {
      e.preventDefault()
      save(state.project)
    }
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    if (state.selected) ui({ dialog: 'remove' })
  }
}
function onLayout(fn: () => void) {
  const query = matchMedia(mobileQuery)
  query.addEventListener('change', fn)
  return () => query.removeEventListener('change', fn)
}
export function App() {
  const compact = useSyncExternalStore(onLayout, mobile)
  const s = useEditor(),
    p = s.project
  useEffect(() => {
    const resize = () => {
      if (!mobile() && get().panel !== 'more') ui({ panel: null })
    }
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', keyboard)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', keyboard)
    }
  }, [])
  return (
    <div className={'app ' + (s.full ? 'cinema' : '')}>
      <Header />
      <div className="workspace">
        {!compact && !s.collapsed && (
          <div className="left desktop">
            <Sidebar />
          </div>
        )}
        <Viewport />
        {!compact && !s.hidden && (
          <div className="right desktop">
            <Inspector />
          </div>
        )}
      </div>
      <footer className="status desktop">
        <span>
          <i />
          {s.view}　/　{p.cameras.length} 个机位
        </span>
        <span className="tips">
          <Mouse />
          拖动机位调整位置　·　滚轮缩放　·　双击预览
        </span>
        <span className={s.status === '保存失败' ? 'error' : ''}>
          {p.unit === 'm' ? '米 (m)' : p.unit}
          <b />
          {s.status === '已自动保存' ? <CheckCircle2 /> : <HardDrive />}
          {s.status}
        </span>
      </footer>
      <BottomBar />
      {s.dialog && <Dialogs key={s.dialog} />}
      {s.notice && (
        <div className="toast" role="status">
          {s.notice}
        </div>
      )}
    </div>
  )
}
