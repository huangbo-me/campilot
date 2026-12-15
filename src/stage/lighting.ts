import * as T from 'three'
import { Fixtures, type Point } from './fixtures'

// The same soft falloff texture supplies the contact patch, lens halos and deck wash.
function falloff() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  const fade = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(0.16, 'rgba(255,255,255,.7)')
  fade.addColorStop(0.42, 'rgba(255,255,255,.29)')
  fade.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = fade
  c.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

export function illumination(stage: T.Group, b: Fixtures) {
  const map = falloff()
  const plane = new T.PlaneGeometry(1, 1)
  const halo = new T.SpriteMaterial({
    map,
    color: 0xcaddff,
    transparent: true,
    opacity: 0.76,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  function flare(pos: Point, size: number) {
    const spark = new T.Sprite(halo)
    spark.position.set(...pos)
    spark.scale.setScalar(size)
    spark.renderOrder = 3
    stage.add(spark)
  }
  function patch(pos: Point, w: number, d: number, color: number, opacity: number) {
    const mesh = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({
        map,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: color === 0 ? T.NormalBlending : T.AdditiveBlending,
      }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.scale.set(w, d, 1)
    mesh.position.set(...pos)
    stage.add(mesh)
  }
  const contacts: T.Matrix4[] = []
  function shadow(x: number, z: number, w: number, d: number) {
    const plane = new T.Matrix4().makeRotationX(-Math.PI / 2)
    plane.scale(new T.Vector3(w, d, 1)).setPosition(x, 0.86, z)
    contacts.push(plane)
  }
  patch([0, 0.012, -3], 27, 12, 0x000000, 0.9)
  patch([0, 0.022, 0.28], 17, 3.2, 0x3966c6, 0.62)
  patch([0, 0.86, -4.24], 14, 3.9, 0x765fff, 0.61)
  patch([0, 0.865, -2.15], 7.1, 4.3, 0x87bcff, 0.72)
  // The crossed shafts fade down their length and toward both silhouette edges.
  const shaft = new T.CylinderGeometry(0.08, 0.57, 1, 24, 10, true)
  const haze = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying float strength;
      void main() {
        vec3 normalV = normalize(normalMatrix * normal);
        vec4 view = modelViewMatrix * vec4(position,1.);
        vec3 eye = isOrthographic ? vec3(0.,0.,1.) : normalize(-view.xyz);
        float edge = max(dot(normalV,eye),0.);
        strength = pow(edge, 3.8) * (0.092 + 0.46 * pow(uv.y, 2.3));
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      varying float strength;
      void main() {
        gl_FragColor = vec4(.52,.69,1.,strength);
        #include <colorspace_fragment>
      }`,
  })
  const up = new T.Vector3(0, 1, 0)
  for (const s of [-1, 1]) {
    shadow(6.3 * s, -3.25, 2.8, 2.8)
    shadow(7.5 * s, -2, 3.1, 8.4)
    for (const x of [2.4, 3.7, 4.8]) {
      shadow(s * x, -1.49 + 1.76 * Math.sqrt(1 - (x / 5.48) ** 2), 1.55, 1.14)
    }
    for (let k = 0; k < 5; k++) {
      const x = s * (0.55 + k * 1.15)
      const from: Point = [x, 6.28, -3.15]
      const to: Point = [x * (k % 2 ? 0.29 : 0.52), 0.86, -2.45 + (k % 2) * 1.35]
      b.box([x, 6.57, -3.22], [0.22, 0.36, 0.25], 0x202c43)
      b.rod([x, 6.54, -3.25], from, 0.16, 0x121933)
      b.rod(from, [x, 6.22, -3.11], 0.127, 0xe9fbff, true)
      flare([x, 6.195, -3.075], 0.95)
      const beam = new T.Mesh(shaft, haze)
      const v = new T.Vector3(...from).sub(new T.Vector3(...to))
      beam.position.set(...to).addScaledVector(v, 0.5)
      beam.scale.y = v.length()
      beam.quaternion.setFromUnitVectors(up, v.normalize())
      stage.add(beam)
      patch(to, 1.95, 1.5, 0x849ffe, 0.73)
    }
    for (const x of [1.38, 2.86, 4.31, 5.6, 6.85]) {
      const z = x > 5 ? -1.58 : -4.33
      shadow(s * x, z, 1.64, 1.42)
      for (const arm of [-1, 1]) b.box([s * x + arm * 0.197, 1.22, z], [0.06, 0.33, 0.17], 0x171e32)
      b.box([s * x, 0.97, z + 0.203], [0.13, 0.04, 0.012], 0x6b8eff, 0, 0, true)
      b.box([s * x, 0.98, z], [0.49, 0.25, 0.39], 0x141b2c)
      b.rod([s * x, 1.13, z], [s * x, 1.45, z + 0.12], 0.165, 0x263045)
      b.rod([s * x, 1.45, z + 0.12], [s * x, 1.48, z + 0.14], 0.115, 0xc8e8ff, true)
      flare([s * x, 1.49, z + 0.19], 0.66)
    }
    for (let i = 0; i < 19; i++) {
      const x = s * (0.16 + i * 0.321)
      b.box([x, 6.965, -3.01], [0.071, 0.062, 0.05], 0xf6f8ff, 0, 0, true)
    }
  }
  const shadows = new T.InstancedMesh(
    plane,
    new T.MeshBasicMaterial({
      map,
      color: 0x02040a,
      opacity: 0.86,
      transparent: true,
      depthWrite: false,
    }),
    contacts.length,
  )
  contacts.forEach((m, i) => shadows.setMatrixAt(i, m))
  shadows.renderOrder = 1
  stage.add(shadows)
}
