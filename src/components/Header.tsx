import {
  ChevronDown,
  Download,
  FolderOpen,
  HelpCircle,
  Undo2,
  Redo2,
  Save,
  Ellipsis,
  PanelLeft,
  PanelRight,
} from 'lucide-react'
import { get, ui, undo, useEditor } from '../store/editor'
import { save } from '../model/files'
import { IconButton } from './Controls'
export function Header() {
  const { project, canUndo, canRedo, collapsed, hidden } = useEditor()
  return (
    <header className="header">
      <div className="brand">
        <img src="./mark.svg" alt="" />
        <b>
          CamPlot <span>Studio</span>
        </b>
      </div>
      <div className="history desktop">
        <IconButton title="收放左栏" onClick={() => ui({ collapsed: !collapsed })}>
          <PanelLeft />
        </IconButton>
        <i className="divider" />
        <IconButton title="撤销" disabled={!canUndo} onClick={() => undo()}>
          <Undo2 />
        </IconButton>
        <IconButton title="重做" disabled={!canRedo} onClick={() => undo(true)}>
          <Redo2 />
        </IconButton>
      </div>
      <button
        className="projectName"
        aria-label="项目管理"
        title="项目管理"
        onClick={() => ui({ panel: get().panel === 'more' ? null : 'more' })}
      >
        <FolderOpen />
        <span>{project.name}</span>
        <ChevronDown size={14} />
      </button>
      <div className="headerActions">
        <IconButton className="desktop" title="操作帮助" onClick={() => ui({ dialog: 'help' })}>
          <HelpCircle />
        </IconButton>
        <IconButton className="desktop" title="收放右栏" onClick={() => ui({ hidden: !hidden })}>
          <PanelRight />
        </IconButton>
        <i className="divider desktop" />
        <button className="desktop btn" onClick={() => save(project)}>
          <Save />
          保存
        </button>
        <button aria-label="导出图纸" className="gold btn" onClick={() => ui({ dialog: 'drawing' })}>
          <Download />
          <span>导出图纸</span>
        </button>
        <IconButton
          className="phone"
          title="项目菜单"
          onClick={() => ui({ panel: get().panel === 'more' ? null : 'more' })}
        >
          <Ellipsis />
        </IconButton>
      </div>
    </header>
  )
}
