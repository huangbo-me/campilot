import { useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { colors, fov, factor, kinds, type Cam, type Kind, type Unit } from '../model/project'
import { begin, finish, patchCamera } from '../store/editor'
import { Slider, Numeric, Switch } from '../components/Controls'

export function CameraForm({ c, unit }: { c: Cam; unit: Unit }) {
  const [extra, expand] = useState(false)
  const k = factor(unit)
  return (
    <>
      <div className="formGroup fields">
        <label>
          名称
          <input
            aria-label="机位名称"
            value={c.name}
            maxLength={40}
            onFocus={begin}
            onBlur={() => finish()}
            onChange={(e) => patchCamera({ name: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
          />
        </label>
        <label>
          类型
          <select
            aria-label="机位类型"
            value={c.kind}
            onChange={(e) => patchCamera({ kind: e.target.value as Kind })}
          >
            {kinds.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="formGroup">
        <h3>
          位置与朝向 <small>{unit}</small>
        </h3>
        <div className="xyz">
          {(['x', 'height', 'z'] as const).map((key, i) => (
            <label key={key}>
              {'XYZ'[i]}
              <Numeric
                label={key === 'height' ? '机位高度' : key.toUpperCase()}
                min={(i === 1 ? 0.6 : -80) * k}
                max={(i === 1 ? 6 : 80) * k}
                value={c[key] * k}
                onChange={(v) => patchCamera({ [key]: v / k })}
                step={0.01}
              />
            </label>
          ))}
        </div>
        <Slider
          label="水平方位"
          value={c.yaw}
          min={0}
          max={360}
          step={0.1}
          unit="°"
          onChange={(yaw) => patchCamera({ yaw })}
        />
        <Slider
          label="俯仰角"
          value={c.pitch}
          min={-75}
          max={75}
          step={0.1}
          unit="°"
          onChange={(pitch) => patchCamera({ pitch })}
        />
      </div>
      <div className="formGroup">
        <h3>
          镜头参数 <small>水平视场 {fov(c).toFixed(1)}°</small>
        </h3>
        <Slider
          label="焦距"
          min={12}
          max={200}
          value={c.focal}
          unit="mm"
          onChange={(focal) => patchCamera({ focal })}
        />
        <Slider
          label="视锥长度"
          min={k}
          max={50 * k}
          step={0.1}
          value={c.length * k}
          unit={unit}
          onChange={(v) => patchCamera({ length: v / k })}
        />
        <div className="swatches">
          <span>视锥颜色</span>
          {colors.map((color) => (
            <button
              key={color}
              title={color}
              onClick={() => patchCamera({ color })}
              className={c.color === color ? 'chosen' : ''}
              style={{ backgroundColor: color }}
            >
              {c.color === color && <Check />}
            </button>
          ))}
        </div>
        <button className="extra" aria-expanded={extra} onClick={() => expand(!extra)}>
          更多参数
          <ChevronDown />
        </button>
        {extra && (
          <>
            <Slider
              label="机位高度"
              min={0.6 * k}
              max={6 * k}
              step={0.01}
              value={c.height * k}
              unit={unit}
              onChange={(v) => patchCamera({ height: v / k })}
            />
            <Slider
              label="感光宽度"
              min={5}
              max={36}
              step={0.1}
              value={c.sensor}
              unit="mm"
              onChange={(sensor) => patchCamera({ sensor })}
            />
            <Slider
              label="透明度"
              min={0}
              max={100}
              value={c.opacity * 100}
              unit="%"
              onChange={(v) => patchCamera({ opacity: v / 100 })}
            />
            <Switch label="显示本机视锥" value={c.cone} toggle={() => patchCamera({ cone: !c.cone })} />
          </>
        )}
      </div>
    </>
  )
}
