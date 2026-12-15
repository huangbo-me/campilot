import { Parts, paint as p, type Point } from './parts'

export const headDrop = 0.45

/** The legs have unit height. Scaling them leaves the feet on the floor. */
export function buildSupport(pedestal: boolean) {
  const legs = new Parts()
  if (pedestal) {
    legs.cylinder([0, 0.07, 0], 0.44, 0.14, p.rubber)
    legs.cylinder([0, 0.16, 0], 0.32, 0.06, p.gold)
    legs.cylinder([0, 0.55, 0], 0.098, 0.9, p.alloy)
    legs.cylinder([0, 0.37, 0], 0.14, 0.48, p.body)
    legs.cylinder([0, 0.64, 0], 0.15, 0.07, p.trim)
  } else {
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3
      const x = Math.sin(angle),
        z = -Math.cos(angle)
      const at = (d: number, y: number, side = 0): Point => [x * d + z * side, y, z * d - x * side]
      legs.rod(at(0.6, 0.04), at(0.33, 0.55), 0.045, p.alloy)
      legs.rod(at(0.37, 0.47), at(0.11, 1), 0.058, p.rubber)
      legs.rod(at(0.37, 0.47, 0.049), at(0.11, 1, 0.049), 0.021, p.trim)
      legs.rod(at(0.38, 0.45), at(0.345, 0.52), 0.072, p.body)
      legs.rod(at(0.373, 0.466), at(0.365, 0.482), 0.074, p.gold)
      legs.rod(at(0.56, 0.11), at(0, 0.21), 0.018, p.trim)
      legs.rod(at(0.613, 0.042), at(0.55, 0.13), 0.062, p.rubber)
      legs.cylinder(at(0.615, 0.025), 0.084, 0.05, p.black)
    }
    legs.cylinder([0, 0.21, 0], 0.065, 0.045, p.trim)
  }
  return legs.mesh()
}

export function buildHead(ptz: boolean) {
  const head = new Parts()
  head.cylinder([0, -0.434, 0], 0.19, 0.06, p.trim)
  head.cylinder([0, -0.392, 0], 0.18, 0.039, p.gold)
  head.cylinder([0, -0.336, 0], ptz ? 0.37 : 0.18, 0.099, p.rubber)
  if (ptz) {
    for (const side of [-1, 1]) {
      head.box([side * 0.327, -0.157, 0], [0.105, 0.393, 0.305], p.trim, 0.048)
      head.cylinder([side * 0.345, 0, 0], 0.146, 0.11, p.body, 'x')
      head.cylinder([side * 0.4, 0, 0], 0.092, 0.018, p.gold, 'x')
    }
  } else {
    head.box([0, -0.25, 0.104], [0.36, 0.132, 0.62], p.trim, 0.028)
    head.cylinder([0, -0.267, 0.1], 0.113, 0.422, p.body, 'x')
    head.cylinder([0, -0.267, 0.1], 0.066, 0.456, p.gold, 'x')
    head.rod([0.19, -0.256, 0.096], [0.397, -0.431, 0.78], 0.023, p.alloy)
    head.rod([0.397, -0.431, 0.78], [0.448, -0.477, 0.965], 0.041, p.rubber)
  }
  return head.mesh()
}
