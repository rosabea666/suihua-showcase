<script setup>
import { ref } from 'vue'
import SectionTitle from './SectionTitle.vue'

const activePillar = ref('bounty')
const previewDemandId = ref('demand-01')

const pillars = [
  {
    id: 'bounty',
    tag: '核心机制',
    title: '校地需求「揭榜挂帅」',
    desc: '地方政府、合作社、中小学在线发布真实痛点需求榜单；高校实践团队按专业特长在线揭榜认领、签署任务书并沉淀实效。',
  },
  {
    id: 'hub',
    tag: '资源沉淀',
    title: '实践点位云端建档',
    desc: '打通绥化十县市区实践基地台账，在线维护点位接待能力、联系人、历年到访团队与持续赋能记录，避免“一阵风”式调研。',
  },
  {
    id: 'loop',
    tag: '育人闭环',
    title: '全周期成果数据反哺',
    desc: '贯通“领任务 → 实地打卡 → 问卷数据回流 → 资政报告归档”全链路，形成可量化、可追溯的思政实践育人数字资产。',
  },
]

const sampleDemands = [
  {
    id: 'demand-01',
    district: '海伦市 · 产业振兴',
    title: '寒地大豆精深加工品牌包装与电商短视频赋能',
    unit: '地方农业合作社与加工企业',
    tags: ['产业振兴', '品牌营销', '跨学科组队'],
    status: '规划示例榜单',
    steps: ['需求方提报痛点与基础', '团队提交方案在线揭榜', '赴绥化点位实地交付'],
  },
  {
    id: 'demand-02',
    district: '兰西县 · 教育帮扶',
    title: '乡村中小学“大思政 + 科学实验”双师暑期课堂',
    unit: '县域教育主管部门与乡镇学校',
    tags: ['教育帮扶', '思政宣讲', '科普课程'],
    status: '规划示例榜单',
    steps: ['学校提报学段与课程需求清单', '实践队伍匹配教案与教具资源', '结对授课并归档学情反馈台账'],
  },
  {
    id: 'demand-03',
    district: '望奎县 · 基层治理',
    title: '基层便民服务站数字适老化指导与治理效能调研',
    unit: '乡镇人民政府与社区网格',
    tags: ['基层治理', '问卷调研', '资政建议'],
    status: '规划示例榜单',
    steps: ['明确社区走访点位与样本覆盖', '开展入户问卷与深度访谈调研', '形成基层治理对策报告反哺地方'],
  },
]
</script>

<template>
  <div class="vision container">
    <SectionTitle
      data-reveal
      index="03"
      kicker="PLATFORM ROADMAP · 2.0"
      title="平台演进蓝图 · 对标「理响云」"
      description="当前阶段以零依赖、易维护的成果展示站快速落地；远期规划向校地协同服务平台演进，打通点位对接、揭榜挂帅与任务认领全链路。"
    />

    <div class="vision__grid" data-reveal>
      <!-- 左侧：三阶段能力柱 -->
      <div class="vision__pillars" role="tablist" aria-label="平台远期核心能力">
        <button
          v-for="(pillar, idx) in pillars"
          :key="pillar.id"
          type="button"
          role="tab"
          class="vision__pillar"
          :class="{ 'is-active': activePillar === pillar.id }"
          :aria-selected="activePillar === pillar.id"
          @click="activePillar = pillar.id"
        >
          <div class="vision__pillar-head">
            <span class="vision__pillar-num">0{{ idx + 1 }}</span>
            <span class="vision__pillar-tag">{{ pillar.tag }}</span>
          </div>
          <h3 class="vision__pillar-title">{{ pillar.title }}</h3>
          <p class="vision__pillar-desc">{{ pillar.desc }}</p>
        </button>
      </div>

      <!-- 右侧：交互式“揭榜挂帅”演示沙盒 -->
      <div class="vision__preview">
        <div class="vision__preview-head">
          <div>
            <p class="vision__preview-kicker">INTERACTIVE PREVIEW</p>
            <h3 class="vision__preview-title">「揭榜挂帅」需求任务大厅 · 界面原型预览</h3>
          </div>
          <span class="vision__badge">远期规划演示</span>
        </div>

        <ul class="demand-list">
          <li
            v-for="item in sampleDemands"
            :key="item.id"
            class="demand-card"
            :class="{ 'is-open': previewDemandId === item.id }"
          >
            <button
              type="button"
              class="demand-card__trigger"
              @click="previewDemandId = previewDemandId === item.id ? '' : item.id"
            >
              <div class="demand-card__meta">
                <span class="demand-card__district">{{ item.district }}</span>
                <span class="demand-card__status">{{ item.status }}</span>
              </div>
              <h4 class="demand-card__title">{{ item.title }}</h4>
              <p class="demand-card__unit">发布方：{{ item.unit }}</p>
              <div class="demand-card__tags">
                <span v-for="t in item.tags" :key="t">{{ t }}</span>
              </div>
            </button>

            <div v-if="previewDemandId === item.id" class="demand-card__flow">
              <p class="demand-card__flow-title">平台化揭榜流程示意：</p>
              <ol>
                <li v-for="(s, idx) in item.steps" :key="s">
                  <span>{{ idx + 1 }}</span>
                  <p>{{ s }}</p>
                </li>
              </ol>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vision__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.18fr);
  gap: var(--space-5);
  align-items: stretch;
}

