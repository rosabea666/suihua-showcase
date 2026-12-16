import { onBeforeUnmount, onMounted } from 'vue'

export function useScrollReveal(selector = '[data-reveal]') {
  let observer = null

  onMounted(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-revealed')
          observer?.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.08 },
    )

    const viewportLine = window.innerHeight * 0.94
    for (const element of document.querySelectorAll(selector)) {
      // 首屏附近的内容直接显示，避免刷新后出现迟到的闪烁。
      if (element.getBoundingClientRect().top < viewportLine) continue
      element.classList.add('reveal-ready')
      observer.observe(element)
    }
  })

  onBeforeUnmount(() => observer?.disconnect())
}
