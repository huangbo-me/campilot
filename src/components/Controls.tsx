import { useState, type ReactNode } from 'react'
import { begin, finish } from '../store/editor'
import { clamp } from '../model/project'

export function IconButton({
  title,
  children,
  onClick,
  active = false,
  disabled = false,
  className = '',
}: {
  title: string
  children: ReactNode
  onClick: () => void
  active?: boolean
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={title}
      title={title}
      className={'iconBtn ' + className + (active ? ' on' : '')}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
export function Switch({ label, value, toggle }: { label: string; value: boolean; toggle: () => void }) {
  return (
    <button className="switchRow" role="switch" aria-checked={value} onClick={toggle}>
      <span>{label}</span>
      <i />
    </button>
  )
}
type RangeProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (v: number) => void
}
export function Numeric({ label, value, min, max, step = 1, unit = '', onChange }: RangeProps) {
  const [draft, set] = useState<string | null>(null)
  const precision = step < 0.1 ? 2 : step < 1 ? 1 : 0
  const commit = () => {
    if (draft !== null && draft.trim() && Number.isFinite(+draft)) onChange(clamp(+draft, min, max))
    set(null)
  }
  return (
    <span className="num">
      <input
        aria-label={label}
        value={draft ?? Number(value.toFixed(precision))}
        inputMode="decimal"
        onChange={(e) => set(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') {
            set(null)
            e.stopPropagation()
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            set(null)
            onChange(clamp(value + (e.key === 'ArrowUp' ? step : -step), min, max))
          }
        }}
      />
      {unit && <small>{unit}</small>}
    </span>
  )
}
export function Slider(props: RangeProps) {
  const { label, value, min, max, step = 1, onChange } = props
  return (
    <div className="slider">
      <span>{label}</span>
      <input
        type="range"
        aria-label={label + '滑块'}
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={begin}
        onPointerUp={() => finish()}
        onLostPointerCapture={() => finish()}
        onPointerCancel={() => finish(true)}
        onBlur={() => finish()}
        onChange={(e) => onChange(+e.target.value)}
        style={{ backgroundSize: ((value - min) / (max - min)) * 100 + '% 100%' }}
      />
      <Numeric {...props} />
    </div>
  )
}
