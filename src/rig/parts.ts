import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export const paint = {
  black: 0x13161e,
  body: 0x393f4d,
  trim: 0x596274,
  alloy: 0xb5bfcd,
  rubber: 0x20232b,
  gold: 0xe9ae57,
  glass: 0x122448,
}

// Parts that move together share vertex colours and a single draw call.
export class Parts {
  private pieces: THREE.BufferGeometry[] = []

  private add(geometry: THREE.BufferGeometry, color: number, center: Point) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.translate(...center)
    const rgb = new THREE.Color(color)
    const colors = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)
    for (let i = 0; i < colors.count; i++) colors.setXYZ(i, rgb.r, rgb.g, rgb.b)
    g.setAttribute('color', colors)
    this.pieces.push(g)
  }

  box(center: Point, dimensions: Point, color: number, bevel = 0) {
    const geo = bevel
      ? new RoundedBoxGeometry(...dimensions, 1, bevel)
      : new THREE.BoxGeometry(...dimensions)
    this.add(geo, color, center)
  }

  cylinder(center: Point, radius: number, length: number, color: number, axis: 'x' | 'y' | 'z' = 'y') {
    const geo = new THREE.CylinderGeometry(radius, radius, length, 18)
    if (axis === 'x') geo.rotateZ(Math.PI / 2)
    if (axis === 'z') geo.rotateX(Math.PI / 2)
    this.add(geo, color, center)
  }

  rod(start: Point, end: Point, radius: number, color: number) {
    const a = new THREE.Vector3(...start)
    const b = new THREE.Vector3(...end)
    const geo = new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 7)
    const direction = new THREE.Vector3().subVectors(b, a).normalize()
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction))
    this.add(geo, color, a.lerp(b, 0.5).toArray())
  }

  mesh(unlit = false) {
    const geometry = mergeGeometries(this.pieces)
    const material = unlit
      ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
      : new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x555969, shininess: 28 })
    return new THREE.Mesh(geometry, material)
  }
}
