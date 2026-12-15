// Regenerate catalog thumbnails from the actual models, with a separate temporary Vite server.
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0])
  const thumbs = await page.evaluate(async () => {
    const { createRig } = await import('/src/rig/index.ts')
    const { kinds } = await import('/src/model/project.ts')
    const T = await import('/node_modules/three/build/three.module.js')
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-1.26, 1.26, 1.0, -1.0, 0.1, 50)
    const gl = new T.WebGLRenderer({ alpha: true, antialias: true })
    gl.setSize(280, 222)
    const key = new T.DirectionalLight(0xfff4db, 4)
    const rim = new T.DirectionalLight(0xb3ceff, 4)
    key.position.set(-1, 3, -2)
    rim.position.set(4, 5, 3)
    scene.add(new T.HemisphereLight(0xffffff, 0x9cbdff, 2.45), key, rim)
    return kinds.map((kind, i) => {
      const { root, setHeight } = createRig(kind)
      setHeight(1.09)
      camera.position.set(-3, 2.28, -2.85 + (i % 3) * 0.5)
      camera.lookAt(0, 0.82, 0)
      scene.add(root)
      gl.render(scene, camera)
      scene.remove(root)
      return gl.domElement.toDataURL('image/webp', 0.95).split(',')[1]
    })
  })
  await mkdir('public/catalog', { recursive: true })
  await Promise.all(
    thumbs.map((data, i) => writeFile('public/catalog/' + i + '.webp', Buffer.from(data, 'base64'))),
  )
} finally {
  await browser?.close()
  await server.close()
}
