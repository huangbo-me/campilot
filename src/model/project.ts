import { z } from 'zod'

export const kinds = ['长焦', '广角', '标头', '游机', 'PTZ', 'POV', '采访', '远端连线', '单机'] as const
export const colors = ['#f4be65', '#69b9ff', '#f47f76', '#67d9c0', '#b094fc']
export const units = ['m', 'cm', 'ft'] as const
const position = z.number().min(-80).max(80)
const point = z.object({ x: position, z: position })
const camera = point.extend({
  id: z.string().regex(/^C[0-9]{2,4}$/),
  name: z.string().max(40),
  kind: z.enum(kinds),
  height: z.number().min(0.6).max(6),
  yaw: z.number().min(0).max(360),
  pitch: z.number().min(-75).max(75),
  focal: z.number().min(12).max(200),
  sensor: z.number().min(5).max(36),
  length: z.number().min(1).max(50),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  visible: z.boolean(),
  opacity: z.number().min(0).max(1),
  cone: z.boolean(),
})
export const schema = z.object({
  version: z.literal(1),
  name: z.string().max(80),
  unit: z.enum(units),
  cameras: z
    .array(camera)
    .max(40)
    .refine((items) => new Set(items.map((c) => c.id)).size === items.length),
  measures: z.array(z.object({ a: point, b: point })),
  notes: z.array(point.extend({ text: z.string().max(80) })),
  stage: z.boolean(),
  grid: z.boolean(),
  cones: z.boolean(),
  labels: z.boolean(),
  seats: z.boolean(),
  light: z.boolean(),
  snap: z.boolean(),
  floor: z
    .object({
      image: z.string().regex(/^data:image\/(png|jpeg|webp);base64,/),
      width: z.number().positive(),
      aspect: z.number().positive(),
      opacity: z.number().min(0).max(1),
      x: position,
      z: position,
    })
    .optional(),
})
export type Project = z.infer<typeof schema>
export type Cam = z.infer<typeof camera>
export type Point = z.infer<typeof point>
export type Kind = Cam['kind']
export type Unit = Project['unit']
export const factor = (u: Unit) => ({ m: 1, cm: 100, ft: 1 / 0.3048 })[u]
export const distance = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.z - q.z)
export const rad = (degrees: number) => (Math.PI * degrees) / 180
export const deg = (radians: number) => (180 * radians) / Math.PI
export const angle = (x: number, z: number) => (deg(Math.atan2(x, -z)) + 360) % 360
export const fov = (cam: Cam) => deg(2 * Math.atan(cam.sensor / (2 * cam.focal)))
export const verticalFov = (cam: Cam) => deg(2 * Math.atan((cam.sensor * 9) / (32 * cam.focal)))
export const span = (cam: Cam) => (cam.sensor * cam.length) / cam.focal
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
