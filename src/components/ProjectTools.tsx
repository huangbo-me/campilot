import {
  FilePlus2,
  FolderOpen,
  Save,
  FileDown,
  Ruler,
  Image,
  TextCursorInput,
  RotateCcw,
  ChartNoAxesCombined,
  LifeBuoy,
  Undo2,
  Redo2,
  Box,
} from 'lucide-react'
import { units } from '../model/project'
import { chooseFile, save, unpack } from '../model/files'
import { get, ui, useEditor, edit, replace, message, undo, viewport } from '../store/editor'
import { Switch } from './Controls'

async function openProject() {
  const file = await chooseFile('.camplot,.zip')
  if (!file) return
  try {
    if (file.size > 24 * 1024 * 1024) throw Error()
    const project = unpack(new Uint8Array(await file.arrayBuffer()))
    if (confirm('打开“' + project.name + '”并替换当前画布？可使用撤销返回。')) replace(project)
  } catch {
    message('无法打开工程，请选择有效的 .camplot 文件')
  }
}
export function ProjectTools() {
  const { project: p, canUndo, canRedo } = useEditor()
  function dismiss() {
    ui({ panel: null })
  }
  const actions = [
    ['新建', FilePlus2, () => ui({ dialog: 'new' })],
    ['打开', FolderOpen, openProject],
    ['保存', Save, () => save(p)],
    ['导出图纸', FileDown, () => ui({ dialog: 'drawing' })],
    ['重命名', TextCursorInput, () => ui({ dialog: 'rename' })],
    ['示例工程', Box, () => ui({ dialog: 'restore' })],
    ['分析台', ChartNoAxesCombined, () => ui({ dialog: 'analysis' })],
    ['舞台底图', Image, () => ui({ dialog: 'floor' })],
    [
      '单位 · ' + p.unit,
      Ruler,
      () => {
        edit({ unit: units[(units.indexOf(p.unit) + 1) % 3] })
        message('单位已切换至 ' + get().project.unit)
      },
    ],
    ['复位视图', RotateCcw, () => viewport('fit')],
    ['操作帮助', LifeBuoy, () => ui({ dialog: 'help' })],
  ] as const
  return (
    <div className="menuContent">
      <h3>{p.name}</h3>
      <div className="menuGrid">
        {actions.map(([title, Icon, action]) => (
          <button
            key={title}
            onClick={() => {
              dismiss()
              action()
            }}
          >
            <Icon />
            {title}
          </button>
        ))}
      </div>
      <div className="phone history">
        <button disabled={!canUndo} onClick={() => undo()}>
          <Undo2 />
          撤销
        </button>
        <button disabled={!canRedo} onClick={() => undo(true)}>
          <Redo2 />
          重做
        </button>
      </div>
      <div className="switches">
        {(
          [
            ['cones', '显示视锥'],
            ['labels', '机位标签'],
            ['seats', '观众席'],
            ['snap', '吸附网格'],
            ['light', '浅色地面'],
          ] as const
        ).map(([key, label]) => (
          <Switch key={key} label={label} value={p[key]} toggle={() => edit({ [key]: !p[key] })} />
        ))}
      </div>
    </div>
  )
}
