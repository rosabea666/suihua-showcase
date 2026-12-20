// SSR 冒烟测试：npm run smoke
// 没有浏览器时，用它把组件渲染成 HTML 字符串，捕获模板运行期错误，
// 并断言队名、任务名、区县名、筛选联动、抽屉内容都渲染出来了。
import { createServer } from 'vite'
import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { readJson } from './lib/json.mjs'
import { DATA_DIR } from './lib/paths.mjs'
import { createReport } from './lib/report.mjs'

const loadData = (name) => readJson(new URL(name, DATA_DIR), `src/data/${name}`)
const [teams, tasks, map] = await Promise.all([
  loadData('teams.json'),
  loadData('tasks.json'),
  loadData('map.generated.json'),
])

const report = createReport()
const expect = (condition, message) => report.expect(condition, message)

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
  expect(
    (html.match(/<path[^>]*\bpractice-map__district\b/g) ?? []).length === map.districts.length,
    '地图区县 path 数量不对',
  )
  expect(html.includes('四维过程性评价看板'), '四维过程性评价看板没有渲染出来')
  expect(html.includes('社区闲置空地该怎么用'), '示范实践课案例没有渲染出来')
  expect(html.includes('提出问题') && html.includes('使用证据'), '四维评价标准维度没有渲染出来')
  expect(html.includes('双主体协同机制与平台演进蓝图'), '协同蓝图板块没有渲染出来')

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

report.finish({
  label: 'SSR 冒烟测试',
  success: `✔ SSR 冒烟测试通过：${teams.length} 支队伍、${tasks.length} 个任务、${map.districts.length} 个区县都渲染出来了`,
})
