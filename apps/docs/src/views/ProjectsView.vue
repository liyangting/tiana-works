<template>
  <main class="pf-page pf-projects">
    <div class="pf-wash" aria-hidden="true"></div>
    <div class="pf-grain" aria-hidden="true"></div>

    <div class="pf-page__inner">
      <header class="pf-page-hero">
        <p class="pf-kicker">Projects</p>
        <h1 class="pf-page-title">项目经验</h1>
        <p class="pf-page-lead">从 AI 学习产品到企业级平台，记录项目中的职责、技术取舍和交付结果。</p>
        <p class="pf-page-note">
          {{ total }} 个项目 · {{ wide ? '悬停预览，点击展开详情' : '点击标题查看项目' }}
        </p>
      </header>

      <section
        v-for="group in groups"
        :key="group.category"
        class="pf-group"
        :aria-labelledby="`pf-group-${group.category}`"
      >
        <div class="pf-group__head">
          <h2 :id="`pf-group-${group.category}`">{{ group.category }}</h2>
          <span class="pf-group__count">{{ group.projects.length }} 个</span>
        </div>

        <div v-for="row in group.rows" :key="row.projects[0].slug" class="project-layout">
          <ul class="pf-acc">
            <li
              v-for="(project, index) in row.projects"
              :id="project.slug"
              :key="project.slug"
              class="pf-acc__item"
              :class="{
                'is-open': openSlug === project.slug,
                'is-preview': wide && row.preview.slug === project.slug,
              }"
              @pointerenter="previewProject($event, project)"
              @focusin="selectPreview(project)"
            >
              <h3 class="pf-acc__heading">
                <button
                  :id="`pf-acc-trigger-${project.slug}`"
                  class="pf-acc__trigger"
                  :data-cursor="openSlug === project.slug ? '收起 ↑' : '查看 ↗'"
                  type="button"
                  :aria-expanded="openSlug === project.slug"
                  :aria-controls="`pf-acc-panel-${project.slug}`"
                  @click="toggle(project)"
                >
                  <span class="pf-acc__index">{{ String(row.offset + index + 1).padStart(2, '0') }}</span>

                  <span class="pf-acc__body">
                    <span class="pf-acc__meta">
                      <span>{{ project.period }}</span>
                      <span>{{ project.role }}</span>
                      <span v-if="project.category === '个人项目'" class="pf-acc__audience">{{
                        project.audience
                      }}</span>
                      <span v-if="project.status === '进行中'">进行中</span>
                    </span>
                    <span class="pf-acc__title" :data-work="'#' + project.slug">{{ project.name }}</span>
                    <span class="pf-acc__subtitle">{{ project.subtitle }}</span>
                    <span v-if="wide" class="project-tags">
                      <span v-for="tag in project.tags" :key="tag">{{ tag }}</span>
                    </span>
                  </span>
                  <svg class="pf-acc__chevron" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M3 13 13 3M3 3h10v10"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
              </h3>

              <div
                :id="`pf-acc-panel-${project.slug}`"
                class="pf-acc__panel"
                :inert="openSlug !== project.slug"
                role="region"
                :aria-labelledby="`pf-acc-trigger-${project.slug}`"
              >
                <div class="pf-acc__panel-inner">
                  <div class="pf-acc__content">
                    <ProjectPreview
                      v-if="!wide && openSlug === project.slug"
                      class="project-inline"
                      :project="project"
                      :color="project.visual?.color ?? '#4259c6'"
                    />
                    <p class="pf-acc__summary">{{ project.summary }}</p>

                    <p v-if="project.links?.length" class="pf-acc__links">
                      <a
                        v-for="link in project.links"
                        :key="link.href"
                        :href="link.href"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {{ link.label }}
                        <span aria-hidden="true">↗</span>
                      </a>
                    </p>

                    <section
                      v-for="section in project.sections"
                      :key="section.title"
                      class="pf-project-section"
                    >
                      <h4>{{ section.title }}</h4>
                      <p v-if="section.body">{{ section.body }}</p>
                      <ul v-if="section.points?.length">
                        <li v-for="point in section.points" :key="point">{{ point }}</li>
                      </ul>
                    </section>
                  </div>
                </div>
              </div>
            </li>
          </ul>
          <aside
            v-if="wide"
            class="project-aside"
            :style="{ '--wash': row.preview.visual?.color }"
            :aria-label="row.preview.name + '项目预览'"
          >
            <ProjectPreview :project="row.preview" :color="row.preview.visual?.color ?? '#4259c6'" />
          </aside>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProjectPreview from '../components/ProjectPreview.vue'
import { projectCategories, projectRegistry, findProject, type ProjectEntry } from '../data/project-registry'

const route = useRoute()
const router = useRouter()

