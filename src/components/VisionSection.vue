<script setup>
import { ref } from 'vue'
import SectionTitle from './SectionTitle.vue'

const activePillar = ref('teacher')
const previewDemandId = ref('demand-01')

const pillars = [
  {
    id: 'teacher',
    tag: '教师端协同',
    title: '“双带头人”领衔高大联合教研',
    desc: '依托绥化“强国行”综合实践区挂职德育与科技副校长及肇东思政讲师团，组织高校教师与县中教师共同备课、共研课题，并依据大学新生作业暴露的短板反向设计高中实践教案。',
  },
  {
    id: 'student',
    tag: '学生端赋能',
    title: '分层任务供给与四维成长档案',
    desc: '针对选考与未选考学生分类推送实践任务包，全过程记录走访证据、报告修改轨迹与“提出问题—运用理论—使用证据—提出建议”四维能力跃迁，破除县中唯高考成绩单一评价。',
  },
  {
    id: 'assistant',
    tag: '助教端接力',
    title: '“三下乡”大学生社团助教陪跑',
    desc: '依托高校团委暑期与寒假社会实践，大学生担任县中社团助教：假期线下带队开展居民访谈，开学后线上接力核查证据与批改建议书，形成大学—县中长效不断档育人闭环。',
  },
]

const sampleDemands = [
  {
    id: 'demand-01',
    district: '肇东市 · 高大联合教研',
    title: '《协商民主与基层微治理》跨学段同课异构与四维评价表共建',
    unit: '高校马克思主义学院 × 肇东思政讲师团',
    tags: ['联合备课', '课题共研', '评价标准对接'],
    status: '试点协同工单',
    steps: ['回访大一新生作业暴露短板', '双学段教师线上联合打磨教案', '嵌入县中课堂并沉淀评价标准'],
  },
  {
    id: 'demand-02',
    district: '北林区 · 学生分层实践',
    title: '《社区闲置空地该怎么用》选考与未选考混编调研及建议书撰写',
    unit: '绥化“强国行”综合实践区 × 县域试点高中',
    tags: ['选考深化', '未选考全覆盖', '社区实景课堂'],
    status: '示范任务包',
    steps: ['混编走访社区梳理停车与健身分歧', '未选考补基层民主 · 选考析协商民主', '大学生助教核查证据并提交社区反馈'],
  },
  {
    id: 'demand-03',
    district: '望奎县 · 助教线上接力',
    title: '县中理科班“长课间”微调研开学线上批改与大一实践回访追踪',
    unit: '高校“三下乡”社团助教团 × 县中实践社团',
    tags: ['社团助教', '证据核查', '升学回访'],
    status: '长效跟进机制',
    steps: ['假期线下带队完成一手访谈采集', '开学后线上两轮批改建议书证据链', '跟踪升入大学后首次思政实践适应度'],
  },
]
</script>

<template>
  <div class="vision container">
    <SectionTitle
      data-reveal
      index="04"
      kicker="DUAL-ACTOR DIGITAL COLLABORATION · 2.0"
      title="双主体协同机制与平台演进蓝图"
      description="面向“教师 + 学生 + 大学生助教”构建高大思政衔接数字协同闭环：当前以零依赖、易维护的静态原型支撑调研验证与教学示范，远期可平滑对接高校教研平台实现常态化揭榜结对。"
    />

    <div class="vision__grid" data-reveal>
      <!-- 左侧：三类主体协同能力柱 -->
      <div class="vision__pillars" role="tablist" aria-label="双主体协同核心能力">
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

      <!-- 右侧：交互式协同工单与任务认领原型 -->
      <div class="vision__preview">
        <div class="vision__preview-head">
          <div>
            <p class="vision__preview-kicker">INTERACTIVE WORKFLOW PROTOTYPE</p>
            <h3 class="vision__preview-title">「高大思政衔接」教研与实践协同大厅 · 界面原型</h3>
          </div>
          <span class="vision__badge">协同闭环演示</span>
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
              <p class="demand-card__unit">协同主体：{{ item.unit }}</p>
              <div class="demand-card__tags">
                <span v-for="t in item.tags" :key="t">{{ t }}</span>
              </div>
            </button>

            <div v-if="previewDemandId === item.id" class="demand-card__flow">
              <p class="demand-card__flow-title">高大衔接三步运行闭环：</p>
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
