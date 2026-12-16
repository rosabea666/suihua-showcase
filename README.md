# 「强国行」绥化赋能站 · 成果展示站

Vue 3 + Vite 的单页展示站：四个主要任务的队伍成果 + 实践地图。
内容全部放在 `src/data/*.json`，改内容不用动代码。

> 仓库里现在的数据是**占位示例**（示例队伍、示例点位、示例单位），上线前必须替换成真实内容。

## 快速开始

```sh
npm install --no-audit --no-fund
npm run dev        # 本地开发，改 JSON 自动刷新
npm run build      # 重新生成地图 → 校验数据 → 打包到 dist/
npm run preview    # 预览 dist/，答辩现场直接用这个
npm run verify     # 一条命令跑完所有关卡（单测 → 构建 → 产物自检 → 单文件版 → 冒烟）
```

Node 需要 22.12 以上（Vite 8 的要求），`package.json` 的 `engines` 字段已声明。

### 关于 CSS 压缩器

`vite.config.js` 里 `build.cssMinify` 显式设为 `'esbuild'`，而不是 Vite 8 默认的 lightningcss。
原因是 **lightningcss 无法在 HarmonyOS（OpenHarmony / musl）上运行**：

- 上游不发布 openharmony 构建，其通用 linux 二进制在本机 `dlopen` 直接失败（报 `Permission denied`）。
- 它依赖 `libgcc_s.so.1`，HarmonyOS 系统全盘没有这个库，且 `LD_LIBRARY_PATH` 被系统加载器忽略，无法用垫片绕过。
- rolldown 和 esbuild 都有官方 openharmony 绑定，可以正常加载。

配套改动：`SiteHeader.vue` 里 `-webkit-backdrop-filter` 是**显式写死**的。lightningcss 会按默认目标
自动补 `-webkit-` 前缀而 esbuild 不会，不补的话 Safari 18 以下会丢失导航栏毛玻璃效果。

产物差异（已验证等价）：CSS 体积 lightningcss 17.3KB → esbuild 17.8KB，压缩算法不同但 531 条
CSS 声明的计算值全部一致。

## 目录

```
├── index.html / package.json / vite.config.js
├── public/images/teams/          队伍封面图，文件名 = 队伍 id
├── src/
│   ├── config.js                 板块 id、地图投影参数（页面与脚本共用）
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
│   └── components/               12 个组件，多数 100 行上下（最大 221 行）
├── scripts/                      地图生成、数据校验、产物自检、单文件版、SSR 冒烟
│   └── lib/                      路径常量、JSON 读取、结果汇报（四个脚本共用）
└── tests/                        投影 / 环形布局 / 统计 / 筛选 / 格式化的单测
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

动效统一取 `--dur-*` 与 `--ease*` 变量：首屏按层次错峰入场，视口外的板块滚动显现，
筛选、右栏和抽屉使用连续过渡，系统开启「减少动态效果」后全部立即切换。

## 地图

```sh
npm run map   # 重新生成 src/data/map.generated.json
```

标签布局会读取 `src/data/sites.json`，自动把区县名与数量徽标移开点位并互相避让；
修改点位或区县名称后请重新运行 `npm run map`。

底图源数据 `src/data/geo/suihua-231200.json` 来自高德开放平台 DataV.GeoAtlas，
缺失时重新下载：

```sh
curl -o src/data/geo/suihua-231200.json https://geo.datav.aliyun.com/areas_v3/bound/231200_full.json
```

## 验证

| 命令 | 作用 |
|---|---|
| `npm run check` | 数据完整性校验 |
| `npm test` | 单测：投影、环形布局、统计派生、任务筛选、日期格式化 |
| `npm run build` | 生成地图 + 校验 + 打包 |
| `npm run check:dist` | 产物自检：相对路径、队名/任务名/区县路径、封面图数量、体积 |
| `npm run standalone` | 生成 `dist/standalone.html`，双击即可打开 |
| `npm run smoke` | SSR 冒烟：把组件渲染成字符串，抓模板运行期错误 |
| `npm run verify` | 一次跑完全部关卡：单测 → 构建 → 产物自检 → 单文件版 → SSR 冒烟 |

审美问题自动化抓不到，还需要人眼看一遍：`npm run preview` 后在浏览器打开，
桌面窗口和 375px 窄窗口各看一遍，重点看排版、抽屉开合、地图点位是否重叠。

### 不装任何东西直接看

双击 `dist/standalone.html` 即可 —— 单个文件，JS、CSS、图片全部内联，不联网、不用起服务，
拷到哪台机器都能看。（数据改完要重跑 `npm run standalone` 才会更新。）

个别老版本浏览器对 `file://` 下的内联模块脚本有限制，打不开就起个静态服务器：
`npx serve dist`，然后打开 http://localhost:3000 。

