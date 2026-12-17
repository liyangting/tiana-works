<template>
  <main class="pf-home" :class="{ 'pf-intro': intro }">
    <svg class="pf-sprite" aria-hidden="true" width="0" height="0">
      <symbol
        id="pf-icon-mail"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3.8 6.7 8.2 5.8 8.2-5.8" />
      </symbol>
      <symbol
        id="pf-icon-github"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path
          d="M9 19c-4.3 1.4-4.3-2.2-6-2.8m12 5.3v-3.9c0-1.1.1-1.6-.5-2.2 2.8-.3 5.5-1.4 5.5-6.1a4.7 4.7 0 0 0-1.3-3.2 4.4 4.4 0 0 0-.1-3.3s-1-.3-3.4 1.2a11.7 11.7 0 0 0-6.2 0C6.6 2.5 5.6 2.8 5.6 2.8a4.4 4.4 0 0 0-.1 3.3A4.7 4.7 0 0 0 4.2 9.3c0 4.7 2.7 5.8 5.5 6.1-.6.6-.6 1.2-.5 2.2v3.9"
        />
      </symbol>
    </svg>

    <div class="pf-wash" aria-hidden="true"></div>
    <div class="pf-grain" aria-hidden="true"></div>

    <div class="pf-home__inner">
      <header class="pf-hero">
        <span class="pf-hero__glow" aria-hidden="true"></span>
        <div class="pf-hero__grid">
          <div class="pf-hero__copy">
            <p class="pf-hero__signature">
              <span aria-hidden="true"></span>
              {{ profile.name }} / Portfolio
            </p>
            <div class="pf-hero__identity">
              <h1 class="pf-hero__name" :aria-label="profile.displayName">
                <span
                  v-for="(letter, index) in profile.displayName"
                  :key="index"
                  aria-hidden="true"
                  :style="{ '--order': index }"
                  >{{ letter }}</span
                >
              </h1>
              <span class="pf-hero__divider" aria-hidden="true"></span>
              <p class="pf-hero__role">{{ profile.role }}</p>
            </div>
            <p class="pf-hero__statement">{{ profile.statement }}</p>
            <p class="pf-hero__subline">
              <span v-for="part in profile.subline.split(/(?<=、)/)" :key="part">{{ part }}</span>
            </p>
            <nav class="pf-page-actions" aria-label="快速浏览">
              <RouterLink class="pf-textlink" to="/#pf-projects">查看作品 ↓</RouterLink
              ><RouterLink class="pf-textlink" to="/about">了解我 ↗</RouterLink>
            </nav>
          </div>

          <FeaturedCarousel :intro="intro" />
        </div>
      </header>
    </div>

    <div class="pf-home__inner">
      <section id="pf-projects" class="pf-section" aria-labelledby="pf-projects-title">
        <div class="pf-section__head">
          <div>
            <p class="pf-section-index">01 / 项目</p>
            <h2 id="pf-projects-title" class="pf-section__title">精选项目</h2>
          </div>
          <RouterLink class="pf-textlink" to="/projects">
            全部项目
            <span aria-hidden="true">→</span>
          </RouterLink>
        </div>

        <div class="pf-feature-projects">
          <RouterLink
            v-for="project in featuredProjects"
            :key="project.slug"
            class="pf-feature-project pf-interactive"
            data-cursor="查看 ↗"
            :to="{ path: '/projects', hash: `#${project.slug}` }"
            @pointermove="trackHighlight"
          >
            <span class="pf-feature-project__meta"
              >{{ project.category }}{{ project.category === '个人项目' ? ` · ${project.audience}` : '' }} ·
              {{ project.period }}</span
            >
            <h3 :data-work="'#' + project.slug">{{ project.name }}</h3>
            <p>{{ project.summary }}</p>
            <span class="pf-feature-project__more">
              查看案例
              <span aria-hidden="true">→</span>
            </span>
          </RouterLink>
        </div>
      </section>

      <section id="pf-components" class="pf-section" aria-labelledby="pf-components-title">
        <div class="pf-section__head">
          <div>
            <p class="pf-section-index">02 / 组件</p>
            <h2 id="pf-components-title" class="pf-section__title">组件作品</h2>
          </div>
          <RouterLink class="pf-textlink" to="/components">
            全部组件
            <span aria-hidden="true">→</span>
          </RouterLink>
        </div>

        <div class="pf-component-grid pf-home__components">
          <ComponentCard v-for="entry in publishedComponents" :key="entry.name" :entry="entry" compact />
        </div>
      </section>

      <section id="pf-about" class="pf-section" aria-labelledby="pf-about-title">
        <div class="pf-section__head">
          <div>
            <p class="pf-section-index">03 / 关于</p>
            <h2 id="pf-about-title" class="pf-section__title">关于我</h2>
          </div>
          <RouterLink class="pf-textlink" to="/about">
            了解更多
            <span aria-hidden="true">→</span>
          </RouterLink>
        </div>

        <p class="pf-section__lead">比起列出做过什么，我更想说清楚自己怎么做。</p>

        <div class="pf-about__grid">
          <article v-for="(block, index) in aboutBlocks" :key="block.title" class="pf-about__block">
            <span class="pf-about__num">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3>{{ block.title }}</h3>
            <p>{{ block.body }}</p>
          </article>
        </div>

        <p class="pf-about__stack">
          <span class="pf-about__stack-label">Stack</span>
          {{ stackSummary.join(' / ') }}
        </p>
      </section>

      <footer class="pf-footer">
        <div class="pf-footer__top">
          <div class="pf-footer__brand">
            <img
              v-if="profile.avatar"
              class="pf-footer__avatar"
              :src="profile.avatar"
              :alt="`${profile.displayName} 的头像`"
            />
            <span
              v-else
              class="pf-footer__avatar pf-footer__avatar--monogram"
              role="img"
              aria-label="头像占位"
              title="头像占位"
            >
              {{ profile.displayName.slice(0, 1) }}
            </span>
            <div class="pf-footer__meta">
              <strong>{{ profile.displayName }} · {{ profile.name }}</strong>
              <span>把复杂交互做稳，把工程细节做实。</span>
            </div>
          </div>

          <div class="pf-footer__links">
            <span class="pf-footer__label">04 / 联系</span>
            <template v-for="link in profile.links" :key="link.label">
              <button
                v-if="link.copy"
                type="button"
                class="pf-footer__link"
                title="点击复制邮箱"
                @click="copyLink(link)"
              >
                <svg class="pf-icon" aria-hidden="true">
                  <use :href="`#pf-icon-${link.icon}`" />
                </svg>
                {{ link.label }}
              </button>
              <a
                v-else-if="link.href"
                :href="link.href"
                target="_blank"
                rel="noreferrer"
                class="pf-footer__link"
              >
                <svg class="pf-icon" aria-hidden="true">
                  <use :href="`#pf-icon-${link.icon}`" />
                </svg>
                {{ link.label }}
              </a>
              <span v-else class="pf-footer__link is-placeholder" :title="`${link.label} · 待补充`">
                <svg class="pf-icon" aria-hidden="true">
                  <use :href="`#pf-icon-${link.icon}`" />
                </svg>
                {{ link.label }} · 待补充
              </span>
            </template>
          </div>
        </div>

        <div class="pf-footer__bottom">
          <span>© {{ year }} {{ profile.displayName }} · {{ profile.name }}</span>
          <span>Built with Vue 3</span>
        </div>
      </footer>
    </div>
  </main>