.vision__pillars {
  display: grid;
  gap: var(--space-3);
}

.vision__pillar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: var(--space-5);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--color-white);
  text-align: left;
  box-shadow: var(--shadow-xs);
  transition:
    transform var(--dur-micro) var(--ease),
    border-color var(--dur-micro) var(--ease),
    box-shadow var(--dur-panel) var(--ease);
}

.vision__pillar:hover {
  border-color: var(--color-gold);
  transform: translateY(-2px);
}

.vision__pillar.is-active {
  border-color: var(--color-crimson);
  background: linear-gradient(145deg, #ffffff 0%, #fdf5f5 100%);
  box-shadow: var(--shadow-sm);
}

.vision__pillar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.vision__pillar-num {
  color: var(--color-gold-deep);
  font-family: var(--font-serif);
  font-size: var(--fs-18);
  font-weight: var(--fw-bold);
}

.vision__pillar.is-active .vision__pillar-num {
  color: var(--color-crimson);
}

.vision__pillar-tag {
  padding: 2px 9px;
  border-radius: var(--radius-pill);
  background: var(--bg-paper);
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: var(--fw-semibold);
}

.vision__pillar.is-active .vision__pillar-tag {
  background: var(--color-crimson);
  color: var(--color-white);
}

.vision__pillar-title {
  color: var(--color-navy);
  font-size: var(--fs-18);
}

.vision__pillar-desc {
  color: var(--text-secondary);
  font-size: var(--fs-14);
  line-height: 1.65;
}

.vision__preview {
  display: flex;
  flex-direction: column;
  padding: clamp(18px, 2.4vw, 26px);
  border: 1px solid rgba(231, 207, 154, 0.35);
  border-radius: var(--radius-panel);
  background: linear-gradient(150deg, #122136 0%, #1c314e 58%, #341621 100%);
  color: var(--color-white);
  box-shadow: var(--shadow-md);
}

.vision__preview-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.vision__preview-kicker {
  color: var(--color-gold-light);
  font-size: 11px;
  letter-spacing: 0.14em;
}

.vision__preview-title {
  margin-top: 2px;
  color: var(--color-white);
  font-size: var(--fs-20);
}

.vision__badge {
  padding: 4px 10px;
  border: 1px solid rgba(231, 207, 154, 0.45);
  border-radius: var(--radius-pill);
  background: rgba(198, 159, 85, 0.2);
  color: var(--color-gold-light);
  font-size: 11px;
  font-weight: var(--fw-semibold);
}

.demand-list {
  display: grid;
  gap: 10px;
  margin-top: var(--space-4);
}

.demand-card {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease);
}

.demand-card.is-open,
.demand-card:hover {
  border-color: rgba(231, 207, 154, 0.5);
  background: rgba(255, 255, 255, 0.1);
}

.demand-card__trigger {
  display: block;
  width: 100%;
  padding: 13px 15px;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
}

.demand-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}

.demand-card__district {
  color: var(--color-gold-light);
  font-weight: var(--fw-semibold);
}

.demand-card__status {
  color: rgba(230, 226, 216, 0.68);
  font-size: 11px;
}

.demand-card__title {
  margin-top: 5px;
  color: var(--color-white);
  font-size: var(--fs-16);
}

.demand-card__unit {
  margin-top: 4px;
  color: rgba(230, 226, 216, 0.76);
  font-size: var(--fs-12);
}

.demand-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.demand-card__tags span {
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.88);
  font-size: 11px;
}

.demand-card__flow {
  padding: 10px 15px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(10, 18, 30, 0.28);
}

.demand-card__flow-title {
  color: var(--color-gold-light);
  font-size: 12px;
  font-weight: var(--fw-semibold);
}

.demand-card__flow ol {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 8px;
}

.demand-card__flow li {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12px;
  color: rgba(242, 240, 234, 0.86);
}

.demand-card__flow li span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-gold);
  color: #1c1408;
  font-size: 11px;
  font-weight: var(--fw-bold);
}

@media (max-width: 960px) {
  .vision__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .demand-card__flow ol {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}
</style>