// 每段展示两个项目。剩下三个时放在一起，避免最后一段只有一个标题。
function makeRows(projects: ProjectEntry[]) {
  const rows = []
  for (let offset = 0; offset < projects.length;) {
    const count = projects.length - offset === 3 ? 3 : 2
    const items = projects.slice(offset, offset + count)
    rows.push({ offset, projects: items, preview: items[0] })
    offset += count
  }
  return rows
}

const groups = ref(
  projectCategories
    .map((category) => {
      const projects = projectRegistry.filter((project) => project.category === category)
      return { category, projects, rows: makeRows(projects) }
    })
    .filter((group) => group.projects.length),
)

function selectPreview(project: ProjectEntry) {
  const group = groups.value.find((group) => group.category === project.category)
  const row = group?.rows.find((row) => row.projects.some((item) => item.slug === project.slug))
  if (row) row.preview = project
}

const total = computed(() => projectRegistry.length)

const desktop = matchMedia('(min-width:941px)')
const wide = ref(desktop.matches)
const syncWidth = () => (wide.value = desktop.matches)
onMounted(() => desktop.addEventListener('change', syncWidth))
onBeforeUnmount(() => desktop.removeEventListener('change', syncWidth))

const openSlug = ref('')
watch(
  () => route.hash,
  (hash) => {
    const project = findProject(hash.slice(1))
    openSlug.value = project?.slug ?? ''
    if (project) selectPreview(project)
  },
  { immediate: true },
)
function previewProject(event: PointerEvent, project: ProjectEntry) {
  if (wide.value && event.pointerType === 'mouse') selectPreview(project)
}
function toggle(project: ProjectEntry) {
  selectPreview(project)
  const next = openSlug.value === project.slug ? '' : '#' + project.slug
  void router.replace({ hash: next })
}
</script>

<style scoped lang="scss">
.pf-page-hero {
  padding-block: clamp(32px, 3vw, 44px) 28px;
}
.project-layout {
  overflow-anchor: none;
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr);
  gap: clamp(40px, 6vw, 88px);
}
.project-aside {
  align-self: start;
  position: sticky;
  top: calc(var(--app-header-h) + 28px);
}
.project-aside::before {
  content: '';
  position: absolute;
  inset: -16% -20%;
  background-color: var(--wash);
  mask-image: radial-gradient(ellipse, black, transparent 70%);
  opacity: 0.14;
  pointer-events: none;
  z-index: -1;
  transition: background-color 0.5s;
}
.project-inline {
  margin-bottom: 24px;
}
@media (max-width: 940px) {
  .project-layout {
    display: block;
  }
  .project-layout + .project-layout .pf-acc {
    border-top: 0;
  }
}
@media (max-height: 690px) and (min-width: 941px) {
  .project-aside {
    width: min(100%, 63vh);
    justify-self: center;
  }
}

.pf-group {
  margin-top: clamp(38px, 4.6vw, 58px);
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 6px;
  font: 400 12px/1.4 var(--app-font);
  color: var(--pf-text-soft);
}
.project-tags span {
  border: 1px solid var(--pf-line);
  padding: 3px 9px;
  border-radius: 16px;
}
@media (min-width: 941px) {
  .project-layout + .project-layout {
    margin-top: 40px;
  }
  .pf-acc {
    display: grid;
    grid-auto-rows: auto;
  }
  .pf-acc__trigger {
    min-height: 100%;
    align-content: center;
  }
  .pf-acc__item:not(.is-open) .pf-acc__heading {
    height: 100%;
  }
  .pf-group + .pf-group {
    padding-top: clamp(36px, 4vw, 54px);
    border-top: 1px solid var(--pf-line);
  }
}
.pf-group:last-child {
  padding-bottom: clamp(70px, 8vw, 104px);
}

.pf-group__head {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 18px;
}

.pf-group__head h2 {
  margin: 0;
  font-family: var(--pf-serif);
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.pf-group__count {
  color: var(--pf-text-dim);
  font-family: var(--pf-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
}

/* ---------- 项目手风琴 ---------- */

.pf-acc {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--pf-line);
}

.pf-acc__item {
  border-bottom: 1px solid var(--pf-line);
  scroll-margin-top: calc(var(--app-header-h) + 20px);
  transition: background-color 0.3s ease;
}

/* 展开项用淡背景托起，和相邻折叠项拉开层次 */
.pf-acc__item.is-open {
  background: color-mix(in srgb, var(--pf-surface) 82%, transparent);
}

.pf-acc__heading {
  margin: 0;
}

.pf-acc__trigger {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) 20px;
  gap: clamp(14px, 2vw, 26px);
  align-items: start;
  width: 100%;
  padding: clamp(20px, 2.4vw, 28px) clamp(4px, 1vw, 12px);
  border: 0;
  border-radius: 14px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.25s ease;
}

.pf-acc__trigger:hover {
  background: var(--pf-surface);
}

