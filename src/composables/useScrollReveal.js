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
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )

    const viewportLine = window.innerHeight * 0.94
    for (const element of document.querySelectorAll(selector)) {
      const delay = element.getAttribute('data-reveal-delay')
      if (delay) element.style.setProperty('--reveal-delay', `${delay}ms`)
      if (element.getBoundingClientRect().top < viewportLine) continue
      element.classList.add('reveal-ready')
      observer.observe(element)
    }
  })

  onBeforeUnmount(() => observer?.disconnect())
}
