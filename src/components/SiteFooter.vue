<script setup>
import { useSiteData } from '../composables/useSiteData.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'

const { meta, stats } = useSiteData()
const { scrollTo } = useSectionScroll()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__ribbon" aria-hidden="true"></div>
    <div class="container site-footer__inner">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <p class="site-footer__name">{{ meta.siteName }} · {{ meta.siteSubtitle }}</p>
          <p class="site-footer__note">{{ meta.footerNote }}</p>
        </div>

        <nav class="site-footer__nav" aria-label="页脚快捷导航">
          <button
            v-for="item in meta.nav"
            :key="`f-${item.target}`"
            type="button"
            class="site-footer__link"
            @click="scrollTo(item.target)"
          >
            {{ item.label }}
          </button>
        </nav>
      </div>

      <div class="site-footer__stats">
        <span>收录队伍 {{ stats.teamCount }} 支</span>
        <span>·</span>
        <span>覆盖县市区 {{ stats.districtCount }} 个</span>
        <span>·</span>
        <span>实践点位 {{ stats.siteCount }} 个</span>
        <span>·</span>
        <span>对接单位 {{ stats.partnerCount }} 家</span>
      </div>

      <p class="site-footer__disclaimer">{{ meta.mapDisclaimer }}</p>

      <!-- ICP 备案号：备案通过后在 meta.json 填 icp，这里会自动显示并链接到工信部查询页 -->
      <p v-if="meta.icp" class="site-footer__icp">
        <a :href="meta.icpUrl" target="_blank" rel="noopener noreferrer">{{ meta.icp }}</a>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--color-navy);
  color: var(--footer-text);
}

.site-footer__ribbon {
  height: 3px;
  background: linear-gradient(90deg, var(--color-crimson) 0%, var(--color-gold) 65%, transparent 100%);
}

.site-footer__inner {
  padding-block: var(--space-10) var(--space-8);
}

.site-footer__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-5);
}

.site-footer__brand {
  max-width: 44em;
}

.site-footer__name {
  color: var(--color-white);
  font-family: var(--font-serif);
  font-size: var(--fs-20);
  font-weight: var(--fw-bold);
}

.site-footer__note {
  margin-top: var(--space-2);
  color: rgba(230, 226, 216, 0.8);
  font-size: var(--fs-14);
}

.site-footer__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.site-footer__link {
  padding: 6px 12px;
  border: 1px solid var(--footer-rule);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.04);
  color: var(--footer-text);
  font-size: var(--fs-13);
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease),
    color var(--dur-micro) var(--ease);
}

.site-footer__link:hover {
  border-color: var(--color-gold);
  background: rgba(198, 159, 85, 0.16);
  color: var(--color-gold-light);
}

.site-footer__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: var(--space-5);
  color: var(--color-gold-light);
  font-size: var(--fs-13);
}

.site-footer__disclaimer {
  margin-top: var(--space-5);
  padding-top: var(--space-4);
  border-top: 1px solid var(--footer-rule);
  color: var(--footer-muted);
  font-size: var(--fs-12);
  line-height: 1.65;
}

.site-footer__icp {
  margin-top: var(--space-2);
  font-size: var(--fs-12);
}

@media (max-width: 768px) {
  .site-footer__inner {
    padding-block: var(--space-8) var(--space-6);
  }
}
</style>
