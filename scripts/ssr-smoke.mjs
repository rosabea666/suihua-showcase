// SSR 冒烟测试：npm run smoke
// 没有浏览器时，用它把组件渲染成 HTML 字符串，捕获模板运行期错误，
// 并断言队名、任务名、区县名、筛选联动、抽屉内容都渲染出来了。
import { createServer } from 'vite'
import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { readFile } from 'node:fs/promises'

const DATA = new URL('../src/data/', import.meta.url)
const readJson = async (name) => JSON.parse(await readFile(new URL(name, DATA), 'utf8'))
const [teams, tasks, map] = await Promise.all([
  readJson('teams.json'),
  readJson('tasks.json'),
  readJson('map.generated.json'),
])

const problems = []
function expect(condition, message) {
  if (!condition) problems.push(message)
}

async function render(App) {
  const context = {}
  const html = await renderToString(createSSRApp(App), context)
  const teleports = Object.values(context.teleports ?? {}).join('')
  return `${html}${teleports}`
}

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'warn',
})

try {
  const { default: App } = await server.ssrLoadModule('/src/App.vue')
  const { useFilters } = await server.ssrLoadModule('/src/composables/useFilters.js')
  const filters = useFilters()

  const html = await render(App)
  for (const team of teams) expect(html.includes(team.name), `首页没有渲染出队名「${team.name}」`)
  for (const task of tasks) expect(html.includes(task.name), `首页没有渲染出任务名「${task.name}」`)
  for (const district of map.districts) {
    expect(html.includes(`>${district.name}<`), `地图没有渲染出区县名「${district.name}」`)
  }
  expect(html.includes('<svg'), '地图没有渲染出 svg')
  expect((html.match(/<path /g) ?? []).length === map.districts.length, '地图区县 path 数量不对')

  // 任务筛选：只剩该任务的队伍
  filters.selectTask(tasks[1].id)
  const filtered = await render(App)
  for (const team of teams) {
    const shouldShow = team.taskId === tasks[1].id
    expect(filtered.includes(team.name) === shouldShow, `筛选「${tasks[1].name}」后队名「${team.name}」显示状态不对`)
  }

  // 抽屉：打开某支队伍后能看到成果和到访记录
  filters.selectTask('')
  filters.openTeam(teams[0].id)
  const withDrawer = await render(App)
  expect(withDrawer.includes(teams[0].achievements[0]), '抽屉里没有渲染出成果')
  expect(withDrawer.includes('实践点位与作用'), '抽屉里没有渲染出到访记录')
  filters.closeTeam()
} finally {
  await server.close()
}

if (problems.length > 0) {
  console.error(`✗ SSR 冒烟测试未通过，共 ${problems.length} 处问题：`)
  problems.forEach((message, index) => console.error(`  ${index + 1}. ${message}`))
  process.exit(1)
}

console.log(
  `✔ SSR 冒烟测试通过：${teams.length} 支队伍、${tasks.length} 个任务、${map.districts.length} 个区县都渲染出来了`,
)