</template>

<script lang="ts">
let hasEntered = false
function firstVisit() {
  const first = !hasEntered
  hasEntered = true
  return first
}
</script>
<script setup lang="ts">
import { trackHighlight } from '../utils/card-motion'
import ComponentCard from '../components/ComponentCard.vue'
import FeaturedCarousel from '../components/FeaturedCarousel.vue'
import { publishedComponents } from '../data/component-registry'
import { featuredProjects } from '../data/project-registry'
import { ElMessage } from 'element-plus'
import { aboutBlocks, profile, stackSummary, type ProfileLink } from '../data/site-data'
import { copyText } from '../utils/clipboard'

const intro = firstVisit() && !location.hash

async function copyLink(link: ProfileLink) {
  if (!link.copy) return

  const copied = await copyText(link.copy)
  if (copied) {
    ElMessage.success({ message: '邮箱已复制', duration: 1600, offset: 72 })
  } else {
    ElMessage.error({ message: '复制失败，请手动选择邮箱', offset: 72 })
  }
}

const year = new Date().getFullYear()
</script>

<style lang="scss">
/**
 * 首页专用样式。
 * 只由 HomeView 引入，不随其他页面加载。
 */

.pf-home {
  position: relative;
  isolation: isolate;
  min-height: calc(100vh - var(--app-header-h));
  overflow: clip;
  background: var(--pf-bg);
  color: var(--pf-text);
  font-family: var(--app-font);
}

