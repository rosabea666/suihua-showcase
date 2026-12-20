// 页面与构建脚本共用的常量。
// 放在 src 下，scripts/ 也能直接 import（脚本本来就依赖 src/utils/geo.js），
// 这样「页面上的板块 id」「校验脚本允许的 target」「地图投影参数」只有一份定义，
// 不会出现校验放行了一个页面上并不存在的锚点。

// 页面板块 id：App.vue 的 section、导航与首屏按钮的 target、数据校验的允许值都取这里。
export const SECTION = {
  overview: 'overview',
  tasks: 'tasks',
  evaluation: 'evaluation',
  map: 'map',
  vision: 'vision',
}

export const SECTION_IDS = Object.values(SECTION)

// 底图投影参数：build-map.mjs 生成 map.generated.json 时用，
// 运行期 createProjector 的缺省值也用，保证两侧永远同一套坐标。
export const MAP_WIDTH = 1000
export const MAP_PAD = 20
