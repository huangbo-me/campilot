import * as T from 'three'
import { createRig } from '../rig'
import { rad, type Project, type Cam } from '../model/project'
import { dispose } from './environment'
import { cameraGlow } from './accents'
import { frustum } from './frustum'

function build(c: Cam) {
  const { root, aim, setHeight } = createRig(c.kind)
  const cone = frustum()
  const disc = new T.Mesh(
    new T.CircleGeometry(0.8, 48),
    new T.MeshBasicMaterial({ color: 0x030710, transparent: true, opacity: 0.56, depthWrite: false }),
  )
  const ring = new T.Mesh(
    new T.RingGeometry(0.77, 0.82, 60),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  )
  ring.rotation.x = disc.rotation.x = -Math.PI / 2
  ring.position.y = 0.023
  disc.position.y = 0.019
  const body = aim.children.slice()
  const head = root.children.slice()
  const glow = cameraGlow()
  root.add(disc, ring, glow.ground)
  aim.add(cone.group)
  if (!['POV', 'PTZ', '远端连线'].includes(c.kind)) aim.add(glow.tally)
  function sync(cam: Cam, active: boolean, cones: boolean) {
    root.visible = cam.visible
    root.position.set(cam.x, 0, cam.z)
    root.rotation.y = -rad(cam.yaw)
    aim.rotation.x = rad(cam.pitch)
    setHeight(cam.height)
    cone.group.visible = cones && cam.cone
    glow.update(active, cam.color)
    cone.update(cam, active)
    ring.material.color.set(active ? '#ffcf7f' : cam.color)
    ring.material.opacity = active ? 1 : 0.64
    disc.material.color.set(active ? '#af7226' : '#080d16')
    disc.material.opacity = active ? 0.5 : 0.55
    root.updateMatrixWorld(true)
  }
  return { root, aim, sync, kind: c.kind, meshes: [...body, ...head.filter((v) => v !== aim)] }
}
export function ensemble(scene: T.Scene) {
  const models = new Map<string, ReturnType<typeof build>>()
  const ray = new T.Raycaster()
  function sync(p: Project, id: string | null) {
    for (const [key, m] of models)
      if (!p.cameras.some((c) => c.id === key && c.kind === m.kind)) {
        scene.remove(m.root)
        dispose(m.root)
        models.delete(key)
      }
    for (const c of p.cameras) {
      if (!models.has(c.id)) {
        const rig = build(c)
        models.set(c.id, rig)
        scene.add(rig.root)
      }
      models.get(c.id)!.sync(c, c.id === id, p.cones)
    }
  }
  function hit(point: T.Vector2, cam: T.Camera) {
    ray.setFromCamera(point, cam)
    let best = Infinity,
      selected: string | null = null
    for (const [id, m] of models)
      if (m.root.visible) {
        const contact = ray.intersectObjects(m.meshes, true)[0]
        if (contact && contact.distance < best) {
          selected = id
          best = contact.distance
        }
      }
    return selected
  }
  return {
    sync,
    hit,
    preview(enabled: boolean) {
      for (const model of models.values()) model.root.visible = !enabled
    },
  }
}
