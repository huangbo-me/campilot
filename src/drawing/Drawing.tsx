import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { DraftingCompass, FileDown, Printer, Table2, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { Project } from '../model/project'
import { download } from '../model/files'
import { PlotSheet, rowsPerSheet } from './PlotSheet'
import { plan } from './plan'
import { drawingFile, rosterFile } from './export'
import './drawing.css'

type Props = { project: Project; close: () => void }

export function Drawing({ project, close }: Props) {
  const [zoomed, setZoomed] = useState(false)
  const sheets = useRef<HTMLDivElement>(null)
  const layout = plan(project)
  const pages = Math.max(1, Math.ceil(layout.cameras.length / rowsPerSheet))
  const title = (project.name || '未命名项目').replace(/[\\/:*?"<>|]/g, '_')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      e.stopPropagation()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [close])

  return createPortal(
    <div
      className="cp-drawing"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="cp-drawing-panel" role="dialog" aria-modal="true" aria-label="导出图纸">
        <div className="cp-drawing-bar">
          <strong>
            <DraftingCompass />
            导出图纸
          </strong>
          <button title={zoomed ? '适合窗口' : '放大查看'} onClick={() => setZoomed(!zoomed)}>
            {zoomed ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button autoFocus title="关闭图纸" onClick={close}>
            <X />
          </button>
        </div>
        <div className={'cp-drawing-sheets' + (zoomed ? ' cp-drawing-zoom' : '')} ref={sheets}>
          {Array.from({ length: pages }, (_, page) => (
            <PlotSheet key={page} project={project} layout={layout} page={page} pages={pages} />
          ))}
        </div>
        <div className="cp-drawing-actions">
          <span>俯视布机图 · 仅导出可见机位</span>
          <button
            onClick={() => download(rosterFile(layout.cameras, project.unit), title + '-机位表.csv')}
          >
            <Table2 />
            机位表 CSV
          </button>
          <button onClick={() => download(drawingFile(sheets.current!), title + '-布机图.svg')}>
            <FileDown />
            图纸 SVG
          </button>
          <button className="cp-drawing-primary" onClick={() => window.print()}>
            <Printer />
            打印 / 存 PDF
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
