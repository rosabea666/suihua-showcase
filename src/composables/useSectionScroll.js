// 导航锚点滚动 + 当前板块高亮 + 顶部阅读进度条
import { onMounted, ref } from 'vue'

const activeId = ref('overview')
const scrollProgress = ref(0)
const isScrolled = ref(false)
let initialized = false

function updateScroll() {
  if (typeof window === 'undefined') return
  const y = window.scrollY || 0
  isScrolled.value = y > 24
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  scrollProgress.value = Math.min(1, Math.max(0, y / max))
}

function startWatching() {
  if (initialized || typeof document === 'undefined') return
  initialized = true

  const sections = [...document.querySelectorAll('main section[id]')]
  if (sections.length > 0) {
    activeId.value = sections[0].id
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
          if (visible) activeId.value = visible.target.id
        },
        { rootMargin: '-18% 0px -56% 0px', threshold: [0, 0.2, 0.45] },
      )
      sections.forEach((section) => observer.observe(section))
    }
  }

  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
  window.addEventListener('resize', updateScroll, { passive: true })
}

function scrollTo(id) {
  if (typeof document === 'undefined') return
  const target = document.getElementById(id)
  if (!target) return
  // 直接跳转某板块时立即显现其中等待滚动的元素，避免出现短暂空白
  for (const el of target.querySelectorAll('.reveal-ready')) {
    el.classList.add('is-revealed')
  }
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

export function useSectionScroll() {
  onMounted(startWatching)
  return { activeId, scrollProgress, isScrolled, scrollTo }
}
