import * as T from 'three'
import { Fixtures } from './fixtures'

export function deck(stage: T.Group, b: Fixtures) {
  // The main deck and curved downstage apron share a finished height of 85 cm.
  b.box([0, 0.38, -3.9], [16, 0.76, 6.2], 0x171f31)
  b.box([0, 0.805, -3.9], [16.04, 0.09, 6.22], 0x495473)
  b.box([0, 0.785, -0.78], [16.04, 0.034, 0.024], 0xd2e8ff, 0, 0, true)
  b.box([0, 0.23, -0.78], [16, 0.045, 0.024], 0x3a4565)
  for (const s of [-1, 1]) {
    b.box([8.035 * s, 0.79, -3.9], [0.025, 0.038, 6.21], 0x93b6ff, 0, 0, true)
    for (let x = 1; x <= 7; x++) {
      b.box([s * x, 0.852, -3.9], [0.009, 0.002, 6.17], 0x293047)
    }
  }
  for (let i = 0; i < 6; i++) b.box([0, 0.852, -1 - i], [15.97, 0.002, 0.011], 0x2b354e)

  function apron(y: number, height: number, radius: number, color: number, lit = false) {
    const material = lit
      ? new T.MeshBasicMaterial({ color })
      : new T.MeshStandardMaterial({ color, roughness: 0.52, metalness: 0.27 })
    const mesh = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 72), material)
    mesh.scale.set(5.48 * radius, height, 1.76 * radius)
    mesh.position.set(0, y, -1.1)
    stage.add(mesh)
  }
  apron(0.39, 0.78, 1, 0x242d43)
  apron(0.12, 0.085, 1.004, 0x111729)
  apron(0.76, 0.05, 1.007, 0xa4cdff, true)
  apron(0.82, 0.075, 1.009, 0x546384)
  // Four inset stairs at the audience-facing side.
  for (let i = 0; i < 4; i++) {
    const y = (i + 1) * 0.17,
      front = 1.39 - i * 0.245
    b.box([0, y / 2, front - 0.17], [3.2, y, 0.34], 0x28334e)
    b.box([0, y - 0.018, front - 0.135], [3.22, 0.035, 0.29], 0x7c8dac)
    b.box([0, y - 0.015, front + 0.015], [3.2, 0.014, 0.015], 0xc9daff, 0, 0, true)
  }
  for (const side of [-1, 1]) {
    for (const x of [2.4, 3.7, 4.8]) {
      const z = -1.1 + 1.76 * Math.sqrt(1 - (x / 5.48) ** 2) - 0.39
      b.box([x * side, 1, z], [0.55, 0.28, 0.33], 0x151b2a, (-side * x) / 13, 0.24)
      b.box(
        [x * side - 0.155 * Math.sin((side * x) / 13), 0.97, z + 0.155 * Math.cos(x / 13)],
        [0.5, 0.2, 0.022],
        0x344053,
        (-side * x) / 13,
        0.24,
      )
    }
  }
}
