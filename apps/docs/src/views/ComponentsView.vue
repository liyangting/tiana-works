<template>
  <main class="pf-page pf-components-page">
    <div class="pf-wash" aria-hidden="true"></div>
    <div class="pf-grain" aria-hidden="true"></div>
    <div class="pf-page__inner">
      <header class="pf-page-hero">
        <p class="pf-kicker">Components</p>
        <h1 class="pf-page-title">组件作品</h1>
        <p class="pf-page-lead">已发布的组件均可在线体验，也可以独立运行、构建和集成。</p>
      </header>
      <div class="toolbar">
        <div class="filters" role="group" aria-label="按分类筛选">
          <button
            v-for="item in categories"
            :key="item"
            type="button"
            :aria-pressed="category === item"
            @click="change(item, list)"
          >
            {{ item }}
          </button>
        </div>
        <div class="modes" role="group" aria-label="展示方式">
          <button type="button" :aria-pressed="!list" @click="change(category, false)">
            <Grid aria-hidden="true" />画廊
          </button>
          <button type="button" :aria-pressed="list" @click="change(category, true)">
            <List aria-hidden="true" />列表
          </button>
        </div>
      </div>
      <div ref="gallery" :class="{ list }">
        <span class="sr" role="status">{{ category }}，共 {{ resultCount }} 个组件</span>
        <section v-for="group in groups" :key="group.title">
          <h2>
            {{ group.title }} <small>{{ group.items.length }}</small>
          </h2>
          <div class="pf-component-grid">
            <ComponentCard v-for="entry in group.items" :key="entry.name" :entry="entry" :list="list" />
          </div>
        </section>
      </div>
    </div>
  </main>
</template>
<script lang="ts">
// 详情页返回时复原本次访问选择，以便路由能恢复滚动位置。
let lastView = { category: '全部', list: false }
</script>
<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import { Grid, List } from '@element-plus/icons-vue'
import ComponentCard from '../components/ComponentCard.vue'
import { componentRegistry, publishedComponents, plannedComponents } from '../data/component-registry'
const gallery = ref<HTMLElement>()
const list = ref(lastView.list)
const category = ref(lastView.category)
const categories = ['全部', ...new Set(componentRegistry.map((item) => item.category))]
const groups = computed(() =>
  [
    { title: '已发布', items: publishedComponents },
    { title: '规划中', items: plannedComponents },
  ]
    .map((group) => ({
      ...group,
      items: group.items.filter((entry) => category.value === '全部' || entry.category === category.value),
    }))
    .filter((group) => group.items.length),
)
const resultCount = computed(() => groups.value.reduce((total, group) => total + group.items.length, 0))

// 记录重排前后的边界，卡片从原位置过渡到新的网格或列表位置。
async function change(filter: string, rows: boolean) {
  if (filter === category.value && rows === list.value) return
  const cards = () => Array.from(gallery.value?.querySelectorAll<HTMLElement>('.pf-component-card') ?? [])
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const before = new Map<HTMLElement, DOMRect>()
  if (animate)
    for (const el of cards()) {
      before.set(el, el.getBoundingClientRect())
      el.getAnimations()
        .filter((a) => a.id === 'layout')
        .forEach((a) => a.cancel())
    }
  lastView = { category: filter, list: rows }
  category.value = filter
  list.value = rows
  if (!animate) return
  await nextTick()
  for (const [index, el] of cards().entries()) {
    const old = before.get(el)
    const rect = el.getBoundingClientRect()
    if (rect.top > innerHeight && (!old || old.top > innerHeight)) continue
    const from = old
      ? `translate(${old.left - rect.left}px,${old.top - rect.top}px) scale(${old.width / rect.width},${old.height / rect.height})`
      : 'translateY(16px) scale(.975)'
    el.animate(
      [
        { transformOrigin: 'top left', transform: from, opacity: old?.width === rect.width ? 1 : 0.35 },
        { transformOrigin: 'top left', transform: 'none', opacity: 1 },
      ],
      {
        id: 'layout',
        duration: 440,
        delay: index * 28,
        fill: 'backwards',
        easing: 'cubic-bezier(.22,.78,.24,1)',
      },
    )
  }
}
</script>
<style scoped lang="scss">
.toolbar,
.filters,
.modes,
.toolbar button {
  display: flex;
  align-items: center;
}
.toolbar {
  margin-top: 26px;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.filters {
  gap: 6px;
  flex-wrap: wrap;
}
.toolbar button {
  border: 0;
  background: none;
  color: var(--pf-text-soft);
  padding: 10px 14px;
  cursor: pointer;
  font: 14px var(--app-font);
  border-radius: 99px;
  gap: 6px;
}
.toolbar button:hover {
  color: var(--pf-accent);
  background: var(--pf-accent-soft);
}
.filters button[aria-pressed='true'] {
  background: var(--pf-accent);
  color: var(--pf-bg);
}
.modes {
  background: var(--pf-bg-soft);
  border: 1px solid var(--pf-line);
  padding: 3px;
  border-radius: 99px;
}
.modes button {
  padding: 8px 14px;
}
.modes svg {
  width: 15px;
  fill: currentColor;
}
.modes button[aria-pressed='true'] {
  background: var(--pf-surface);
  color: var(--pf-accent);
  box-shadow: 0 2px 6px #19235b13;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
h2 {
  font: 500 23px var(--pf-serif);
  margin: 32px 0 0;
}
small {
  font: 13px var(--pf-mono);
  color: var(--pf-text-dim);
  margin-left: 8px;
}
.pf-component-grid {
  padding: 24px 0 34px;
}
.list .pf-component-grid {
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
@media (max-width: 720px) {
  .toolbar {
    gap: 14px;
  }
  .filters {
    gap: 3px;
  }
  .toolbar button {
    padding: 9px 11px;
    font-size: 13px;
  }
  .modes {
    margin-left: auto;
  }
  .pf-component-grid {
    padding-bottom: 12px;
  }
  h2 {
    margin-top: 20px;
  }
}
</style>
