import { type Cam, type Project, type Kind, deg, angle, colors } from './project'

export const defaultLens: Record<Kind, number> = {
  长焦: 85,
  广角: 24,
  标头: 50,
  游机: 35,
  PTZ: 50,
  POV: 18,
  采访: 50,
  远端连线: 70,
  单机: 35,
}

export function makeCamera(
  n: number,
  kind: Kind,
  x: number,
  z: number,
  name: string = kind,
  aimX = 0,
  focus = defaultLens[kind],
  color = colors[(n - 1) % colors.length],
): Cam {
  const height = kind === '游机' ? 1.55 : 1.8
  const depth = Math.hypot(aimX - x, z + 2.8)
  return {
    id: 'C' + String(n).padStart(2, '0'),
    kind,
    name,
    x,
    z,
    height,
    yaw: +angle(aimX - x, -z - 2.8).toFixed(1),
    pitch: +deg(Math.atan2(2.65 - height, depth)).toFixed(1),
    focal: focus,
    sensor: 36,
    length: Math.min(28, Math.max(3, Math.round(depth * 10) / 10)),
    color,
    visible: true,
    opacity: 0.28,
    cone: true,
  }
}
export function sample(): Project {
  return {
    version: 1,
    name: '演播厅 A · 十机位导播',
    unit: 'm',
    grid: true,
    cones: true,
    labels: true,
    stage: true,
    seats: false,
    light: false,
    snap: false,
    measures: [],
    notes: [],
    cameras: [
      makeCamera(1, '广角', 0, 12.7, '主机位全景', 0, 32),
      makeCamera(2, '长焦', -5.6, 11.4, '左侧长焦', -2.7, 90),
      makeCamera(3, '长焦', 5.6, 11.4, '右侧长焦', 2.7, 90),
      makeCamera(4, '游机', -8.6, 7.3, '左侧游机', -4.6, 55, colors[2]),
      makeCamera(5, '游机', 8.6, 7.3, '右侧游机', 4.6, 55, colors[1]),
      makeCamera(6, 'PTZ', -9.8, 1.6, '左侧云台', -4.3, 65, colors[1]),
      makeCamera(7, 'PTZ', 9.8, 1.6, '右侧云台', 4.3, 65, colors[2]),
      makeCamera(8, '标头', -3.35, 5.8, '主持人近景', -1.85, 70, colors[1]),
      makeCamera(9, '标头', 3.35, 5.8, '嘉宾近景', 1.85, 70, colors[2]),
      makeCamera(10, 'POV', 0, 2.1, '舞台低机位', 0, 28, colors[3]),
    ].map((c) => (c.id === 'C10' ? { ...c, height: 0.85, pitch: 18 } : c)),
  }
}
