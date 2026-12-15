import { chooseFile, loadImage } from '../model/files'
import { useEditor, edit, ui, message, setView } from '../store/editor'
import { Slider } from './Controls'

export function FloorPanel() {
  const floor = useEditor((s) => s.project.floor)
  async function load() {
    const file = await chooseFile('image/png,image/jpeg,image/webp')
    if (!file) return
    try {
      const image = await loadImage(file)
      edit({ floor: image })
      setView('俯视')
    } catch {
      message('图片加载失败，请使用 10 MB 以内的 PNG、JPG 或 WebP 图片')
    }
  }
  const close = () => ui({ dialog: null })
  return (
    <>
      <p>导入俯视平面图后，选取两个已知距离点进行比例标定。底图位置以中心为准。</p>
      {floor && (
        <>
          <img src={floor.image} className="planThumb" alt="舞台底图" />
          {(
            [
              ['width', '宽度', 0.5, 150],
              ['x', 'X 偏移', -80, 80],
              ['z', 'Z 偏移', -80, 80],
              ['opacity', '透明度', 0, 1],
            ] as const
          ).map(([key, label, min, max]) => (
            <Slider
              key={key}
              label={label}
              value={floor[key]}
              min={min}
              max={max}
              step={0.01}
              unit={key === 'opacity' ? '' : 'm'}
              onChange={(v) => edit({ floor: { ...floor, [key]: v } })}
            />
          ))}
        </>
      )}
      <div className="actions">
        <button className="btn" onClick={load}>
          {floor ? '更换' : '导入平面图'}
        </button>
        {floor && (
          <>
            <button
              className="btn"
              onClick={() => {
                edit({ floor: undefined })
                close()
              }}
            >
              移除
            </button>
            <button
              className="btn gold"
              onClick={() => {
                close()
                setView('俯视')
                ui({ tool: '标定' })
              }}
            >
              两点标定
            </button>
          </>
        )}
      </div>
    </>
  )
}
