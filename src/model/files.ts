import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { schema, type Project } from './project'

export function download(file: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = name
  link.click()
  // Keep the URL alive until the browser has started its download.
  window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
export const pack = (p: Project) => zipSync({ 'project.json': strToU8(JSON.stringify(schema.parse(p))) })
export function unpack(data: Uint8Array) {
  const file = unzipSync(data, {
    filter: (f) => f.name === 'project.json' && f.originalSize < 24 * 1024 * 1024,
  })['project.json']
  if (!file) throw Error('工程格式不正确')
  return schema.parse(JSON.parse(strFromU8(file)))
}
export function save(p: Project) {
  download(new Blob([new Uint8Array(pack(p))], { type: 'application/zip' }), p.name + '.camplot')
}
export function chooseFile(accept: string): Promise<File | undefined> {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = accept
  return new Promise((resolve) => {
    input.onchange = () => resolve(input.files?.[0])
    input.oncancel = () => resolve(undefined)
    input.click()
  })
}
export async function loadImage(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)
    throw Error('请选择 10 MB 以内的 PNG、JPG 或 WebP 图片')
  const img = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 3072 / Math.max(img.width, img.height))
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  img.close()
  return {
    image: canvas.toDataURL('image/webp', 0.92),
    width: 24,
    aspect: canvas.width / canvas.height,
    x: 0,
    z: 3,
    opacity: 0.75,
  }
}