.pf-sprite {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}

/* 雾蓝与淡紫环境光集中在作品一侧。 */
.pf-home .pf-wash {
  position: absolute;
  inset: 0 0 auto;
  height: 900px;
  background:
    radial-gradient(42% 62% at 71% 16%, var(--pf-blue), transparent 90%),
    radial-gradient(34% 52% at 94% 38%, var(--pf-violet), transparent 95%),
    radial-gradient(32% 48% at 0 80%, color-mix(in srgb, var(--pf-violet) 48%, transparent), transparent);
  pointer-events: none;
}
.pf-home .pf-grain {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
  opacity: 0.035;
  pointer-events: none;
}

html:not(.dark) .pf-home .pf-grain {
  opacity: 0.05;
}

.pf-home__inner {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1720px;
  margin: 0 auto;
  padding: 0 4vw;
}

/* ---------- Hero ---------- */

.pf-hero {
  position: relative;
  padding: clamp(18px, 2.4vw, 30px) 0 clamp(34px, 4.2vw, 54px);
}

.pf-hero::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 1px;
  background: linear-gradient(90deg, var(--pf-line), transparent 72%);
}

.pf-hero__glow {
  position: absolute;
  top: 12%;
  right: 13%;
  width: 560px;
  height: 560px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--pf-violet), transparent 64%);
  filter: blur(46px);
  pointer-events: none;
}

.pf-hero__signature {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 11px;
  margin: 0 0 16px;
  color: var(--pf-text-dim);
  font-family: var(--pf-mono);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
}

.pf-hero__signature span {
  width: 36px;
  height: 2px;
  background: var(--pf-accent);
}

.pf-hero__grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 0.87fr) minmax(0, 1.13fr);
  align-items: center;
  gap: clamp(28px, 3.6vw, 56px);
  margin-top: clamp(12px, 1.6vw, 20px);
}

.pf-hero__copy {
  min-width: 0;
  max-width: 620px;
}

.pf-hero__identity {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}

.pf-hero__name {
  display: inline-block;
  margin: 0;
  font-family: var(--pf-serif);
  font-size: clamp(44px, 5.3vw, 84px);
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.08;
}

.pf-hero__divider {
  width: 1px;
  height: 28px;
  background: var(--pf-line-strong);
}

.pf-hero__role {
  margin: 0;
  color: var(--pf-text-soft);
  font-size: clamp(15px, 1.3vw, 20px);
  letter-spacing: 0.04em;
}

.pf-hero__divider,
.pf-hero__role {
  transform: translateY(3px);
}

.pf-hero__statement,
.pf-hero__subline {
  text-wrap: balance;
}
.pf-hero__statement {
  max-width: 18em;
  margin: 22px 0 0;
  font-family: var(--pf-serif);
  font-size: clamp(22px, 2.1vw, 34px);
  font-weight: 400;
  letter-spacing: 0.005em;
  line-height: 1.6;
}

