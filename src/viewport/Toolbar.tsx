import {
  Hand,
  MousePointer2,
  Orbit,
  Ruler,
  Type,
  Grid3X3,
  Scan,
  Plus,
  Minus,
  Box,
  LayoutGrid,
  PanelTop,
  Rotate3D,
  Sun,
  Moon,
  ImagePlus,
  ChartNoAxesCombined,
} from 'lucide-react'
import { ui, useEditor, edit, viewport, setView } from '../store/editor'
import { IconButton } from '../components/Controls'

export function Toolbar() {
  const { view, tool, project, zoom } = useEditor()
  return (
    <>
      <div className="toolstrip glass">
        {(
          [
            ['选择', MousePointer2],
            ['平移', Hand],
            ['旋转', Orbit],
            ['测距', Ruler],
            ['标注', Type],
          ] as const
        ).map(([name, Icon]) => (
          <button
            title={name}
            aria-label={name}
            key={name}
            className={tool === name ? 'on' : ''}
            onClick={() => ui({ tool: tool === name ? '选择' : name })}
          >
            <Icon />
            <span>{name}</span>
          </button>
        ))}
        <i className="divider" />
        <button
          title="网格"
          aria-label="网格"
          className={project.grid ? 'tinted' : ''}
          onClick={() => edit({ grid: !project.grid })}
        >
          <Grid3X3 />
          <span>网格</span>
        </button>
        <button title="舞台底图" aria-label="舞台底图" onClick={() => ui({ dialog: 'floor' })}>
          <ImagePlus />
          <span>底图</span>
        </button>
      </div>
      <div className="cornerTools glass">
        <IconButton
          title={project.light ? '暗场模式' : '浅色模式'}
          onClick={() => edit({ light: !project.light })}
        >
          {project.light ? <Moon /> : <Sun />}
        </IconButton>
        <IconButton title="分析台" onClick={() => ui({ dialog: 'analysis' })}>
          <ChartNoAxesCombined />
        </IconButton>
      </div>
      <div className="zoom glass">
        <IconButton title="放大" onClick={() => viewport('zoomIn')}>
          <Plus />
        </IconButton>
        <button className="zoomVal" title="复位" onClick={() => viewport('fit')}>
          {Math.round(zoom * 100)}%
        </button>
        <IconButton title="缩小" onClick={() => viewport('zoomOut')}>
          <Minus />
        </IconButton>
        <IconButton title="适合画布" onClick={() => viewport('fit')}>
          <Scan />
        </IconButton>
      </div>
      <div className="views glass">
        {(
          [
            ['自由视角', '3D 视图', Box],
            ['俯视', '俯视', LayoutGrid],
            ['正视', '正视', PanelTop],
            ['等轴测', '等轴测', Rotate3D],
          ] as const
        ).map(([v, name, Icon]) => (
          <button key={v} aria-label={v} className={v === view ? 'on' : ''} onClick={() => setView(v)}>
            <Icon />
            {name}
          </button>
        ))}
      </div>
      {['测距', '标定', '标注'].includes(tool) && (
        <div className="instruction glass">
          {tool === '标注'
            ? '点选地面添加文字'
            : '在地面依次选取两点' + (tool === '标定' ? '进行标定' : '测量距离')}
          <button onClick={() => ui({ tool: '选择' })}>取消</button>
        </div>
      )}
    </>
  )
}
