import { type Cam, type Unit } from '../model/project'
import { length } from './plan'
import { sheetHeight, sheetWidth } from './PlotSheet'

function csvText(value: string) {
  // Keep names that start with a formula character as text in spreadsheets.
  const text = /^\s*[=+@-]/.test(value) ? "'" + value : value
  return '"' + text.replaceAll('"', '""') + '"'
}

export function rosterFile(cameras: Cam[], unit: Unit) {
  const header = [
    '编号',
    '名称',
    '类型',
    'X (' + unit + ')',
    'Z (' + unit + ')',
    '光心高度 (' + unit + ')',
    '方位 (°)',
    '俯仰 (°)',
    '焦距 (mm)',
  ]
  const rows = cameras.map((c) => [
    c.id,
    csvText(c.name),
    c.kind,
    length(c.x, unit),
    length(c.z, unit),
    length(c.height, unit),
    c.yaw,
    c.pitch,
    c.focal,
  ])
  return new Blob(['\uFEFF', [header, ...rows].map((row) => row.join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
}

export function drawingFile(container: HTMLElement) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const sheets = container.querySelectorAll(':scope > svg')
  svg.setAttribute('width', String(sheetWidth))
  svg.setAttribute('height', String(sheetHeight * sheets.length))
  sheets.forEach((sheet, page) => {
    const copy = sheet.cloneNode(true) as SVGSVGElement
    copy.setAttribute('y', String(page * sheetHeight))
    copy.setAttribute('height', String(sheetHeight))
    svg.append(copy)
  })
  return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' })
}
