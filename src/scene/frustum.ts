import * as T from 'three'
import { span, type Cam } from '../model/project'

export function frustum() {
  const group = new T.Group()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, 0, 0, -1, -1, -1, 1, -1, -1, 1, 1, -1, -1, 1, -1], 3),
  )
  geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 1, 4, 3, 1, 3, 2])
  const fill = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { color: { value: new T.Color() }, strength: { value: 1 } },
      vertexShader: `varying float t;
    void main(){ t=-position.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying float t;
    uniform vec3 color;uniform float strength;
    void main(){gl_FragColor=vec4(color,strength*(.014+.986*pow(max(0.,1.-t),3.4)));
    #include <colorspace_fragment>
    }`,
    }),
  )
  const line = new T.LineSegments(
    new T.EdgesGeometry(geometry),
    new T.LineBasicMaterial({ transparent: true, depthWrite: false }),
  )
  group.add(fill, line)
  return {
    group,
    update(c: Cam, active: boolean) {
      const w = span(c) / 2
      group.scale.set(w, (w * 9) / 16, c.length)
      fill.material.uniforms.color.value.set(c.color)
      fill.material.uniforms.strength.value = c.opacity * (active ? 1.8 : 1.32)
      line.material.color.set(c.color)
      line.material.opacity = c.opacity * (active ? 1.48 : 0.78)
    },
  }
}
