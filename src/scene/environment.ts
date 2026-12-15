import * as T from 'three'
import { createStage } from '../stage'
import type { Project } from '../model/project'

export function dispose(root: T.Object3D) {
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Sprite) {
      if (o instanceof T.InstancedMesh) o.dispose()
      if (!(o instanceof T.Sprite)) o.geometry.dispose()
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
        mat.map?.dispose()
        mat.dispose()
      }
    }
  })
}

function createSeats() {
  const geo = new T.BoxGeometry(0.48, 0.095, 0.46)
  const mesh = new T.InstancedMesh(
    geo,
    new T.MeshStandardMaterial({ color: '#48516a', metalness: 0.16 }),
    400,
  )
  const chair = new T.Object3D()
  let i = 0
  for (const side of [-1, 1])
    for (let row = 0; row < 10; row++)
      for (let col = 0; col < 10; col++) {
        const x = side * (1.25 + col * 0.69),
          z = 2.7 + row * 0.87
        chair.position.set(x, 0.42, z)
        chair.rotation.x = 0
        chair.updateMatrix()
        mesh.setMatrixAt(i++, chair.matrix)
        chair.position.set(x, 0.65, z + 0.21)
        chair.rotation.x = 1.42
        chair.updateMatrix()
        mesh.setMatrixAt(i++, chair.matrix)
      }
  return mesh
}

function createFloor() {
  const mat = new T.ShaderMaterial({
    uniforms: { grid: { value: 1 }, light: { value: 0 } },
    vertexShader: `varying vec3 pos;
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`,
    fragmentShader: `
    varying vec3 pos;
    uniform float grid,light;
    float stroke(vec2 p){
      vec2 cells=abs(fract(p+.5)-.5)/max(fwidth(p),vec2(.00001));
      return 1.-min(min(cells.x,cells.y),1.);
    }
    void main(){
      vec2 p=pos.xz;
      float d=length((p-vec2(0.,3.))*vec2(.9,1.));
      float intensity=exp(-d*d*.0048);
      float blue=exp(-pow(length((p-vec2(0.,-.6))*vec2(.63,1.)),2.)*.046);
      vec3 base=vec3(.0041,.0068,.013)+intensity*vec3(.024,.03,.049)+blue*vec3(.032,.069,.17);
      float lines=stroke(p)*.008+stroke(p/5.)*.011;
      float fade=1.-smoothstep(14.,40.,d);
      base+=grid*lines*fade*vec3(.63,.8,1.);
      vec3 paper=vec3(.83,.825,.8)-grid*lines*fade*6.;
      gl_FragColor=vec4(mix(base,paper,light),1.);
      #include <colorspace_fragment>
    }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(480, 480), mat)
  plane.rotation.x = -Math.PI / 2
  return plane
}

export function createEnvironment(scene: T.Scene, render: () => void) {
  const floor = createFloor(),
    stage = createStage(),
    chairs = createSeats()
  const key = new T.DirectionalLight(0xfff5ed, 2.1),
    rim = new T.DirectionalLight(0x93baff, 2.4)
  key.position.set(-7, 12, 6)
  rim.position.set(4, 6, -9)
  const plan = new T.Mesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  )
  plan.rotation.x = -Math.PI / 2
  plan.renderOrder = -2
  scene.add(stage, chairs, key, rim, new T.HemisphereLight(0xe0eaff, 0x96a2bc, 1.7), floor, plan)
  let source = ''
  return (p: Project, preview = false) => {
    stage.visible = p.stage
    chairs.visible = p.seats
    const paper = p.light && !preview
    scene.background = new T.Color(paper ? 0xf2f1ec : 0x10151f)
    floor.material.uniforms.grid.value = Number(p.grid && !preview)
    floor.material.uniforms.light.value = Number(paper)
    const map = p.floor
    plan.visible = Boolean(map) && !preview
    if ((map?.image ?? '') !== source) {
      source = map?.image ?? ''
      plan.material.map?.dispose()
      plan.material.map = source ? new T.TextureLoader().load(source, render) : null
      if (plan.material.map) plan.material.map.colorSpace = T.SRGBColorSpace
      plan.material.needsUpdate = true
    }
    if (map) {
      plan.scale.set(map.width, map.width / map.aspect, 1)
      plan.position.set(map.x, 0.004, map.z)
      plan.material.opacity = map.opacity
    }
  }
}
