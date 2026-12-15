import { useState } from 'react'
import {
  Eye,
  EyeOff,
  ChevronDown,
  Video,
  Plus,
  Layers3,
  Box,
  Grid2X2,
  Armchair,
  Image,
  SlidersHorizontal,
} from 'lucide-react'
import { edit, ui, useEditor, select } from '../store/editor'
import { Switch, IconButton } from '../components/Controls'
import { Library } from './Library'

function SceneList() {
  const { project: p, selected } = useEditor()
  const [open, setOpen] = useState(true)
  const [layers, expand] = useState(true)
  return (
    <>
      <div className="sceneScroll">
        <div className="listHead">
          <button aria-expanded={open} onClick={() => setOpen(!open)}>
            <ChevronDown />
            摄像机 <small>{p.cameras.length}</small>
          </button>
          <IconButton className="add" title="添加机位" onClick={() => ui({ tab: 'library' })}>
            <Plus />
          </IconButton>
        </div>
        {open &&
          p.cameras.map((c) => (
            <div
              className={
                'camRow ' + (c.id === selected ? 'selected ' : '') + (c.visible ? '' : 'invisible')
              }
              key={c.id}
            >
              <button
                onClick={() => select(c.id)}
                onDoubleClick={() => ui({ selected: c.id, full: true, panel: null })}
              >
                <Video style={{ color: c.color }} />
                <b>{c.id}</b>
                <span>{c.name}</span>
              </button>
              <IconButton
                title={(c.visible ? '隐藏 ' : '显示 ') + c.id}
                onClick={() =>
                  edit({
                    cameras: p.cameras.map((v) => (c.id === v.id ? { ...v, visible: !v.visible } : v)),
                  })
                }
              >
                {c.visible ? <Eye /> : <EyeOff />}
              </IconButton>
            </div>
          ))}
        {!p.cameras.length && (
          <button className="btn emptyAdd" onClick={() => ui({ tab: 'library' })}>
            <Plus />
            添加第一台机位
          </button>
        )}
        <div className="listHead layerHead">
          <button aria-expanded={layers} onClick={() => expand(!layers)}>
            <ChevronDown />
            场景图层
          </button>
          <Layers3 />
        </div>
        {layers &&
          (
            [
              ['stage', '演播舞台', Box],
              ['seats', '观众席', Armchair],
              ['grid', '地面网格', Grid2X2],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              className={'layerRow ' + (!p[key] ? 'off' : '')}
              key={key}
              onClick={() => edit({ [key]: !p[key] })}
            >
              <Icon />
              {label}
              {p[key] ? <Eye /> : <EyeOff />}
            </button>
          ))}
        {layers && p.floor && (
          <button className="layerRow" onClick={() => ui({ dialog: 'floor' })}>
            <Image />
            编辑舞台底图
            <Plus />
          </button>
        )}
      </div>
      <div className="visibility">
        <h3>
          <SlidersHorizontal />
          显示设置
        </h3>
        {(
          [
            ['cones', '显示视锥'],
            ['labels', '机位标签'],
            ['snap', '吸附网格'],
          ] as const
        ).map(([key, label]) => (
          <Switch key={key} label={label} value={p[key]} toggle={() => edit({ [key]: !p[key] })} />
        ))}
      </div>
    </>
  )
}
export function Sidebar() {
  const tab = useEditor((s) => s.tab)
  return (
    <aside className="sidebar">
      <div className="tabs">
        {(['scene', 'library'] as const).map((v, i) => (
          <button key={v} className={tab === v ? 'active' : ''} onClick={() => ui({ tab: v })}>
            {['场景对象', '工具库'][i]}
          </button>
        ))}
      </div>
      {tab === 'scene' ? <SceneList /> : <Library />}
    </aside>
  )
}
