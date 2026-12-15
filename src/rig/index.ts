import { Group } from 'three'
import { buildCamera } from './camera'
import { buildHead, buildSupport, headDrop } from './stand'

/** Ground anchor at root, optical centre at aim. Camera faces local -Z. */
export function createRig(kind: string) {
  const root = new Group()
  const aim = new Group()
  const ptz = kind === 'PTZ' || kind === '远端连线'
  const support = buildSupport(ptz || kind === 'POV')
  const head = buildHead(ptz)

  aim.add(...buildCamera(kind))
  root.add(aim, head, support)

  function setHeight(h: number) {
    aim.position.y = h
    head.position.y = h
    support.scale.y = h - headDrop
  }

  setHeight(1.6)
  return { root, aim, setHeight }
}
