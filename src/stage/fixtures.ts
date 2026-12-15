import * as T from 'three'

export type Point = [number, number, number]
const up = new T.Vector3(0, 1, 0)
const steel = 0x78869b

// Group the many frame members and fixtures by geometry instead of drawing each separately.
export class Fixtures {
  private batches = new Map<
    string,
    { geometry: T.BufferGeometry; material: T.Material; items: { matrix: T.Matrix4; color: T.Color }[] }
  >()
  private solid = new T.MeshStandardMaterial({ metalness: 0.34, roughness: 0.47 })
  private lit = new T.MeshBasicMaterial({ toneMapped: false })
  private cube = new T.BoxGeometry()
  private tube = new T.CylinderGeometry(1, 1, 1, 8)
  private lamp = new T.CylinderGeometry(1, 1, 1, 16)

  private add(geometry: T.BufferGeometry, material: T.Material, color: number, matrix: T.Matrix4) {
    const key = geometry.uuid + material.uuid
    const batch = this.batches.get(key) ?? { geometry, material, items: [] }
    batch.items.push({ matrix, color: new T.Color(color) })
    this.batches.set(key, batch)
  }

  box(pos: Point, size: Point, color: number, yaw = 0, pitch = 0, bright = false) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
    this.add(
      this.cube,
      bright ? this.lit : this.solid,
      color,
      new T.Matrix4().compose(new T.Vector3(...pos), q, new T.Vector3(...size)),
    )
  }

  rod(from: Point, to: Point, radius: number, color = steel, bright = false) {
    const p = new T.Vector3(...from),
      v = new T.Vector3(...to).sub(p)
    const size = new T.Vector3(radius, v.length(), radius)
    const mid = p.addScaledVector(v, 0.5)
    const q = new T.Quaternion().setFromUnitVectors(up, v.normalize())
    this.add(
      radius < 0.075 ? this.tube : this.lamp,
      bright ? this.lit : this.solid,
      color,
      new T.Matrix4().compose(mid, q, size),
    )
  }

  attach(parent: T.Group) {
    for (const { geometry, material, items } of this.batches.values()) {
      const mesh = new T.InstancedMesh(geometry, material, items.length)
      items.forEach(({ matrix, color }, index) => {
        mesh.setMatrixAt(index, matrix)
        mesh.setColorAt(index, color)
      })
      parent.add(mesh)
    }
  }
}

function truss(b: Fixtures, start: Point, axis: 0 | 1 | 2, length: number, width = 0.42) {
  const n = Math.ceil(length / (width * 1.2))
  function vertex(idx: number, edge: number): Point {
    const v: Point = [...start]
    v[axis] += (idx * length) / n
    v[(axis + 1) % 3] += width * (edge === 1 || edge === 2 ? 0.5 : -0.5)
    v[(axis + 2) % 3] += width * (edge >= 2 ? 0.5 : -0.5)
    return v
  }
  for (let e = 0; e < 4; e++) {
    const next = (e + 1) % 4
    b.rod(vertex(0, e), vertex(n, e), 0.036, 0xa8b9cf)
    for (let i = 0; i < n; i++) {
      const corners = i % 2 ? [next, e] : [e, next]
      b.rod(vertex(i, corners[0]), vertex(i + 1, corners[1]), 0.018)
      if (i % 4 === 0) b.rod(vertex(i, e), vertex(i, next), 0.023)
    }
    b.rod(vertex(n, e), vertex(n, next), 0.023)
  }
}

export function rigging(b: Fixtures) {
  truss(b, [-6.3, 7.2, -5.97], 0, 12.6, 0.48)
  truss(b, [-6.3, 6.98, -3.25], 0, 12.6, 0.45)
  for (const side of [-1, 1]) {
    const x = side * 6.3
    truss(b, [x, 0.85, -5.97], 1, 6.87, 0.48)
    truss(b, [x, 0.85, -3.25], 1, 6.35, 0.38)
    truss(b, [x, 6.98, -5.97], 2, 2.72)
    truss(b, [side * 7.94, 0.85, -5.97], 1, 5.68, 0.31)
    truss(b, [Math.min(x, side * 7.94), 6.35, -5.97], 0, 1.64, 0.32)
    b.box([x, 1.05, -3.25], [0.63, 0.4, 0.63], 0x171b24)
    b.box([x, 6.51, -3.21], [0.04, 0.44, 0.04], 0x536075)
    // Suspended line arrays with slightly curved lower cabinets.
    for (let i = 0; i < 8; i++) {
      const z = -3.22 + i * i * 0.006
      b.box([x, 6.2 - i * 0.278, z], [0.68, 0.26, 0.57], 0x101526, 0, i * 0.04)
      b.box([x, 6.2 - i * 0.278, z + 0.28], [0.62, 0.21, 0.035], 0x252a34, 0, i * 0.04)
    }
    for (const z of [-1.0, -2.3, -4.1]) {
      b.box([side * 7.5, 1.25, z], [0.9, 0.8, 0.85], 0x131726)
      b.box([side * 7.5, 1.25, z + 0.43], [0.83, 0.72, 0.02], 0x303447)
      b.rod([side * 7.5, 1.25, z + 0.44], [side * 7.5, 1.25, z + 0.46], 0.307, 0x0d1624)
      b.rod([side * 7.5, 1.25, z + 0.46], [side * 7.5, 1.25, z + 0.48], 0.264, 0x1a2331)
      b.rod([side * 7.5, 1.25, z + 0.48], [side * 7.5, 1.25, z + 0.49], 0.12, 0x0c1120)
      b.box([side * 7.5, 1.654, z], [0.24, 0.015, 0.09], 0x0b0d15)
    }
  }
}
