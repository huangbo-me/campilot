import * as T from 'three'

// Camera lights are self-contained. Releasing a rig never frees another rig's texture.
export function cameraGlow() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')!
  const falloff = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  falloff.addColorStop(0, 'white')
  falloff.addColorStop(0.23, 'rgba(255,255,255,.55)')
  falloff.addColorStop(0.6, 'rgba(255,255,255,.1)')
  falloff.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = falloff
  ctx.fillRect(0, 0, 96, 96)
  const map = new T.CanvasTexture(canvas)
  const opts = { map, transparent: true, depthWrite: false, blending: T.AdditiveBlending }
  const ground = new T.Mesh(new T.PlaneGeometry(4.2, 4.2), new T.MeshBasicMaterial(opts))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = 0.026
  const tally = new T.Sprite(new T.SpriteMaterial({ ...opts, color: 0xff3530, opacity: 0.95 }))
  tally.position.set(0, 0.55, 0.124)
  tally.scale.setScalar(0.66)
  return {
    ground,
    tally,
    update(active: boolean, color: string) {
      ground.material.color.set(active ? '#ffc46b' : color)
      ground.material.opacity = active ? 0.58 : 0.21
    },
  }
}