.pf-hero__subline span {
  display: inline-block;
}
.pf-hero__subline {
  max-width: 36em;
  margin: 12px 0 0;
  color: var(--pf-text-soft);
  font-size: clamp(14px, 1.08vw, 17px);
  letter-spacing: 0.02em;
  line-height: 1.7;
}

.pf-hero .pf-page-actions {
  align-items: center;
  gap: 30px;
  margin-top: 32px;
  .pf-textlink {
    color: var(--pf-text);
    font-size: 15px;
  }
  .pf-textlink:first-child {
    padding: 13px 26px;
    border-radius: 99px;
    background: var(--pf-accent);
    color: var(--pf-bg);
    font-weight: 600;
  }
  .pf-textlink:last-child:hover {
    color: var(--pf-accent);
  }
}

/* ---------- 首页分区 ---------- */

.pf-section {
  position: relative;
  padding-top: clamp(56px, 6.4vw, 88px);
}

.pf-section::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 1px;
  background: linear-gradient(90deg, var(--pf-line), transparent 68%);
}

.pf-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 24px;
}

.pf-section-index {
  margin: 0 0 10px;
  color: var(--pf-text-dim);
  font-family: var(--pf-mono);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
}

.pf-section__title {
  margin: 0;
  font-family: var(--pf-serif);
  font-size: clamp(30px, 3.4vw, 42px);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.15;
}

.pf-section__lead {
  max-width: 26em;
  margin: 18px 0 0;
  font-family: var(--pf-serif);
  font-size: clamp(19px, 2vw, 24px);
  line-height: 1.55;
}

/* 精选项目 */

.pf-feature-projects {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: clamp(24px, 3vw, 34px);
}

.pf-feature-project {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: clamp(20px, 2.2vw, 26px);
  background: var(--pf-surface);
  border: 1px solid var(--pf-line);
  border-radius: 18px;
  color: inherit;
  text-decoration: none;
}

.pf-feature-project__meta {
  color: var(--pf-text-dim);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.pf-feature-project h3 {
  margin: 0;
  font-family: var(--pf-serif);
  font-size: clamp(19px, 1.8vw, 22px);
  font-weight: 600;
  line-height: 1.35;
}

.pf-feature-project p {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--pf-text-soft);
  font-size: 13px;
  line-height: 1.8;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.pf-feature-project__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 6px;
  color: var(--pf-accent);
  font-size: 12px;
  letter-spacing: 0.02em;
  transition: gap 0.25s ease;
}

.pf-feature-project:is(:hover, :focus-visible) .pf-feature-project__more {
  gap: 11px;
}

.pf-home__components {
  padding: 0;
  margin-top: clamp(24px, 3vw, 34px);
}

/* ---------- 关于我 ---------- */

.pf-about__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 44px;
  margin-top: clamp(36px, 4.6vw, 58px);
}

.pf-about__block {
  position: relative;
  padding-top: 18px;
}

.pf-about__block::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 36px;
  height: 1px;
  background: var(--pf-accent);
  opacity: 0.55;
}

.pf-about__num {
  color: var(--pf-accent);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.pf-about__block h3 {
  margin: 14px 0 10px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.pf-about__block p {
  margin: 0;
  color: var(--pf-text-soft);
  font-size: 14px;
  line-height: 1.85;
}

.pf-about__stack {
  margin: 40px 0 0;
  color: var(--pf-text-dim);
  font-size: 11px;
  letter-spacing: 0.03em;
  line-height: 1.8;
}

.pf-about__stack-label {
  margin-right: 14px;
  color: var(--pf-accent);
}

/* ---------- Footer ---------- */

.pf-footer {
  position: relative;
  margin-top: clamp(68px, 8.4vw, 104px);
  padding: 30px 0 40px;
}

.pf-footer::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 1px;
  background: linear-gradient(90deg, var(--pf-line), transparent 68%);
}

.pf-footer__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.pf-footer__brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.pf-footer__avatar {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 1px solid var(--pf-line-strong);
  border-radius: 50%;
  object-fit: cover;
  color: var(--pf-text-dim);
}

.pf-footer__avatar--monogram {
  border: 0;
  background: radial-gradient(circle at 32% 26%, var(--pf-accent-soft), var(--pf-bg-soft));
  color: var(--pf-text);
  font-family: var(--pf-serif);
  font-size: 19px;
}

.pf-footer__meta strong {
  display: block;
  font-size: 15px;
  font-weight: 600;
}

.pf-footer__meta span {
  display: block;
  margin-top: 4px;
  color: var(--pf-text-dim);
  font-size: 12px;
}

.pf-footer__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 18px;
}

