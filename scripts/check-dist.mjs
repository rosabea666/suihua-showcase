// 产物自检：npm run check:dist
// 断言 dist/index.html 结构正确、资源全部走相对路径、队伍名/任务名/区县路径都进了 bundle、
// 封面图数量与 JSON 引用一致、体积没有超标。
import { readFile, readdir, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const ROOT = new URL('../', import.meta.url)
const DIST = new URL('dist/', ROOT)
const DATA = new URL('src/data/', ROOT)

const JS_LIMIT = 400 * 1024
const CSS_LIMIT = 150 * 1024

const problems = []

function fail(message) {
  problems.push(message)
}

if (!existsSync(new URL('index.html', DIST))) {
  console.error('✗ 找不到 dist/index.html，请先执行 npm run build')
  process.exit(1)
}

const readJson = async (name) => JSON.parse(await readFile(new URL(name, DATA), 'utf8'))
const [teams, tasks, map] = await Promise.all([
  readJson('teams.json'),
  readJson('tasks.json'),
  readJson('map.generated.json'),
])

const html = await readFile(new URL('index.html', DIST), 'utf8')
if (!html.includes('<div id="app">')) fail('dist/index.html 里没有 <div id="app">')

// 脚本、样式、图标必须是相对路径，否则挂到子路径下会 404
const assetRefs = [
  ...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g),
  ...html.matchAll(/<link[^>]*\shref="([^"]+)"/g),
  ...html.matchAll(/<img[^>]*\ssrc="([^"]+)"/g),
].map((match) => match[1])

for (const ref of assetRefs) {
  if (/^(https?:)?\/\//.test(ref) || ref.startsWith('/')) {
    fail(`dist/index.html 引用了非相对路径的资源：${ref}`)
  }
}

// 打包器可能把中文转成 \uXXXX，两种写法都认
function contains(text, needle) {
  if (text.includes(needle)) return true
  const escaped = [...needle]
    .map((char) =>
      char.charCodeAt(0) > 127 ? `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}` : char,
    )
    .join('')
  return text.includes(escaped)
}

const assetNames = existsSync(new URL('assets/', DIST)) ? await readdir(new URL('assets/', DIST)) : []
const jsNames = assetNames.filter((name) => name.endsWith('.js'))
const cssNames = assetNames.filter((name) => name.endsWith('.css'))

if (jsNames.length === 0) fail('dist/assets 下没有 JS 文件')
if (cssNames.length === 0) fail('dist/assets 下没有 CSS 文件')

let bundle = ''
for (const name of jsNames) {
  bundle += await readFile(new URL(`assets/${name}`, DIST), 'utf8')
}

let styles = ''
for (const name of cssNames) {
  styles += await readFile(new URL(`assets/${name}`, DIST), 'utf8')
}

// 样式里不引入外部字体或图片（Web Font 会拖慢首屏，微信里也容易出问题）
for (const [, reference] of styles.matchAll(/url\(([^)]+)\)/g)) {
  const value = reference.trim().replace(/^['"]|['"]$/g, '')
  if (!value.startsWith('data:') && !value.startsWith('./') && !value.startsWith('../')) {
    fail(`CSS 引用了非相对路径的资源：${value}`)
  }
}

for (const team of teams) {
  if (!contains(bundle, team.name)) fail(`产物里搜不到队名「${team.name}」`)
}
for (const task of tasks) {
  if (!contains(bundle, task.name)) fail(`产物里搜不到任务名「${task.name}」`)
}
for (const district of map.districts) {
  if (!contains(bundle, district.d.slice(0, 40))) fail(`产物里搜不到「${district.name}」的地图路径`)
}

// 封面图：JSON 引用的必须都在产物里，产物里也不能有多余的
const covers = new Set(teams.map((team) => team.cover))
for (const cover of covers) {
  if (!existsSync(new URL(cover, DIST))) fail(`产物缺少封面图 dist/${cover}`)
}
const coverDir = new URL('images/teams/', DIST)
const builtCovers = existsSync(coverDir) ? (await readdir(coverDir)).map((name) => `images/teams/${name}`) : []
const extra = builtCovers.filter((cover) => !covers.has(cover))
if (extra.length > 0) {
  fail(`dist/images/teams 下有多余的封面图（JSON 里没有队伍引用）：${extra.join('、')}`)
}

// 体积阈值
const sizeOf = async (name) => (await stat(new URL(`assets/${name}`, DIST))).size
const jsSize = (await Promise.all(jsNames.map(sizeOf))).reduce((sum, size) => sum + size, 0)
const cssSize = (await Promise.all(cssNames.map(sizeOf))).reduce((sum, size) => sum + size, 0)
if (jsSize > JS_LIMIT) fail(`JS 体积 ${(jsSize / 1024).toFixed(1)}KB，超过 ${JS_LIMIT / 1024}KB`)
if (cssSize > CSS_LIMIT) fail(`CSS 体积 ${(cssSize / 1024).toFixed(1)}KB，超过 ${CSS_LIMIT / 1024}KB`)

if (problems.length > 0) {
  console.error(`✗ 产物检查未通过，共 ${problems.length} 处问题：`)
  problems.forEach((message, index) => console.error(`  ${index + 1}. ${message}`))
  process.exit(1)
}

console.log(
  `✔ 产物检查通过：${jsNames.length} 个 JS（${(jsSize / 1024).toFixed(1)}KB）、` +
    `${cssNames.length} 个 CSS（${(cssSize / 1024).toFixed(1)}KB）、${builtCovers.length} 张封面图，` +
    `${map.districts.length} 个区县路径都在 bundle 里`,
)
