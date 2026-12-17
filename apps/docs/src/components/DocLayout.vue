<template>
  <div class="pf-page pf-doc">
    <div class="pf-wash" aria-hidden="true"></div>
    <div class="pf-grain" aria-hidden="true"></div>
    <div ref="content" class="pf-page__inner pf-doc__inner">
      <nav class="contents" aria-label="本页目录" @keydown.esc="expanded = false">
        <button type="button" :aria-expanded="expanded" @click="expanded = !expanded">
          目录 · {{ activeTitle }} <span>{{ expanded ? '−' : '+' }}</span>
        </button>
        <div :class="{ expanded }">
          <strong>本页目录</strong>
          <RouterLink
            v-for="section in sections"
            :key="section.id"
            :to="{ hash: '#' + section.id }"
            :aria-current="active === section.id ? 'location' : undefined"
            @click="expanded = false"
            >{{ section.title }}</RouterLink
          >
        </div>
      </nav>
      <slot />
      <nav class="adjacent" aria-label="相邻组件">
        <RouterLink v-if="previous" :to="previous.route" class="pf-textlink"
          >← {{ previous.label }}</RouterLink
        >
        <RouterLink v-if="next" :to="next.route" class="pf-textlink next">{{ next.label }} →</RouterLink>
      </nav>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import { publishedComponents } from '../data/component-registry'
const route = useRoute()
const index = publishedComponents.findIndex((entry) => entry.route === route.path)
const previous = publishedComponents[index - 1]
const next = publishedComponents[index + 1]
const content = ref<HTMLElement>()
const expanded = ref(false)
const sections = ref<{ id: string; title: string }[]>([])
const active = ref('')
const activeTitle = computed(() => sections.value.find((section) => section.id === active.value)?.title)
let headings: HTMLElement[] = []
function update() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  const visible = headings.filter((el) => el.getBoundingClientRect().top <= 180)
  active.value = (bottom ? headings.at(-1) : (visible.at(-1) ?? headings[0]))?.id ?? ''
}
onMounted(() => {
  headings = Array.from(content.value!.querySelectorAll<HTMLElement>('.pf-doc__section > h2[id]'))
  sections.value = headings.map((el) => ({ id: el.id, title: el.innerText }))
  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
})
</script>
<style scoped lang="scss">
.pf-doc__inner {
  max-width: 980px;
}
.adjacent {
  display: flex;
  justify-content: space-between;
  margin: 48px 0 80px;
  border-top: 1px solid var(--pf-line);
  padding-top: 24px;
}
.adjacent .next {
  margin-left: auto;
}
.contents {
  position: sticky;
  top: 104px;
  z-index: 5;
  height: 0;
  left: auto;
  font-size: 13px;
}
.contents div {
  position: absolute;
  left: calc(100% + 32px);
  width: 174px;
  border-left: 1px solid var(--pf-line);
  max-height: calc(100dvh - 134px);
  overflow: auto;
}
.contents strong,
.contents a {
  display: block;
  padding: 7px 12px;
  color: var(--pf-text-soft);
  text-decoration: none;
}
.contents strong {
  color: var(--pf-text);
  margin-bottom: 6px;
}
.contents a:hover,
.contents a[aria-current] {
  color: var(--pf-accent);
  box-shadow: inset 2px 0 var(--pf-accent);
}
.contents button {
  display: none;
}
@media (max-width: 1360px) {
  .contents {
    top: var(--app-header-h);
    height: auto;
    background: var(--pf-bg);
    border-bottom: 1px solid var(--pf-line);
  }
  .contents button {
    display: flex;
    justify-content: space-between;
    background: none;
    color: var(--pf-text-soft);
    border: 0;
    padding: 12px 0;
    width: 100%;
    cursor: pointer;
  }
  .contents div {
    display: none;
    left: 0;
    width: 100%;
    background: var(--pf-surface);
    padding: 8px;
    box-shadow: 0 10px 20px #0002;
    max-height: 55dvh;
  }
  .contents div.expanded {
    display: block;
  }
  .contents strong {
    display: none;
  }
  .contents a {
    padding: 11px;
  }
}
</style>
