import { Parts, paint as p } from './parts'

function lens(body: Parts, lights: Parts, front: number, r: number) {
  const tube = -front
  body.cylinder([0, 0, front / 2], r * 0.81, tube, p.black, 'z')
  body.cylinder([0, 0, front * 0.5], r * 0.91, tube * 0.31, p.trim, 'z')
  body.cylinder([0, 0, front * 0.29], r * 0.96, 0.039, p.gold, 'z')
  body.cylinder([0, 0, front + 0.05], r, 0.1, p.rubber, 'z')
  body.cylinder([0, 0, front], r * 0.93, 0.014, p.gold, 'z')
  body.cylinder([0, 0, front - 0.01], r * 0.825, 0.014, p.black, 'z')
  lights.cylinder([0, 0, front - 0.02], r * 0.725, 0.012, 0x355ba3, 'z')
  lights.cylinder([0, 0, front - 0.03], r * 0.62, 0.01, p.glass, 'z')
  lights.cylinder([r * 0.21, r * 0.23, front - 0.038], r * 0.18, 0.009, 0x95dbff, 'z')
}

function broadcastBody(body: Parts, lights: Parts, kind: string) {
  const long = kind === '长焦'
  const wide = kind === '广角'
  const portable = kind === '游机' || kind === '采访'
  const end = portable ? 0.48 : 0.652
  const length = long ? 0.76 : wide ? 0.389 : portable ? 0.31 : 0.515
  const radius = wide ? 0.263 : long ? 0.233 : 0.207
  body.box([0, 0.01, end / 2], [0.571, 0.467, end + 0.04], p.body, 0.056)
  body.box([0, 0, end], [0.505, 0.39, 0.166], p.rubber, 0.045)
  body.box([0, 0, 0], [0.607, 0.476, 0.087], p.trim, 0.025)
  for (const side of [-1, 1]) {
    body.box([side * 0.289, 0.016, 0.233], [0.047, 0.33, 0.34], p.black, 0.019)
    body.box([side * 0.317, 0.052, 0.23], [0.014, 0.11, 0.208], p.alloy)
    body.cylinder([side * 0.316, -0.062, 0.34], 0.043, 0.018, p.gold, 'x')
  }
  for (let i = -2; i <= 2; i++) body.box([0.064 * i, -0.028, end + 0.085], [0.031, 0.188, 0.022], p.trim)
  if (long) {
    body.box([0, 0, -0.3], [0.469, 0.431, 0.6], p.alloy, 0.033)
    body.box([0, 0, -0.556], [0.538, 0.495, 0.145], p.trim, 0.028)
  }
  lens(body, lights, -length, radius)

  // Grip, illuminated viewfinder and tally are visible from the operator's side.
  body.box([0, 0.398, 0.23], [0.117, 0.085, 0.508], p.rubber, 0.032)
  for (const z of [0.038, 0.423]) body.box([0, 0.305, z], [0.117, 0.177, 0.082], p.trim, 0.017)
  body.rod([0, 0.258, 0.316], [-0.298, 0.28, 0.316], 0.039, p.trim)
  body.box([-0.296, 0.344, 0.339], [0.337, 0.226, 0.122], p.black, 0.024)
  lights.box([-0.296, 0.344, 0.403], [0.275, 0.167, 0.011], 0x4379b4)
  lights.box([-0.296, 0.37, 0.41], [0.244, 0.088, 0.011], 0x92c5f7)
  body.box([0, 0.468, 0.123], [0.155, 0.072, 0.155], p.black, 0.021)
  lights.box([0, 0.525, 0.123], [0.123, 0.069, 0.122], 0xff323a, 0.025)
  lights.box([0, 0.562, 0.123], [0.078, 0.009, 0.078], 0xffbbbb)
  lights.box([0, 0.139, end + 0.086], [0.184, 0.047, 0.012], 0xff3643)
}

export function buildCamera(kind: string) {
  const body = new Parts()
  const lights = new Parts()
  if (kind === 'PTZ' || kind === '远端连线' || kind === 'POV') {
    const ptz = kind !== 'POV'
    body.box([0, 0, 0.016], [0.552, 0.564, 0.576], p.body, ptz ? 0.195 : 0.051)
    body.box([0, 0, -0.197], [0.482, 0.482, 0.18], p.black, 0.082)
    lens(body, lights, -0.383, 0.221)
    lights.box([0, 0.122, 0.284], [0.134, 0.042, 0.035], 0xff3643)
  } else {
    broadcastBody(body, lights, kind)
  }
  return [body.mesh(), lights.mesh(true)]
}
