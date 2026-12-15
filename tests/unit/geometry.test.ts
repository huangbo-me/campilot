import { expect, test } from 'vitest'
import { Vector3 } from 'three'
import { angle, deg, distance, factor, fov, rad, span, verticalFov } from '../../src/model/project'
import { makeCamera, sample } from '../../src/model/sample'
import { lensCamera } from '../../src/scene/view'
import { plan } from '../../src/drawing/plan'
import { pack, unpack } from '../../src/model/files'

test('coverage of a 60 degree lens at 10 m, and camera projection', () => {
  const cam = makeCamera(1, '广角', 0, 10)
  cam.focal = cam.sensor / (2 * Math.tan(rad(30)))
  cam.length = 10
  expect(fov(cam)).toBeCloseTo(60)
  expect(span(cam)).toBeCloseTo(11.547)
  expect((span(cam) * 9) / 16).toBeCloseTo(6.495)
  const camera = lensCamera(cam)
  expect(camera.fov).toBeCloseTo(verticalFov(cam))
  expect(camera.fov).toBeCloseTo(deg(2 * Math.atan(6.49519 / 20)))
  expect(span({ ...cam, focal: cam.focal * 2 })).toBeCloseTo(span(cam) / 2)
})
test('azimuth agrees with actual three camera direction', () => {
  for (const [x, z, expected] of [
    [0, -1, 0],
    [1, 0, 90],
    [0, 1, 180],
    [-1, 0, 270],
  ]) {
    const yaw = angle(x, z)
    expect(yaw).toBe(expected)
    const vector = lensCamera({ ...sample().cameras[0], yaw, pitch: 0 }).getWorldDirection(new Vector3())
    expect(vector.x).toBeCloseTo(x)
    expect(vector.z).toBeCloseTo(z)
  }
})
test('print coordinates preserve distance, hidden cameras excluded', () => {
  const p = sample()
  p.cameras[0].visible = false
  const layout = plan(p)
  expect(layout.cameras.length).toBe(9)
  expect(layout.x(4) - layout.x(1)).toBeCloseTo(layout.scale * 3)
  expect(layout.z(4) - layout.z(1)).toBeCloseTo(layout.scale * 3)
  expect(distance({ x: 1, z: 1 }, { x: 4, z: 5 })).toBe(5)
  expect(factor('ft') * 0.3048).toBeCloseTo(1)
})
test('portable project preserves measurements and image, rejects bad input and duplicate ids', () => {
  const p = sample()
  p.floor = { image: 'data:image/png;base64,abc', width: 24, aspect: 2, x: 0, z: 1, opacity: 0.5 }
  p.notes.push({ x: 0, z: 1, text: '中心线' })
  p.measures.push({ a: { x: 2, z: 1 }, b: { x: 3, z: 2 } })
  expect(unpack(pack(p))).toEqual(p)
  expect(() => unpack(new Uint8Array([1, 2]))).toThrow()
  expect(() => pack({ ...p, cameras: [p.cameras[1], p.cameras[1]] })).toThrow()
})
