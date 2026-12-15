import { distance, rad, span, type Project } from '../model/project'
import { length, mapHeight as h, mapWidth as w, short, type Plan } from './plan'

function Stage() {
  return (
    <g>
      <path d="M-8 -7 H8 V0 H5 Q0 2.7 -5 0 H-8Z" fill="#edf1f4" stroke="#586979" strokeWidth=".06" />
      <path d="M-7 -6H-5M-4 -6H4M5 -6H7" stroke="#617588" strokeWidth=".25" />
      <path d="M-8 0H8" stroke="#788d97" strokeWidth=".06" strokeDasharray=".15 .15" />
      <text y="-3.1" textAnchor="middle" fontSize=".84" fontWeight="600" fill="#415366">
        主舞台
      </text>
    </g>
  )
}

type Props = { project: Project; layout: Plan; page: number }

export function PlanMap({ project, layout, page }: Props) {
  const { x, z, scale, step, cameras } = layout
  const { floor, unit } = project
  const interval = step * scale
  const grid = 'map-grid-' + page

  return (
    <svg width={w} height={h} overflow="hidden" fontSize="12">
      <defs>
        <pattern
          id={grid}
          patternUnits="userSpaceOnUse"
          x={x(0)}
          y={z(0)}
          width={interval}
          height={interval}
        >
          <path d={`M${interval} 0H0V${interval}`} stroke="#ced6dc" strokeWidth="1" fill="none" />
        </pattern>
      </defs>
      <rect width={w} height={h} fill="#fbfcfd" />
      {floor && (
        <image
          href={floor.image}
          x={x(floor.x - floor.width / 2)}
          y={z(floor.z - floor.width / (2 * floor.aspect))}
          width={floor.width * scale}
          height={(floor.width * scale) / floor.aspect}
          opacity={floor.opacity}
        />
      )}
      <rect width={w} height={h} fill={`url(#${grid})`} />
      {project.stage && (
        <g transform={`translate(${x(0)} ${z(0)}) scale(${scale})`}>
          <Stage />
        </g>
      )}
      <path d={`M0 ${z(0)}H${w} M${x(0)} 0V${h}`} stroke="#8f9ca8" strokeDasharray="5 4" />
      <circle cx={x(0)} cy={z(0)} r="3" fill="#fff" stroke="#314355" strokeWidth="2" />
      {project.cones &&
        cameras
          .filter((c) => c.cone)
          .map((c) => {
            const radius = (span(c) * scale) / 2
            const depth = c.length * Math.cos(rad(c.pitch)) * scale
            return (
              <g
                key={c.id}
                transform={`translate(${x(c.x)} ${z(c.z)}) rotate(${c.yaw})`}
                stroke={c.color}
              >
                <path
                  d={`M0 0L${-radius} ${-depth}H${radius}Z`}
                  fill={c.color}
                  fillOpacity={c.opacity * 0.42}
                />
                <path d={`M0 0V${-depth}`} strokeDasharray="4 3" />
              </g>
            )
          })}
      {project.measures.map(({ a, b }, i) => (
        <g key={i} fill="#9a5039">
          <line x1={x(a.x)} y1={z(a.z)} x2={x(b.x)} y2={z(b.z)} stroke="#9a5039" strokeWidth="1.4" />
          {[a, b].map((p, j) => (
            <circle key={j} cx={x(p.x)} cy={z(p.z)} r="2.8" />
          ))}
          <text
            x={x((a.x + b.x) / 2)}
            y={z((a.z + b.z) / 2) - 5}
            textAnchor="middle"
            stroke="white"
            strokeWidth="3"
            paintOrder="stroke"
          >
            {length(distance(a, b), unit)} {unit}
          </text>
        </g>
      ))}
      {project.notes.map((p, i) => (
        <text
          key={i}
          x={x(p.x)}
          y={z(p.z)}
          textAnchor={x(p.x) > w / 2 ? 'end' : 'start'}
          stroke="white"
          strokeWidth="4"
          paintOrder="stroke"
        >
          {short(p.text, 21)}
        </text>
      ))}
      {cameras.map((c) => (
        <g key={c.id} transform={`translate(${x(c.x)} ${z(c.z)})`}>
          <g transform={`rotate(${c.yaw})`} stroke="white" strokeWidth="1.3">
            <path d="M-6 -4L-8 -12H8L6 -4Z" fill="#293949" />
            <rect x="-9" y="-5" width="18" height="12" rx="2.5" fill="#293949" />
            <circle r="3" fill={c.color} strokeWidth=".7" />
          </g>
          <text
            y="25"
            textAnchor="middle"
            fontWeight="700"
            paintOrder="stroke"
            stroke="white"
            strokeWidth="4"
          >
            {c.id}
          </text>
        </g>
      ))}
      <rect width={w} height={h} stroke="#a7b4c0" fill="none" strokeWidth="2" />
    </svg>
  )
}
