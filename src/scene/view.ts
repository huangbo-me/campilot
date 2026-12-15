import * as T from 'three'
import { clamp, rad, verticalFov, type Cam, type Point, type Project } from '../model/project'
import type { View } from '../store/editor'

export function lensCamera(cam: Cam) {
  const camera = new T.PerspectiveCamera(verticalFov(cam), 16 / 9, 0.08, 300)
  camera.position.set(cam.x, cam.height, cam.z)
  camera.rotation.set(rad(cam.pitch), -rad(cam.yaw), 0, 'YXZ')
  return camera
}
export class Observer {
  readonly pivot = new T.Vector3()
  readonly perspective = new T.PerspectiveCamera(36, 1, 0.1, 600)
  readonly orthographic = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 600)
  camera: T.OrthographicCamera | T.PerspectiveCamera = this.perspective
  width = 1
  height = 1
  zoom = 1
  adjusted = false
  azimuth = 0
  elevation = 0.56
  radius = 33
  scale = 25
  fit(p: Project, view: View) {
    this.zoom = 1
    this.adjusted = false
    this.camera = view === '自由视角' ? this.perspective : this.orthographic
    this.azimuth = view === '等轴测' ? Math.PI / 4 : 0
    this.elevation = {
      自由视角: this.height < 410 ? 0.36 : 0.555,
      等轴测: Math.asin(1 / Math.sqrt(3)),
      俯视: Math.PI / 2 - 0.00001,
      正视: 0.00001,
    }[view]
    const box = new T.Box3()
    const add = (x: number, y: number, z: number) => box.expandByPoint(new T.Vector3(x, y, z))
    if (p.stage) {
      add(-8.2, 0, -7)
      add(8.2, 7.7, 1.4)
    }
    for (const c of p.cameras) {
      if (!c.visible) continue
      add(c.x - 0.94, 0, c.z - 0.92)
      add(c.x + 0.94, c.height + 0.75, c.z + 0.92)
    }
    if (p.floor) {
      const { x, z, width, aspect } = p.floor
      add(x - width / 2, 0, z - width / 2 / aspect)
      add(x + width / 2, 0, z + width / 2 / aspect)
    }
    if (box.isEmpty()) {
      add(-10, 0, -8)
      add(10, 4, 12)
    }
    box.getCenter(this.pivot)
    this.pivot.y = view === '自由视角' ? (this.height < 410 ? 2.45 : 2) : this.pivot.y
    const size = box.getSize(new T.Vector3()),
      ratio = this.width / this.height
    const usableHeight = Math.max(0.53, 1 - (this.height < 410 ? 110 : 171) / this.height)
    const wide = this.width > 550
    const v = size.z * Math.sin(this.elevation) + size.y * Math.cos(this.elevation)
    if (view === '自由视角') {
      this.radius =
        Math.max((size.x + 0.8) / ratio / (wide ? 0.91 : 0.92), v / usableHeight) * 1.43 + size.z * 0.22
    } else {
      const span = view === '等轴测' ? (size.x + size.z) * 0.71 : size.x
      this.scale = Math.max(
        (span + 1) / ratio / 0.92,
        Math.max(view === '等轴测' ? v + 4 : v, 5) / usableHeight,
      )
      this.radius = 210
    }
    this.update()
  }
  update() {
    const a = this.azimuth,
      e = this.elevation,
      k = this.width / this.height
    const c = this.camera
    if (c instanceof T.PerspectiveCamera) c.aspect = k
    else {
      const h = this.scale / 2
      c.top = h
      c.bottom = -h
      c.left = -h * k
      c.right = h * k
    }
    c.position
      .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
      .multiplyScalar(this.radius)
      .add(this.pivot)
    c.lookAt(this.pivot)
    c.zoom = this.zoom
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
  }
  orbit(dx: number, dy: number) {
    this.adjusted = true
    if (this.camera === this.orthographic) {
      this.camera = this.perspective
      this.radius = this.scale / (2 * Math.tan(rad(this.perspective.fov / 2)))
    }
    this.azimuth -= dx * 0.007
    this.elevation = clamp(this.elevation + dy * 0.006, 0.025, Math.PI / 2 - 0.001)
    this.update()
  }
  pan(dx: number, dy: number) {
    this.adjusted = true
    const k =
      (this.camera === this.orthographic ? this.scale : 2 * this.radius * Math.tan(rad(18))) /
      this.zoom /
      this.height
    const axis = new T.Vector3()
    this.pivot.addScaledVector(axis.setFromMatrixColumn(this.camera.matrixWorld, 0), -dx * k)
    this.pivot.addScaledVector(axis.setFromMatrixColumn(this.camera.matrixWorld, 1), dy * k)
    this.update()
  }
  zoomBy(factor: number) {
    this.adjusted = true
    this.zoom = clamp(this.zoom * factor, 0.15, 8)
    this.update()
  }
  ground(mouse: T.Vector2, y = 0): Point | null {
    const ray = new T.Raycaster()
    ray.setFromCamera(mouse, this.camera)
    const point = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -y), new T.Vector3())
    if (!point || Math.abs(point.x) > 80 || Math.abs(point.z) > 80) return null
    return { x: point.x, z: point.z }
  }
  project(x: number, y: number, z: number) {
    const v = new T.Vector3(x, y, z).project(this.camera)
    return {
      x: ((v.x + 1) * this.width) / 2,
      y: ((1 - v.y) * this.height) / 2,
      show: v.z < 1 && v.z > -1,
    }
  }
}
