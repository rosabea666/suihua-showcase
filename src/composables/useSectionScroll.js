// 导航锚点滚动 + 当前板块高亮
import { onMounted, ref } from 'vue'

const activeId = ref('')
let observer = null

function startWatching() {
  if (observer || typeof document === 'undefined') return
  const sections = [...document.querySelectorAll('main section[id]')]
  if (sections.length === 0) return

  activeId.value = sections[0].id
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) activeId.value = visible.target.id
    },
    { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.25, 0.5] },
  )
  sections.forEach((section) => observer.observe(section))
}

function scrollTo(id) {
  const target = document.getElementById(id)
  if (!target) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

export function useSectionScroll() {
  onMounted(startWatching)
  return { activeId, scrollTo }
}