.pf-footer__label {
  color: var(--pf-accent);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.pf-footer__link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--pf-text-soft);
  font-family: inherit;
  font-size: 12px;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: color 0.2s ease;
}

button.pf-footer__link {
  cursor: pointer;
}

.pf-footer__link:hover {
  color: var(--pf-text);
}

.pf-footer__link.is-placeholder {
  color: var(--pf-text-dim);
}

.pf-icon {
  width: 15px;
  height: 15px;
}

.pf-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  margin-top: 28px;
  padding-top: 16px;
  border-top: 1px solid var(--pf-line);
  color: var(--pf-text-dim);
  font-size: 11px;
  letter-spacing: 0.02em;
}

/* ---------- 响应式 ---------- */

@media (max-width: 1080px) {
  .pf-hero__grid {
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
    gap: 40px;
  }

  .pf-hero__copy {
    max-width: 560px;
  }
}

@media (max-width: 860px) {
  .pf-about__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  .pf-feature-projects {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 720px) {
  .pf-home__inner {
    padding: 0 20px;
  }

  .pf-hero__glow {
    top: auto;
    bottom: 40px;
    right: -140px;
    width: 380px;
    height: 380px;
  }

  .pf-footer__top {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 520px) {
  .pf-hero__name {
    font-size: clamp(36px, 11vw, 48px);
  }

  .pf-hero__divider {
    height: 16px;
  }

  .pf-hero__role {
    font-size: 13px;
  }

  .pf-hero__divider,
  .pf-hero__role {
    transform: translateY(2px);
  }

  .pf-hero__statement {
    max-width: none;
    font-size: clamp(17px, 5.2vw, 22px);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .app-shell:has(.pf-intro) .app-header {
    animation: nav-enter 0.4s 0.08s backwards;
  }
  .pf-intro {
    .pf-wash,
    .pf-hero__glow {
      animation: light-enter 0.72s ease-out backwards;
    }
    .pf-hero__signature,
    .pf-hero__role,
    .pf-hero__divider,
    .pf-hero__subline,
    .pf-page-actions {
      animation: hero-enter 0.5s 0.42s backwards;
    }
    .pf-hero__signature {
      animation-delay: 0.12s;
    }
    .pf-hero__name span {
      display: inline-block;
      animation: hero-enter 0.48s calc(0.16s + var(--order) * 0.075s) cubic-bezier(0.18, 0.8, 0.34, 1)
        backwards;
    }
    .pf-hero__statement {
      animation: reveal-line 0.56s 0.33s ease-out backwards;
    }
    .pf-hero__subline {
      animation-delay: 0.5s;
    }
    .pf-page-actions {
      animation-delay: 0.58s;
    }
  }
}
@keyframes nav-enter {
  from {
    opacity: 0;
    translate: 0 -12px;
  }
}
@keyframes hero-enter {
  from {
    opacity: 0;
    translate: 0 16px;
  }
}
@keyframes reveal-line {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0);
  }
}
@keyframes light-enter {
  from {
    opacity: 0;
    scale: 0.85;
  }
}

/* ---------- 动效降级 ---------- */

@media (prefers-reduced-motion: reduce) {
  .pf-home *,
  .pf-home *::before,
  .pf-home *::after {
    animation: none !important;

    transition-duration: 0s !important;
  }
}
</style>
