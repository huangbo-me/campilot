import { factor, type Point, type Project, type Unit } from '../model/project'

export function length(value: number, unit: Unit) {
  return (factor(unit) * value).toFixed(unit === 'cm' ? 0 : 2)
}

export const short = (value: string, limit: number) =>
  [...value].length <= limit ? [...value].join('') : [...value].slice(0, limit - 1).join('') + '…'

export const mapWidth = 574
export const mapHeight = 536
const margin = 42

// Choose full grid intervals so that a printout still has a readable graphic scale.
function gridInterval(min: number) {
  const decade = 10 ** Math.floor(Math.log10(min))
  return [1, 2, 5, 10].find((step) => step * decade >= min)! * decade
}

export function plan(project: Project) {
  const cameras = project.cameras.filter((camera) => camera.visible)
  const points: Point[] = [
    ...cameras,
    ...project.notes,
    ...project.measures.flatMap((line) => [line.a, line.b]),
  ]
  if (project.floor) {
    const { x, z, width, aspect } = project.floor
    points.push(
      { x: x - width / 2, z: z - width / (2 * aspect) },
      { x: x + width / 2, z: z + width / (2 * aspect) },
    )
  }
  // Include the stage datum even with every object hidden.
  let x0 = -8,
    x1 = 8,
    z0 = project.stage ? -7 : -4,
    z1 = 4
  for (const point of points) {
    x0 = Math.min(x0, point.x)
    x1 = Math.max(x1, point.x)
    z0 = Math.min(z0, point.z)
    z1 = Math.max(z1, point.z)
  }
  const scale = Math.min((mapWidth - margin * 2) / (x1 - x0), (mapHeight - margin * 2) / (z1 - z0))
  const x = (v: number) => mapWidth / 2 + (v - (x0 + x1) / 2) * scale
  const z = (v: number) => mapHeight / 2 + (v - (z0 + z1) / 2) * scale
  const step = gridInterval(17 / scale)
  return { cameras, scale, x, z, step }
}

export type Plan = ReturnType<typeof plan>
