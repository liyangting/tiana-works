import { installPageMotion } from './page-motion'
import { publishedComponents } from '../data/component-registry'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
    { path: '/projects', name: 'projects', component: () => import('../views/ProjectsView.vue') },
    { path: '/components', name: 'components', component: () => import('../views/ComponentsView.vue') },
    {
      path: '/components/gacha-lottery',
      name: 'gacha-lottery',
      component: () => import('../views/GachaLotteryView.vue'),
    },
    {
      path: '/components/waterfall',
      name: 'waterfall',
      component: () => import('../views/WaterfallView.vue'),
    },
    {
      path: '/components/knowledge-graph',
      name: 'knowledge-graph',
      component: () => import('../views/KnowledgeGraphView.vue'),
    },
    {
      path: '/components/stream-text',
      name: 'stream-text',
      component: () => import('../views/StreamTextView.vue'),
    },
    { path: '/about', name: 'about', component: () => import('../views/AboutView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.name === 'projects' && to.path === from.path && from.hash && !to.hash) return false
    if (to.hash) {
      return {
        el: to.hash,
        top: to.hash.startsWith('#doc-') ? 144 : 96,
        behavior:
          to.path !== from.path ||
          (to.name === 'projects' && from.hash) ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
      }
    }
    return { top: 0 }
  },
})

installPageMotion(router)

const pages: Record<string, string> = {
  '/projects': '项目经验',
  '/components': '组件作品',
  '/about': '关于我',
}
const summary = document.querySelector('meta[name="description"]')
const defaultSummary = summary?.getAttribute('content') ?? ''
router.afterEach((to) => {
  const component = publishedComponents.find((entry) => entry.route === to.path)
  const title = component ? component.name + ' · ' + component.label : pages[to.path]
  document.title = title ? title + ' | Tiana · 李杨婷' : 'Tiana · 李杨婷'
  summary?.setAttribute('content', component?.description ?? defaultSummary)
})
export default router
