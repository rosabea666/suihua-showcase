<script setup>
import { useSiteData } from '../composables/useSiteData.js'

const { meta } = useSiteData()
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <p class="site-footer__name">{{ meta.siteName }} · {{ meta.siteSubtitle }}</p>
      <p class="site-footer__note">{{ meta.footerNote }}</p>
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
  padding-block: var(--space-12);
  background: var(--ink);
  color: var(--footer-text);
}

.site-footer__name {
  color: var(--color-white);
  font-family: var(--font-serif);
  font-size: var(--fs-18);
  font-weight: var(--fw-semibold);
}

.site-footer__note {
  margin-top: var(--space-3);
  font-size: var(--fs-14);
}

.site-footer__disclaimer {
  margin-top: var(--space-6);
  padding-top: var(--space-4);
  border-top: 1px solid var(--footer-rule);
  color: var(--footer-muted);
  font-size: var(--fs-12);
}

.site-footer__icp {
  margin-top: var(--space-2);
  font-size: var(--fs-12);
}
</style>
