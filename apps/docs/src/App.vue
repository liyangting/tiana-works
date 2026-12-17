<template>
  <el-container class="app-shell">
    <el-header class="app-header">
      <RouterLink to="/" class="app-brand">Tiana</RouterLink>

      <nav class="app-nav" aria-label="主导航" :style="{ '--active-index': activeIndex }">
        <RouterLink
          v-for="(page, index) in pages"
          :key="page.path"
          :to="page.path"
          :aria-current="activeIndex === index ? 'page' : undefined"
        >
          {{ page.label }}
        </RouterLink>
      </nav>

      <div class="app-actions">
        <button
          type="button"
          class="theme-toggle"
          role="switch"
          aria-label="深色模式"
          :aria-checked="isDark"
          :title="isDark ? '切换至浅色模式' : '切换至深色模式'"
          @click="toggleTheme"
        >
          <Sunny aria-hidden="true" />
          <Moon aria-hidden="true" />
        </button>
        <el-link
          class="app-github"
          href="https://github.com/liyangting/tiana-works"
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </el-link>
      </div>
    </el-header>

    <el-main class="app-main">
      <RouterView />
    </el-main>
  </el-container>
  <AuroraCursor />
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import AuroraCursor from './components/AuroraCursor.vue'
import { useRoute } from 'vue-router'
import { Moon, Sunny } from '@element-plus/icons-vue'

const route = useRoute()
const isDark = ref(document.documentElement.classList.contains('dark'))

const pages = [
  { path: '/', label: '简介' },
  { path: '/projects', label: '项目' },
  { path: '/components', label: '组件' },
  { path: '/about', label: '关于我' },
]
const activeIndex = computed(() =>
  pages.findIndex(({ path }) => route.path === path || route.path.startsWith(path + '/')),
)

function applyTheme() {
  isDark.value = !isDark.value
  const root = document.documentElement
  root.classList.toggle('dark', isDark.value)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--pf-bg').trim())
  try {
    localStorage.setItem('pf-theme', isDark.value ? 'dark' : 'light')
  } catch {
    // 本地存储受限时仍可在当前页面切换。
  }
  return nextTick()
}

function toggleTheme(event: MouseEvent) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    void applyTheme()
    return
  }
  // 键盘触发时从开关中心展开。
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = event.detail ? event.clientX : rect.left + rect.width / 2
  const y = event.detail ? event.clientY : rect.top + rect.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const style = document.documentElement.style
  style.setProperty('--theme-origin', `${x}px ${y}px`)
  style.setProperty('--theme-radius', `${radius}px`)
  document.startViewTransition(applyTheme)
}
</script>
