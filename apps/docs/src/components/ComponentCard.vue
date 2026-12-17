<template>
  <component
    :is="published ? RouterLink : 'article'"
    :class="{ 'is-planned': !published, 'pf-interactive': published, 'row-card': list }"
    class="pf-component-card"
    :to="published ? entry.route : undefined"
    @pointerenter="startPreview"
    @pointerleave="preview = false"
    @focus="startPreview"
    @blur="preview = false"
    @pointermove="published && trackHighlight($event)"
  >
    <div class="pf-component-card__media" :data-cursor="published ? '体验 ↗' : undefined">
      <span
        v-if="published"
        class="motion-sample"
        :data-work="entry.route"
        :style="{ '--color': entry.accent }"
      >
        <span><MotionCover :entry="entry" :active="preview && !list" card /></span>
      </span>
      <img v-else-if="cover" :src="cover" :alt="entry.label" loading="lazy" draggable="false" />
      <span v-else class="pf-component-card__placeholder">{{ entry.label }}</span>
      <span v-if="published" class="pf-component-card__open" aria-hidden="true">↗</span>
      <span class="pf-component-card__status">{{ entry.status }}</span>
    </div>
    <div class="pf-component-card__body">
      <p class="pf-component-card__meta">
        <span>{{ entry.category }}</span>
        <span>{{ entry.complexity }}</span>
      </p>
      <h3 class="pf-component-card__title">
        {{ entry.name }} <span>{{ entry.label }}</span>
      </h3>
      <p class="pf-component-card__desc">{{ entry.description }}</p>
      <ul v-if="!compact" class="pf-component-card__tags">
        <li v-for="tag in entry.tags" :key="tag">{{ tag }}</li>
      </ul>
    </div>
    <span v-if="list" class="row-status"
      >{{ entry.status }} <span v-if="published" aria-hidden="true">↗</span></span
    >
  </component>
</template>
<script setup lang="ts">
import { trackHighlight } from '../utils/card-motion'
import MotionCover from './MotionCover.vue'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { ComponentEntry } from '../data/component-registry'
const props = defineProps<{ entry: ComponentEntry; compact?: boolean; list?: boolean }>()
const published = computed(() => props.entry.status === '已发布')
const cover = computed(() => props.entry.cover || props.entry.previews?.[0]?.src)
const preview = ref(false)
function startPreview(event: PointerEvent | FocusEvent) {
  if (props.list || !published.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (
    'pointerType' in event
      ? event.pointerType !== 'mouse'
      : !(event.target as HTMLElement).matches(':focus-visible')
  )
    return
  preview.value = true
}
</script>
<style scoped lang="scss">
.motion-sample {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, white, color-mix(in srgb, var(--color) 24%, white));
  pointer-events: none;
}
.motion-sample > span {
  position: absolute;
  inset: 0 auto 0 50%;
  aspect-ratio: 0.86;
  translate: -50% 0;
}
.row-card {
  grid-template-rows: auto;
  grid-template-columns: 148px minmax(0, 1fr) auto;
  align-items: center;
  gap: 24px;
  padding: 18px 24px;
  .pf-component-card__media {
    border-radius: 10px;
  }
  .pf-component-card__body {
    padding: 0;
    display: grid;
    grid-template-columns: minmax(180px, 0.85fr) minmax(0, 1.7fr);
    gap: 8px 24px;
    align-items: center;
  }
  .pf-component-card__meta {
    grid-area: 2/1;
  }
  .pf-component-card__title {
    grid-area: 1/1;
    margin: 0;
  }
  .pf-component-card__title span {
    display: inline-block;
    margin-left: 4px;
  }
  .pf-component-card__tags,
  .pf-component-card__desc {
    margin: 0;
    grid-column: 2;
  }
  .pf-component-card__status,
  .pf-component-card__open {
    display: none;
  }
  .row-status {
    font-size: 13px;
    color: var(--pf-text-dim);
  }
  .row-status span {
    color: var(--pf-accent);
    font-size: 20px;
    margin-left: 8px;
  }
}
@media (max-width: 940px) {
  .row-card {
    grid-template-columns: 105px minmax(0, 1fr) auto;
    gap: 14px;
    padding: 14px;
    .pf-component-card__body {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }
    .pf-component-card__desc {
      display: none;
    }
  }
}
@media (max-width: 600px) {
  .row-card {
    grid-template-columns: minmax(0, 1fr) auto;
    .pf-component-card__media {
      display: none;
    }
    .pf-component-card__title {
      font-size: 17px;
    }
    .pf-component-card__title span {
      display: block;
      margin-left: 0;
    }
    .row-status {
      font-size: 12px;
    }
  }
}
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .pf-interactive:not(.row-card):is(:hover, :focus-visible) .pf-component-card__tags li {
    animation: rise 0.35s backwards;
    @for $i from 1 through 6 {
      &:nth-child(#{$i}) {
        animation-delay: $i * 45ms;
      }
    }
  }
  @keyframes rise {
    from {
      opacity: 0.3;
      translate: 0 5px;
    }
  }
}
</style>
