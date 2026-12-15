import { useState, lazy, Suspense } from 'react'
import { X } from 'lucide-react'
import { factor, fov, span } from '../model/project'
import { sample } from '../model/sample'
import { useEditor, current, ui, replace, remove, edit, select } from '../store/editor'
import { FloorPanel } from './FloorPanel'
import { IconButton } from './Controls'
const Drawing = lazy(() => import('../drawing/Drawing').then((m) => ({ default: m.Drawing })))
const titles = {
  new: '新建工程',
  restore: '恢复示例工程',
  remove: '删除机位',
  help: '操作帮助',
  floor: '舞台底图',
  rename: '重命名工程',
  analysis: '分析台',
}
export function Dialogs() {
  const state = useEditor(),
    p = state.project,
    d = state.dialog,
    c = current(state)
  const [name, setName] = useState(p.name)
  const close = () => ui({ dialog: null })
  if (!d) return null
  if (d === 'drawing')
    return (
      <Suspense fallback={<div className="toast">正在生成图纸</div>}>
        <Drawing project={p} close={close} />
      </Suspense>
    )
  const destructive = d === 'remove' || d === 'restore' || d === 'new'
  function confirm() {
    if (d === 'remove') remove()
    if (d === 'restore') replace(sample())
    if (d === 'new') replace({ ...sample(), name: '未命名工程', cameras: [] })
    if (d === 'rename' && name.trim()) edit({ name: name.trim() })
    close()
  }
  return (
    <div
      className="shade"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section className="dialog" role="dialog" aria-modal="true" aria-label={titles[d]}>
        <div className="dialogTitle">
          {titles[d]}
          <IconButton title="关闭" onClick={close}>
            <X />
          </IconButton>
        </div>
        {d === 'floor' && <FloorPanel />}
        {d === 'rename' && (
          <input
            autoFocus
            className="titleInput"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirm()
            }}
          />
        )}
        {destructive && (
          <p>
            {d === 'remove'
              ? '将移除 ' + c?.id + ' · ' + c?.name + '。'
              : '当前工程将被替换，重要修改请先保存为工程文件。'}
            本次操作可以撤销。
          </p>
        )}
        {(destructive || d === 'rename') && (
          <div className="actions">
            <button className="btn" onClick={close}>
              取消
            </button>
            <button className="gold btn" disabled={d === 'rename' && !name.trim()} onClick={confirm}>
              {d === 'remove' ? '确认删除' : '确定'}
            </button>
          </div>
        )}
        {d === 'help' && (
          <>
            <p>
              <strong>放置与观察</strong>
              <br />
              从工具库添加摄像机，直接拖动模型或编号。拖空白处旋转，滚轮或双指捏合缩放。按住 Shift
              拖动或双指拖动可平移。
            </p>
            <p>
              <strong>调整画面</strong>
              <br />
              双击机位查看取景。Y 代表镜头高度，朝舞台方向为
              0°。单击「更多参数」可调感光宽度、机位高度和透明度。
            </p>
            <p>
              <strong>保存与交付</strong>
              <br />
              点击顶部项目名称可打开文件或恢复示例。浏览器保留最近的草稿，请下载 .camplot
              文件备份。图纸提供 SVG、CSV 和打印。
            </p>
            <p>⌘ / Ctrl + Z 撤销，Shift + ⌘ / Ctrl + Z 重做，Esc 返回。</p>
          </>
        )}
        {d === 'analysis' && (
          <>
            <p>按各机位视锥长度计算垂直于光轴的取景宽度，画幅 16∶9。未计算遮挡。</p>
            <div className="analysisRow">
              <span>机位</span>
              <span>焦距</span>
              <span>水平视角</span>
              <span>取景宽度</span>
            </div>
            {p.cameras.map((cam) => (
              <button
                key={cam.id}
                className="analysisRow"
                onClick={() => {
                  select(cam.id, true)
                  close()
                }}
              >
                <span style={{ color: cam.color }}>{cam.id}</span>
                <span>{cam.focal} mm</span>
                <span>{fov(cam).toFixed(1)}°</span>
                <span>
                  {(span(cam) * factor(p.unit)).toFixed(2)} {p.unit}
                </span>
              </button>
            ))}
          </>
        )}
      </section>
    </div>
  )
}
