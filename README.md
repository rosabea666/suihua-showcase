# 「强国行」绥化赋能站 · 成果展示站

Vue 3 + Vite 的单页展示站：四个主要任务的队伍成果 + 实践地图。
内容全部放在 `src/data/*.json`，改内容不用动代码。

> 仓库里现在的数据是**占位示例**（示例队伍、示例点位、示例单位），上线前必须替换成真实内容。

## 快速开始（openEuler）

```sh
npm install --no-audit --no-fund
npm run dev        # 本地开发，改 JSON 自动刷新
npm run build      # 重新生成地图 → 校验数据 → 打包到 dist/
npm run preview    # 预览 dist/，答辩现场直接用这个
```

Node 需要 22.12 以上（Vite 8 的要求）。

## 目录

```
├── index.html / package.json / vite.config.js
├── public/images/teams/          队伍封面图，文件名 = 队伍 id
├── src/
│   ├── data/                     ★★ 非技术同学只改这里
│   │   ├── meta.json             站名/导航/页脚/地图声明/ICP 备案号
│   │   ├── tasks.json            四个主要任务
│   │   ├── teams.json            队伍
│   │   ├── sites.json            实践点位
│   │   ├── partners.json         对接单位
│   │   ├── visits.json           队伍 × 点位 × 起了什么作用
│   │   ├── geo/suihua-231200.json  ⚙ 底图源数据（一次性下载）
│   │   └── map.generated.json    ⚙ 构建期生成，勿手改
│   ├── styles/tokens.css         ★★ 色值/字号/间距，美工改这里
│   ├── styles/base.css
│   ├── composables/              数据入口、筛选状态、锚点滚动
│   ├── utils/                    投影与派生计算、格式化
│   └── components/               12 个组件，每个不到 200 行
├── scripts/                      地图生成、数据校验、产物自检、单文件版、SSR 冒烟
└── tests/                        投影 / 环形布局 / 统计 / 筛选的单测
```

## 改内容

只改 `src/data/` 下的 JSON，然后跑 `npm run check`。

| 文件 | 改什么 |
|---|---|
| `meta.json` | 站名、副标题、导航、页脚说明、地图声明、ICP 备案号 |
| `tasks.json` | 四个主要任务（名称、简介、关键词、配色） |
| `teams.json` | 队伍（所属任务、学院、队长、人数、时间、对接单位、成果、封面） |
| `sites.json` | 实践点位（所属区县、地址、经纬度、类型、对接单位） |
| `partners.json` | 对接单位 |
| `visits.json` | 哪支队伍去了哪个点位、起了什么作用、哪天去的 |

规则：

- `id` 只能用小写字母、数字、连字符（会当 DOM id 和地图 key 用），不能重复。
- 队伍和点位的关联**只写在 `visits.json`**，不要在队伍里写点位。
- 统计数字（队伍数、覆盖区县、点位数、单位数、队员总数）全部自动计算，不要手写。
- `sites.json` 的 `district` 必须是绥化市 10 个区县名之一。
- `lon` / `lat` 可以不填，不填就落到所属区县中心；填了必须成对出现，且落在所属区县境内。
- 封面图放到 `public/images/teams/`，`cover` 写相对路径，如 `images/teams/team-01.svg`。
- 枚举值：`tasks.accent`（`red` / `gold` / `ink`）、`sites.type`、`partners.type`，
  允许值写在 `scripts/check-data.mjs` 顶部，要加新类型就改那里。

校验报错会定位到「文件 + 第几条 + 字段」，例如：

```
teams.json 第 3 条（id=team-03） 字段 taskId：引用了不存在的任务「task-99」
```

`npm run build` 会先跑校验，坏数据进不了产物。

## 视觉

`src/styles/tokens.css` 是全站视觉系统的唯一入口（色值、字体、字号阶梯、间距、圆角、动效）。
配色上限：绛红 ≤10%、哑金 ≤5%。验收判据：截图去色后层级依然清楚。

## 地图

```sh
npm run map   # 重新生成 src/data/map.generated.json
```

底图源数据 `src/data/geo/suihua-231200.json` 来自高德开放平台 DataV.GeoAtlas，
缺失时重新下载：

```sh
curl -o src/data/geo/suihua-231200.json https://geo.datav.aliyun.com/areas_v3/bound/231200_full.json
```

## 验证

| 命令 | 作用 |
|---|---|
| `npm run check` | 数据完整性校验 |
| `npm test` | 单测：投影、环形布局、统计派生、任务筛选 |
| `npm run build` | 生成地图 + 校验 + 打包 |
| `npm run check:dist` | 产物自检：相对路径、队名/任务名/区县路径、封面图数量、体积 |
| `npm run standalone` | 生成 `dist/standalone.html`，双击即可打开 |
| `npm run smoke` | SSR 冒烟：把组件渲染成字符串，抓模板运行期错误 |

审美问题自动化抓不到，还需要人眼看一遍：装上浏览器后 `npm run preview`，
桌面窗口和 375px 窄窗口各看一遍，重点看排版、抽屉开合、地图点位是否重叠。

```sh
sudo dnf install -y chromium
```

## 部署

- `vite.config.js` 里 `base` 默认是相对路径 `./`，同一份产物既能放根路径，也能挂到学校已备案域名的子路径。
- **访问地址必须以 `/` 结尾**（`.../site/` 而不是 `.../site`），否则相对资源会解析到上一级。
- 需要绝对路径时：`VITE_BASE=/site/ npm run build`。
- 将来若引入 router 且有嵌套路由，必须把 `base` 改回绝对路径。
- ICP 备案通过后在 `meta.json` 填 `icp`，页脚会自动显示备案号并链接到工信部查询页。
- 部署方案对比、微信端限制、备案周期见 `项目计划.md`。
