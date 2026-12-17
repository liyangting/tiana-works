import { nextTick } from 'vue'
import { START_LOCATION, type Router } from 'vue-router'

// 同一作品可能同时出现在首页轮播和下方列表，只有当前可见的那张参与过渡。
function visibleWork(key: string) {
  const candidates = document.querySelectorAll<HTMLElement>(`[data-work="${CSS.escape(key)}"]`)
  const header = document.querySelector('.app-header')?.getBoundingClientRect().bottom ?? 0
  let best: HTMLElement | undefined
  let bestHeight = 0
  for (const el of candidates) {
    const rect = el.getBoundingClientRect()
    const height = Math.min(innerHeight, rect.bottom) - Math.max(header, rect.top)
    if (height > bestHeight) {
      bestHeight = height
      best = el
    }
  }
  return best
}

function listing(path: string) {
  return path === '/' || path === '/components'
}

export function installPageMotion(router: Router) {
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let running: ViewTransition | undefined
  let clearNames: (() => void) | undefined
  const complete = new WeakMap<object, () => void>()

  router.beforeResolve((to, from) => {
    if (from === START_LOCATION || to.path === from.path) return
    running?.skipTransition()
    clearNames?.()
    if (reduced.matches || document.hidden || document.fullscreenElement) return
    if (!document.startViewTransition) return

    const back = listing(to.path) && !listing(from.path)
    const detail = back ? from : to
    const key = detail.path === '/projects' ? detail.hash : detail.path
    const source = key && (back || listing(from.path)) ? visibleWork(key) : undefined
    const name = detail.path === '/projects' ? 'case-title' : 'work-preview'
    if (source) source.style.viewTransitionName = name
    root.dataset.pageTransition = back ? 'back' : 'forward'

    // 等异步路由加载完再截取旧页面。放行导航后，等待 Vue 渲染和路由滚动恢复。
    return new Promise<void>((proceed) => {
      let target: HTMLElement | undefined
      const transition = document.startViewTransition(async () => {
        await new Promise<void>((done) => {
          complete.set(to, done)
          proceed()
        })
        await nextTick()
        await new Promise<void>((resolve) => setTimeout(resolve, 0))
        if (running !== transition || !source) return
        target = visibleWork(key)
        if (target) target.style.viewTransitionName = name
      })
      running = transition
      clearNames = () => {
        source?.style.removeProperty('view-transition-name')
        target?.style.removeProperty('view-transition-name')
        clearNames = undefined
      }
      const cleanup = () => {
        if (running !== transition) return
        running = undefined
        delete root.dataset.pageTransition
        clearNames?.()
      }
      transition.finished.then(cleanup, cleanup)
    })
  })
  function finish(to: object) {
    complete.get(to)?.()
    complete.delete(to)
  }
  router.afterEach(finish)
  router.onError((_error, to) => finish(to))
}
