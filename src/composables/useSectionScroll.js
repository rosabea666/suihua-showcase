// 导航锚点滚动 + 当前板块高亮 + 顶部阅读进度条
import { onMounted, ref } from 'vue'

const activeId = ref('overview')
const scrollProgress = ref(0)
const isScrolled = ref(false)
let initialized = false
let sectionEls = []

function updateScroll() {
  if (typeof window === 'undefined') return
  const y = window.scrollY || 0
  isScrolled.value = y > 24
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  scrollProgress.value = Math.min(1, Math.max(0, y / max))

  if (sectionEls.length > 0) {
    const threshold = Math.min(180, window.innerHeight * 0.28)
    let current = sectionEls[0].id
    for (const el of sectionEls) {
      if (el.getBoundingClientRect().top <= threshold) {
        current = el.id
      }
    }
    activeId.value = current
  }
}

function startWatching() {
  if (initialized || typeof document === 'undefined') return
  initialized = true

  sectionEls = [...document.querySelectorAll('main section[id]')]
  if (sectionEls.length > 0) {
    activeId.value = sectionEls[0].id
  }

  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
  window.addEventListener('resize', updateScroll, { passive: true })
}

function scrollTo(id) {
  if (typeof document === 'undefined') return
  const target = document.getElementById(id)
  if (!target) return
  activeId.value = id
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