### 走查清单

**桌面（1440×900）**

- [ ] 首屏：站名、副标题、导语、两个按钮，层级清楚，不抢眼
- [ ] 五个数字：12 支队伍 / 10 个县市区 / 10 个点位 / 6 家单位 / 123 名队员（都是自动算出来的）
- [ ] 条形图：四个任务各 3 支队伍
- [ ] 筛选条：点「教育帮扶」→ 队伍只剩 3 支，地图上各区县的徽标数字同步变化
- [ ] 队伍卡片：点开右侧抽屉；`Esc` 能关、点遮罩能关、关闭后页面能正常滚动
- [ ] 地图：点区县 → 右侧列出该区县点位 → 点点位 → 看到地址、对接单位、到访队伍和各自的作用
- [ ] 地图：点队名能打开抽屉；点「返回全市」能回到区县列表
- [ ] 页脚：地图数据来源声明在；ICP 备案号位现在为空所以不显示（正常）
- [ ] **去色检查**：把截图转成灰度，红金都消失后层级依然清楚，才算合格

**窄屏（375×812）**

- [ ] 页头折成两行（站名一行、导航一行），不溢出
- [ ] 队伍卡片单列，文字不贴边
- [ ] 地图在上、点位面板在下；点位能点中（周围留了 20 像素的隐形点击区）
- [ ] 页面没有横向滚动条

**动效**

- [ ] 系统开启「减少动态效果」后，页面没有入场动画和过渡

发现问题把截图放到 `走查截图/`，并记下哪一屏、什么现象（错位、重叠、字太小、点不中……）。

## 部署

### GitHub Pages

仓库已配置 `.github/workflows/deploy-pages.yml`。推送到 `main` 或手动触发工作流后，
GitHub Actions 会在云端执行 `npm ci` 和 `npm run verify`，再把 `dist/` 发布到 GitHub Pages。

首次启用时：

1. 打开仓库的 **Settings → Pages**，在 **Build and deployment → Source** 选择 **GitHub Actions**。
2. 将工作流文件提交并推送到 `main`；也可以在 **Actions → Deploy GitHub Pages** 中手动运行。
3. 等待 `build` 与 `deploy` 两个任务都显示成功。
4. 本站地址为 `https://rosabea666.github.io/suihua-showcase/`。

工作流使用最新稳定主版本的官方 Actions，并锁定 Node.js 24 与 npm 缓存。
页面资源继续使用相对路径，因此同一份构建产物也可以部署到自定义域名或学校子路径。

### 路径与其他部署方式

- `vite.config.js` 里 `base` 默认是相对路径 `./`，同一份产物既能放根路径，也能挂到学校已备案域名的子路径。
- **访问地址必须以 `/` 结尾**（`.../site/` 而不是 `.../site`），否则相对资源会解析到上一级。
- 需要绝对路径时：`VITE_BASE=/site/ npm run build`。
- 将来若引入 router 且有嵌套路由，必须把 `base` 改回绝对路径。
- ICP 备案通过后在 `meta.json` 填 `icp`，页脚会自动显示备案号并链接到工信部查询页。
- 部署方案对比、微信端限制、备案周期见 `项目计划.md`。

## 已知偏差

- **数据全是占位**：队名、点位、单位、成果都是「示例……」开头，上线前必须整体替换。
- **封面图是占位 SVG**：换成真实照片时放 `public/images/teams/`，文件名与队伍 id 对应，
  `teams.json` 里的 `cover` 同步改。
- **字体取决于本机**：页面不引入 Web Font，用系统字体（正文 HarmonyOS Sans SC / 苹方 / 思源黑体，
  标题思源宋体 / 宋体）。机器上没装对应字体时会回退到系统默认，标题的衬线效果可能和预期不同。
- **两个组件略超 200 行**：`TeamDrawer.vue` 220 行、`SitePanel.vue` 221 行，主要是样式占行。

