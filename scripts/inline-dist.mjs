// 产出单文件版：npm run standalone
// 把 dist/ 里的 JS、CSS、图片全部内联进 dist/standalone.html，双击即可打开，不联网、不起服务。
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DIST_DIR } from './lib/paths.mjs'

const DIST = DIST_DIR
const OUT = new URL('standalone.html', DIST)
const MIME = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
}

if (!existsSync(new URL('index.html', DIST))) {
  console.error('✗ 找不到 dist/index.html，请先执行 npm run build')
  process.exit(1)
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function listFiles(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) files.push(...(await listFiles(join(dir, entry.name), relative)))
    else files.push(relative)
  }
  return files
}

let html = await readFile(new URL('index.html', DIST), 'utf8')

// CSS
for (const [, href] of html.matchAll(/<link[^>]*\shref="([^"]+\.css)"[^>]*>/g)) {
  const css = await readFile(new URL(href, DIST), 'utf8')
  const tag = new RegExp(`<link[^>]*\\shref="${escapeRegExp(href)}"[^>]*>`, 'g')
  html = html.replace(tag, () => `<style>${css}</style>`)
}

// JS：内联成 module 脚本，file:// 下外部 module 脚本会被 CORS 拦住
for (const [, src] of html.matchAll(/<script[^>]*\ssrc="([^"]+\.js)"[^>]*><\/script>/g)) {
  const js = await readFile(new URL(src, DIST), 'utf8')
  const tag = new RegExp(`<script[^>]*\\ssrc="${escapeRegExp(src)}"[^>]*></script>`, 'g')
  html = html.replace(tag, () => `<script type="module">${js.replace(/<\/script/g, '<\\/script')}</script>`)
}

// 图片换成 data: 地址
const imageDir = new URL('images/', DIST)
const imageFiles = existsSync(imageDir) ? await listFiles(fileURLToPath(imageDir), 'images') : []
if (existsSync(new URL('favicon.svg', DIST))) imageFiles.push('favicon.svg')

const dataUris = new Map()
for (const relative of imageFiles) {
  const mime = MIME[extname(relative)]
  if (!mime) continue
  const buffer = await readFile(new URL(relative, DIST))
  dataUris.set(relative, `data:${mime};base64,${buffer.toString('base64')}`)
}

if (dataUris.size > 0) {
  const pattern = new RegExp(`(?:\\./)?(${[...dataUris.keys()].map(escapeRegExp).join('|')})`, 'g')
  html = html.replace(pattern, (match, relative) => dataUris.get(relative))
}

await writeFile(OUT, html)

const size = Buffer.byteLength(html)
console.log(
  `✔ 已生成 dist/standalone.html（${(size / 1024).toFixed(1)}KB，内联 ${dataUris.size} 个图片资源），双击即可打开`,
)
