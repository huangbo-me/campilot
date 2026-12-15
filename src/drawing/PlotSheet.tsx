import { type Project } from '../model/project'
import { PlanMap } from './PlanMap'
import { length, short, type Plan } from './plan'

export const sheetWidth = 1160
export const sheetHeight = 788
export const rowsPerSheet = 12

type Props = { project: Project; layout: Plan; page: number; pages: number }

function Roster({ project, layout, page }: Props) {
  const unit = project.unit
  const rows = layout.cameras.slice(page * rowsPerSheet, (page + 1) * rowsPerSheet)
  const columns = [
    ['编号', 14],
    ['机位', 76],
    ['X', 220],
    ['Z', 272],
    ['高度', 328],
    ['方位', 380],
    ['俯仰', 434],
    ['焦距', 486],
  ] as const
  return (
    <g fontSize="13">
      <rect width="496" height="38" fill="#253443" />
      {columns.map(([label, dx], i) => (
        <text key={label} x={dx} y="24" textAnchor={i < 2 ? 'start' : 'end'} fill="white">
          {label}
        </text>
      ))}
      {rows.map((c, index) => {
        const values = [
          length(c.x, unit),
          length(c.z, unit),
          length(c.height, unit),
          +c.yaw.toFixed(1) + '°',
          +c.pitch.toFixed(1) + '°',
          +c.focal.toFixed(1),
        ]
        return (
          <g key={c.id} transform={`translate(0 ${38 + index * 41.5})`}>
            <rect width="496" height="41.5" fill={index % 2 ? '#f2f5f7' : '#fff'} />
            <rect x="0" y="10" width="4" height="21" fill={c.color} />
            <text x="14" y="25" fontWeight="700">
              {c.id}
            </text>
            <text x="76" y="17" fontWeight="600">
              {short(c.name || c.kind, 7)}
            </text>
            <text x="76" y="33" fontSize="11" fill="#5b6877">
              {c.kind}
            </text>
            {values.map((value, i) => (
              <text key={i} x={columns[i + 2][1]} y="25" textAnchor="end">
                {value}
              </text>
            ))}
          </g>
        )
      })}
      {!rows.length && (
        <text x="248" y="86" textAnchor="middle" fill="#65717d">
          无可见机位
        </text>
      )}
      <rect width="496" height="536" fill="none" stroke="#b7c1c9" />
    </g>
  )
}

export function PlotSheet(props: Props) {
  const { project, layout, page, pages } = props
  const bar = layout.scale * layout.step * 3
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${sheetWidth} ${sheetHeight}`}
      fontFamily="Arial, PingFang SC, Microsoft YaHei, sans-serif"
      fill="#21303f"
      fontSize="14"
      role="img"
      aria-label={project.name + ' 机位布置图 ' + (page + 1)}
    >
      <rect width={sheetWidth} height={sheetHeight} fill="white" />
      <text x="32" y="52" fontSize="27" fontWeight="700">
        {short(project.name || '未命名项目', 29)}
      </text>
      <text x="1128" y="52" textAnchor="end" letterSpacing="1.5" fontWeight="600">
        CamPlot Studio　 /　 机位布置图
      </text>
      <path d="M32 72H1128" stroke="#273647" strokeWidth="2" />
      <text x="32" y="109" fontSize="17" fontWeight="600">
        01　俯视平面图
      </text>
      <text x="606" y="109" textAnchor="end" fill="#536378">
        每格 {length(layout.step, project.unit)} {project.unit}
      </text>
      <text x="632" y="109" fontSize="17" fontWeight="600">
        02　机位表
      </text>
      <text x="1128" y="109" textAnchor="end" fill="#536378">
        可见 {layout.cameras.length} / 共 {project.cameras.length} 台
      </text>
      <g transform="translate(32 128)">
        <PlanMap {...props} />
      </g>
      <g transform="translate(632 128)">
        <Roster {...props} />
      </g>
      <g transform="translate(32 690)">
        <path
          d={`M0 0V10H${bar}V0M${bar / 3} 5V10 M${(2 * bar) / 3} 5V10`}
          fill="none"
          stroke="#263442"
          strokeWidth="2"
        />
        <text x={bar + 12} y="11">
          {length(layout.step * 3, project.unit)} {project.unit}
        </text>
        <text x="574" y="11" textAnchor="end">
          +X 向右　+Z 向下　0° 朝上 · 顺时针
        </text>
        <text x="600" y="11">
          位置与高度按 {project.unit} 标注，焦距按 mm 标注
        </text>
      </g>
      <path d="M32 723H1128" stroke="#abb8c3" />
      <text x="32" y="758" fill="#506071">
        布机示意图 · 不按比例打印　 /　仅含可见机位，视锥为水平范围示意。现场请复核实测尺寸。
      </text>
      <text x="1128" y="758" textAnchor="end" fontWeight="600">
        {page + 1}　/　{pages}
      </text>
    </svg>
  )
}