/* 展开项已有淡背景，头部不再叠加悬停底色 */
.pf-acc__item.is-open .pf-acc__trigger:hover {
  background: transparent;
}

.pf-acc__trigger:focus-visible {
  outline: 2px solid var(--pf-accent);
  outline-offset: 2px;
}

.pf-acc__index {
  padding-top: 4px;
  color: var(--pf-text-dim);
  font-family: var(--pf-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  transition: color 0.25s ease;
}

.pf-acc__item.is-open .pf-acc__index {
  color: var(--pf-accent);
}

.pf-acc__body {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.pf-acc__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 14px;
  color: var(--pf-text-dim);
  font-size: 11.5px;
  letter-spacing: 0.03em;
}

.pf-acc__audience {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 1px 9px;
  border: 1px solid var(--pf-line);
  border-radius: 999px;
  color: var(--pf-text-soft);
  text-align: center;
}

.pf-acc__title {
  font-family: var(--pf-serif);
  font-size: clamp(21px, 2.2vw, 27px);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.3;
  transition: color 0.25s ease;
}

.pf-acc__trigger:hover .pf-acc__title,
.pf-acc__item.is-open .pf-acc__title {
  color: var(--pf-accent);
}

.pf-acc__subtitle {
  color: var(--pf-text-soft);
  font-size: 13.5px;
  line-height: 1.7;
}

.pf-acc__item.is-preview .pf-acc__title,
.pf-acc__item.is-preview .pf-acc__index {
  color: var(--pf-accent);
}
.pf-acc__item.is-preview .pf-acc__chevron {
  transform: rotate(45deg);
  color: var(--pf-accent);
}
@media (prefers-reduced-motion: no-preference) and (min-width: 941px) {
  .pf-acc__body {
    transition: translate 0.32s cubic-bezier(0.22, 0.76, 0.24, 1);
  }
  .pf-acc__item.is-preview .pf-acc__body {
    translate: 7px 0;
  }
}
.pf-acc__chevron {
  width: 16px;
  height: 16px;
  margin-top: 6px;
  color: var(--pf-text-dim);
  transition:
    transform 0.3s ease,
    color 0.25s ease;
}

.pf-acc__item.is-open .pf-acc__chevron {
  color: var(--pf-accent);
  transform: rotate(-45deg);
}

/* 路由定位前确定最终高度，避免旧项目收起后滚动位置被截断。 */
.pf-acc__item:not(.is-open) .pf-acc__panel {
  display: none;
}

@media (prefers-reduced-motion: no-preference) {
  .is-open .pf-acc__panel-inner {
    animation: show-detail 0.38s ease-out;
  }
  @keyframes show-detail {
    from {
      opacity: 0;
      transform: translateY(14px);
    }
  }
}

.pf-acc__content {
  /* 与 trigger 正文列对齐：左右内边距 + 序号列 + 列间距 */
  padding: 4px 20px clamp(26px, 3vw, 38px) calc(clamp(4px, 1vw, 12px) + 32px + clamp(14px, 2vw, 26px));
}

.pf-acc__summary {
  max-width: 46em;
  margin: 0 0 8px;
  color: var(--pf-text);
  font-size: 14.5px;
  line-height: 1.9;
}

.pf-acc__links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin: 14px 0 0;
  font-size: 12.5px;
}

.pf-acc__links a {
  color: var(--pf-accent);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: border-color 0.25s ease;
}

.pf-acc__links a:hover {
  border-bottom-color: currentcolor;
}

/* ---------- 展开内容 ---------- */

.pf-project-section {
  position: relative;
  padding-top: 22px;
  margin-top: 30px;
}

.pf-project-section:first-of-type {
  margin-top: 22px;
}

.pf-project-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 36px;
  height: 1px;
  background: var(--pf-accent);
  opacity: 0.55;
}

.pf-project-section h4 {
  margin: 0 0 12px;
  font-family: var(--pf-serif);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.pf-project-section p {
  max-width: 46em;
  margin: 0;
  color: var(--pf-text-soft);
  font-size: 14.5px;
  line-height: 1.9;
}

.pf-project-section ul {
  display: grid;
  gap: 10px;
  max-width: 46em;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pf-project-section li {
  position: relative;
  padding-left: 18px;
  color: var(--pf-text-soft);
  font-size: 14.5px;
  line-height: 1.85;
}

.pf-project-section li::before {
  content: '';
  position: absolute;
  top: 0.72em;
  left: 0;
  width: 6px;
  height: 1px;
  background: var(--pf-accent);
}

@media (max-width: 720px) {
  .pf-acc__trigger {
    grid-template-columns: 34px minmax(0, 1fr) 18px;
    gap: 10px 12px;
  }

  .pf-acc__chevron {
    grid-row: 1;
    grid-column: 3;
  }

  .pf-acc__content {
    padding: 0 4px 26px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-aside::before,
  .pf-acc__chevron {
    transition: none;
  }
}
</style>
