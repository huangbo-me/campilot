// Classic scripts work directly from file:// without ES module CORS or a dev server.
import { build } from 'esbuild'
import { cp, readFile, mkdir, writeFile } from 'node:fs/promises'

const dest = 'portable'
await mkdir(dest, { recursive: true })
await cp('public', dest, { recursive: true })
const result = await build({
  entryPoints: ['src/main.tsx'],
  outdir: dest,
  entryNames: 'assets/editor',
  bundle: true,
  format: 'iife',
  minify: true,
  jsx: 'automatic',
  target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"' },
  metafile: true,
  legalComments: 'linked',
})
const html = await readFile('index.html', 'utf8')
await writeFile(
  dest + '/index.html',
  html
    .replace('</head>', '<link rel="stylesheet" href="./assets/editor.css" /></head>')
    .replace(/<script[^>]+src="\/src\/main.tsx"[^>]*>/, '<script defer src="./assets/editor.js">'),
)
const packages = new Set()
for (const file of Object.keys(result.metafile.inputs)) {
  const pkg = file.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)
  if (pkg) packages.add(pkg[1])
}
const notices = []
for (const dep of packages) {
  for (const name of ['LICENSE', 'LICENSE.md', 'LICENSE.txt']) {
    try {
      const text = await readFile('node_modules/' + dep + '/' + name, 'utf8')
      notices.push(dep + '\n' + text)
      break
    } catch (e) {
      if (e.code !== 'ENOENT') throw e
    }
  }
}
await writeFile(dest + '/NOTICES.txt', notices.join('\n\n'))
console.log('Open portable/index.html with your browser.')
