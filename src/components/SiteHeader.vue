<script setup>
import { useSiteData } from '../composables/useSiteData.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'
import { SECTION } from '../config.js'

const { meta } = useSiteData()
const { activeId, scrollProgress, isScrolled, scrollTo } = useSectionScroll()
</script>

<template>
  <header class="site-header" :class="{ 'is-scrolled': isScrolled }">
    <div class="site-header__ribbon" aria-hidden="true"></div>
    <div class="container site-header__inner">
      <button type="button" class="site-header__brand" @click="scrollTo(SECTION.overview)">
        <span class="site-header__emblem" aria-hidden="true">
          <svg viewBox="0 0 28 28" width="26" height="26" fill="none">
            <rect x="1.5" y="1.5" width="25" height="25" rx="7" fill="url(#emblemGrad)" />
            <rect
              x="2.5"
              y="2.5"
              width="23"
              height="23"
              rx="6"
              stroke="rgba(231,207,154,0.65)"
              stroke-width="1"
            />
            <polygon points="14,5.5 16.2,11.2 22,11.8 17.4,15.6 18.8,21.5 14,18.2 9.2,21.5 10.6,15.6 6,11.8 11.8,11.2" fill="#E7CF9A" />
            <defs>
              <linearGradient id="emblemGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop stop-color="#A81E2A" />
                <stop offset="1" stop-color="#5B0E17" />
              </linearGradient>
            </defs>
          </svg>
        </span>
        <span class="site-header__brand-text">
          <span class="site-header__name">{{ meta.siteName }}</span>
          <span class="site-header__sub">{{ meta.siteSubtitle }}</span>
        </span>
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

      <div class="site-header__actions">
        <button
          type="button"
          class="btn btn--primary btn--small site-header__cta"
          @click="scrollTo(SECTION.map)"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
            <circle cx="8" cy="7" r="2.2" stroke="currentColor" stroke-width="1.5" />
            <path
              d="M8 14.2C8 14.2 13 10.2 13 6.8C13 4.04 10.76 1.8 8 1.8C5.24 1.8 3 4.04 3 6.8C3 10.2 8 14.2 8 14.2Z"
              stroke="currentColor"
              stroke-width="1.5"
            />
          </svg>
          <span>结对沙盘</span>
        </button>
      </div>
    </div>

    <div class="site-header__progress" aria-hidden="true">
      <span
        class="site-header__progress-bar"
        :style="{ transform: `scaleX(${scrollProgress})` }"
      ></span>
    </div>
  </header>

  <!-- 移动端底部类小程序导航条，兼顾单手操作体验 -->
  <nav class="mobile-tabbar" aria-label="移动端快捷导航">
    <button
      v-for="item in meta.nav"
      :key="item.target"
      type="button"
      class="mobile-tabbar__item"
      :class="{ 'is-active': activeId === item.target }"
      @click="scrollTo(item.target)"
    >
      <span class="mobile-tabbar__dot" aria-hidden="true"></span>
      <span>{{ item.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 30;
  border-bottom: 1px solid rgba(18, 33, 54, 0.08);
  background: var(--bg-paper-translucent);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  transition:
    background-color var(--dur-panel) var(--ease),
    box-shadow var(--dur-panel) var(--ease);
}

.site-header.is-scrolled {
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 10px 30px -22px rgba(18, 33, 54, 0.4);
}

.site-header__ribbon {
  height: 3px;
  background: linear-gradient(90deg, #5e0f18 0%, #a41d29 45%, #c69f55 78%, #1d3554 100%);
}

.site-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  height: var(--header-h);
}

.site-header__brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
}

.site-header__emblem {
  display: inline-flex;
  flex-shrink: 0;
  transition: transform var(--dur-panel) var(--ease-spring);
}

.site-header__brand:hover .site-header__emblem {
  transform: scale(1.06) rotate(-3deg);
}

.site-header__brand-text {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.site-header__name {
  font-family: var(--font-serif);
  font-size: clamp(16px, 1.5vw, 19px);
  font-weight: var(--fw-bold);
  color: var(--color-navy);
  white-space: nowrap;
}

.site-header__sub {
  padding: 2px 9px;
  border: 1px solid rgba(198, 159, 85, 0.35);
  border-radius: var(--radius-pill);
  background: var(--color-gold-soft);
  color: var(--color-gold-deep);
  font-size: var(--fs-12);
  font-weight: var(--fw-medium);
  white-space: nowrap;
}

.site-header__nav {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.72);
}

.site-header__link {
  position: relative;
  padding: 7px 16px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--fs-14);
  font-weight: var(--fw-medium);
  white-space: nowrap;
  transition:
    color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease);
}

.site-header__link:hover:not(.is-active) {
  color: var(--color-crimson);
  background: rgba(158, 27, 36, 0.06);
}

.site-header__link.is-active {
  background: var(--color-crimson);
  color: var(--color-white);
  font-weight: var(--fw-semibold);
  box-shadow: 0 6px 14px -8px rgba(158, 27, 36, 0.9);
}

.site-header__actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.site-header__progress {
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 2px;
  background: transparent;
  overflow: hidden;
}

.site-header__progress-bar {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, var(--color-crimson), var(--color-gold));
  transform-origin: left center;
  transition: transform 80ms linear;
}

/* 移动端底部导航栏（默认桌面隐藏） */
.mobile-tabbar {
  display: none;
}

@media (max-width: 1024px) {
  .site-header__sub {
    display: none;
  }
}

@media (max-width: 768px) {
  .site-header__nav {
    display: none;
  }

  .site-header__cta {
    min-height: 34px;
    padding: 5px 12px;
    font-size: var(--fs-12);
  }

  .mobile-tabbar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 35;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 2px;
    padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--line);
    background: rgba(255, 255, 255, 0.96);
    -webkit-backdrop-filter: blur(14px);
    backdrop-filter: blur(14px);
    box-shadow: 0 -8px 24px -16px rgba(18, 33, 54, 0.25);
  }

  .mobile-tabbar__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 46px;
    padding: 4px 2px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--text-muted);
    font-size: 12px;
    font-weight: var(--fw-medium);
    transition:
      color var(--dur-micro) var(--ease),
      background-color var(--dur-micro) var(--ease);
  }

  .mobile-tabbar__dot {
    width: 18px;
    height: 3px;
    border-radius: 999px;
    background: rgba(18, 33, 54, 0.14);
    transition:
      width var(--dur-panel) var(--ease),
      background-color var(--dur-micro) var(--ease);
  }

  .mobile-tabbar__item.is-active {
    background: var(--color-crimson-soft);
    color: var(--color-crimson);
    font-weight: var(--fw-semibold);
  }

  .mobile-tabbar__item.is-active .mobile-tabbar__dot {
    width: 24px;
    background: var(--color-crimson);
  }
}
</style>
