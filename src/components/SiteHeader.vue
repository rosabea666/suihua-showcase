<script setup>
import { useSiteData } from '../composables/useSiteData.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'
import { SECTION } from '../config.js'

const { meta } = useSiteData()
const { activeId, scrollTo } = useSectionScroll()
</script>

<template>
  <header class="site-header">
    <div class="container site-header__inner">
      <button type="button" class="site-header__brand" @click="scrollTo(SECTION.overview)">
        <span class="site-header__mark" aria-hidden="true"></span>
        <span class="site-header__name">{{ meta.siteName }}</span>
        <span class="site-header__sub">{{ meta.siteSubtitle }}</span>
      </button>
      <nav class="site-header__nav" aria-label="主导航">
        <button
          v-for="item in meta.nav"
          :key="item.target"
          type="button"
          class="site-header__link"
          :class="{ 'is-active': activeId === item.target }"
          @click="scrollTo(item.target)"
        >
          {{ item.label }}
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid var(--line);
  background: var(--bg-paper-translucent);
  /* 显式保留前缀：Safari 18 之前只认 -webkit-backdrop-filter，
     lightningcss 会自动补，esbuild 不会。写死后两种压缩器输出一致。 */
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.site-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  min-height: var(--header-h);
}

.site-header__brand {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-2);
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
}

.site-header__mark {
  width: 3px;
  height: 18px;
  background: var(--color-crimson);
  transition: transform var(--dur-micro) var(--ease);
}

.site-header__brand:hover .site-header__mark {
  transform: scaleY(1.2);
}

.site-header__name {
  font-family: var(--font-serif);
  font-size: var(--fs-18);
  font-weight: var(--fw-semibold);
  white-space: nowrap;
}

.site-header__sub {
  color: var(--text-muted);
  font-size: var(--fs-14);
  white-space: nowrap;
}

.site-header__nav {
  display: flex;
  gap: var(--space-1);
  min-width: 0;
}

.site-header__link {
  position: relative;
  padding: var(--space-2) var(--space-3);
  border: 0;
  background: none;
  color: var(--text-muted);
  font-size: var(--fs-16);
  white-space: nowrap;
  transition: color var(--dur-micro) var(--ease);
}

.site-header__link::after {
  content: '';
  position: absolute;
  right: var(--space-3);
  bottom: 0;
  left: var(--space-3);
  height: 2px;
  background: var(--color-crimson);
  opacity: 0;
  transform: scaleX(0.35);
  transform-origin: center;
  transition:
    opacity var(--dur-micro) var(--ease),
    transform var(--dur-panel) var(--ease);
}

.site-header__link:hover {
  color: var(--text-main);
}

.site-header__link.is-active {
  color: var(--color-crimson);
  font-weight: var(--fw-semibold);
}

.site-header__link.is-active::after {
  opacity: 1;
  transform: scaleX(1);
}

@media (max-width: 768px) {
  .site-header__inner {
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    padding-block: var(--space-2);
  }

  .site-header__sub {
    display: none;
  }

  .site-header__nav {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
