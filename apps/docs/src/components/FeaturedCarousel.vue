<template>
  <section
    v-if="works.length"
    ref="root"
    class="pf-showcase"
    aria-label="精选组件轮播"
    aria-roledescription="轮播"
    :class="{ dragging, intro: entering }"
    @pointerenter="hovered = $event.pointerType === 'mouse'"
    @pointerleave="leave"
    @focusin="trackFocus"
    @focusout="focused = false"
    @keydown.left.prevent="navigate(-1)"
    @keydown.right.prevent="navigate(1)"
  >
    <div class="deck" @pointermove="tilt" @pointerleave="resetTilt">
      <div
        v-for="(work, index) in works"
        :key="'aura-' + work.name"
        class="aura"
        :style="{
          background: tones[work.name] ?? work.accent,
          opacity: current === index ? 1 : 0,
        }"
      ></div>
      <svg class="orbit" viewBox="0 0 800 560" fill="none" aria-hidden="true">
        <g transform="rotate(-30 400 280)">
          <ellipse
            cx="400"
            cy="280"
            rx="440"
            ry="148"
            stroke="currentColor"
            stroke-opacity=".55"
            pathLength="1"
          />
          <circle cx="840" cy="280" r="4" fill="currentColor" />
          <circle cx="-40" cy="280" r="4" fill="currentColor" />
        </g>
      </svg>
      <button
        v-for="(work, index) in works"
        :key="work.name"
        type="button"
        class="card"
        data-cursor="← 拖动 →"
        :data-work="index === current ? work.route : undefined"
        :class="{ active: index === current }"
        :style="pose(index)"
        :aria-label="(index === current ? '查看演示' : '切换到') + ' ' + work.label"
        :aria-hidden="Math.abs(distance(index)) > 1.5"
        :tabindex="index === current ? 0 : -1"
        @pointerenter="showPreview($event, index)"
        @pointerdown="startGesture"
        @pointermove="drag"
        @pointerup="release"
        @pointercancel="release"
        @lostpointercapture="release"
        @click="select($event, index)"
      >
        <span class="glass">
          <span class="art"
            ><MotionCover
              :key="runs[index]"
              :entry="work"
              :active="visible && !reduced && index === current && !dragging"
          /></span>
          <span class="caption"
            ><strong>{{ work.name }}</strong
            ><span>{{ work.label }}</span
            ><i aria-hidden="true">↗</i></span
          >
        </span>
      </button>
    </div>
    <div class="pf-controls">
      <button type="button" aria-label="上一个组件" @click="navigate(-1)">←</button>
      <span aria-live="polite" aria-atomic="true"
        ><span class="sr-only">{{ works[current].label }}</span
        >{{ number(current + 1) }}</span
      >
      <div class="progress" aria-hidden="true">
        <i v-for="n in works.length" :key="n" :class="{ selected: n === current + 1 }"></i>
      </div>
      <span>{{ number(works.length) }}</span>
      <button type="button" aria-label="下一个组件" @click="navigate(1)">→</button>
      <button type="button" class="play" :aria-label="paused ? '播放轮播' : '暂停轮播'" @click="togglePlay">
        {{ paused ? '▷' : 'Ⅱ' }}
      </button>
      <RouterLink :to="works[current].route">查看演示 ↗</RouterLink>
    </div>
  </section>
</template>
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { publishedComponents } from '../data/component-registry'
import MotionCover from './MotionCover.vue'
import { useCardDeck } from './useCardDeck'

const props = defineProps<{ intro: boolean }>()
const tones: Record<string, string> = {
  GachaLottery: '#73d6bf',
  Waterfall: '#ff9960',
  KnowledgeGraph: '#5398ff',
  StreamText: '#ae75ff',
}
const works = publishedComponents.filter((entry) => entry.featured)
const router = useRouter()
const root = ref<HTMLElement>()
const {
  current,
  distance,
  dragging,
  hovered,
  focused,
  visible,
  paused,
  reduced,
  togglePlay,
  move,
  down,
  drag,
  release,
  allowClick,
} = useCardDeck(root, works.length)
const number = (n: number) => String(n).padStart(2, '0')
const runs = ref(works.map(() => 0))
const entering = ref(props.intro && !reduced.value)
let timer: number
onMounted(() => {
  if (entering.value) timer = window.setTimeout(() => (entering.value = false), 1350)
})
onBeforeUnmount(() => clearTimeout(timer))

function startGesture(e: PointerEvent) {
  entering.value = false
  down(e)
}
function trackFocus(e: FocusEvent) {
  focused.value = (e.target as HTMLElement).matches(':focus-visible')
}
function navigate(step: number) {
  entering.value = false
  const onCard = document.activeElement?.classList.contains('card')
  move(step)
  if (onCard)
    void nextTick(() =>
      root.value?.querySelector<HTMLButtonElement>('.card.active')?.focus({ preventScroll: true }),
    )
}
function select(e: MouseEvent, index: number) {
  if (!allowClick(e)) return
  entering.value = false
  if (index === current.value) void router.push(works[index].route)
  else move(Math.sign(distance(index)))
}
function pose(index: number) {
  const d = distance(index)
  const depth = Math.abs(d)
  const side = Math.min(1, depth)
  const x = Math.sin((Math.max(-1.5, Math.min(1.5, d)) * Math.PI) / 2)
  return {
    '--tint': tones[works[index].name] ?? works[index].accent,
    '--x': x,
    '--side': side,
    '--z': -depth * 105 + 'px',
    zIndex: Math.round(100 - depth * 40),
    opacity: Math.max(0, Math.min(1, (1.7 - depth) / 0.7)),
    pointerEvents: depth > 1.5 ? ('none' as const) : ('auto' as const),
  }
}
function showPreview(e: PointerEvent, index: number) {
  if (e.pointerType === 'mouse' && index === current.value && !reduced.value && !dragging.value) {
    runs.value[index]++
  }
}
function tilt(e: PointerEvent) {
  if (reduced.value || dragging.value || e.pointerType !== 'mouse') return
  const deck = e.currentTarget as HTMLElement
  const bounds = deck.getBoundingClientRect()
  const x = (e.clientX - bounds.left) / bounds.width
  const y = (e.clientY - bounds.top) / bounds.height
  root.value?.style.setProperty('--mx', String(x * 2 - 1))
  root.value?.style.setProperty('--my', String(y * 2 - 1))
}
function leave() {
  hovered.value = false
  resetTilt()
}
function resetTilt() {
  root.value?.style.removeProperty('--mx')
  root.value?.style.removeProperty('--my')
}
</script>
<style scoped lang="scss">
.pf-showcase {
  position: relative;
  min-width: 0;
  --mx: 0;
  --my: 0;
  --spread: 53%;
  --card: clamp(260px, 23vw, 362px);
}
.deck {
  position: relative;
  height: calc(var(--card) * 1.56);
  perspective: 1150px;
  isolation: isolate;
  user-select: none;
}
.aura {
  position: absolute;
  inset: -8% -6%;
  mask-image: radial-gradient(ellipse, #000a, transparent 73%);
  border-radius: 50%;
  filter: blur(56px);
  transition: opacity 0.75s;
  pointer-events: none;
}
.orbit {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: var(--pf-accent);
  overflow: visible;
  pointer-events: none;
  z-index: 2;
}
.card {
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--card);
  aspect-ratio: 0.68;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  touch-action: pan-y pinch-zoom;
  border-radius: 8%;
  &:focus-visible {
    outline: 2px solid var(--pf-accent);
    outline-offset: 5px;
  }
  transform-style: preserve-3d;
  transform: translate(-50%, -50%)
    translate3d(calc(var(--x) * var(--spread)), calc(var(--side) * -2%), var(--z))
    rotateZ(calc(var(--x) * 10deg)) rotateY(calc(var(--x) * -14deg)) scale(calc(1 - var(--side) * 0.12));
}
.glass {
  display: block;
  position: absolute;
  inset: 0;
  border-radius: 8% / 5.4%;
  border: 1px solid #ffffffed;
  background: linear-gradient(155deg, #fff, color-mix(in srgb, var(--tint) 12%, #f2f4ff) 46%, #fffcf8);
  box-shadow:
    inset 0 0 22px #fff9,
    0 34px 52px -26px #17245952,
    0 6px 14px -7px #16276430;
  transform-style: preserve-3d;
  transform: translateX(calc(var(--mx) * -8px));
  transition: transform 0.58s cubic-bezier(0.2, 1.5, 0.4, 1);
  pointer-events: none;
  color: #172039;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(
      ellipse at calc(50% + var(--mx) * 65%) calc(50% + var(--my) * 50%),
      #fff5,
      transparent 48%
    );
    opacity: 0;
    transition: opacity 0.3s;
  }
}
.active .glass {
  transform: rotateY(calc(var(--mx) * 12deg)) rotateX(calc(var(--my) * -7deg));
}
.active:hover .glass::after {
  transform: translateZ(34px);
  opacity: 1;
}
.dragging .card {
  cursor: grabbing;
}
.dragging .glass {
  transform: none;
}
.art {
  position: absolute;
  inset: 2% 0 18%;
  transform: translateZ(32px);
}
.caption {
  position: absolute;
  inset: auto 8% 6%;
  display: grid;
  gap: 6px;
  text-align: left;
  transform: translateZ(8px);
  font: 14px var(--app-font);
}
.caption strong {
  font: italic 600 clamp(22px, 2.1vw, 32px)/1.1 var(--pf-serif);
}
.caption i {
  position: absolute;
  right: 0;
  bottom: 4px;
  font: 24px var(--app-font);
}
.pf-controls {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 14px;
  color: var(--pf-text-soft);
  font: 13px var(--pf-mono);
}
.pf-controls button,
.pf-controls a {
  background: none;
  border: 0;
  color: inherit;
  cursor: pointer;
  text-decoration: none;
  font: 20px var(--app-font);
  padding: 10px;
}
.pf-controls a,
.pf-controls .play {
  font-size: 13px;
}
.pf-controls a {
  border-left: 1px solid var(--pf-line-strong);
  padding: 0 0 0 16px;
}
.pf-controls :is(a, button):hover {
  color: var(--pf-accent);
}
.progress {
  display: flex;
  gap: 4px;
}
.progress i {
  width: 18px;
  height: 3px;
  border-radius: 2px;
  background: var(--pf-line-strong);
}
.progress .selected {
  background: var(--pf-accent);
}
.sr-only {
  position: absolute;
  clip-path: inset(50%);
  width: 1px;
  height: 1px;
  overflow: hidden;
}
@media (max-width: 1080px) {
  .pf-showcase {
    --card: min(310px, 42vw);
  }
  .orbit {
    left: 50%;
    transform: translateX(-50%);
    max-width: 740px;
  }
}
@media (max-width: 600px) {
  .pf-showcase {
    --card: clamp(164px, 51vw, 245px);
    --spread: 51%;
  }
  .caption {
    font-size: 11px;
    gap: 3px;
  }
  .caption strong {
    font-size: clamp(16px, 4.5vw, 21px);
  }
  .caption i {
    font-size: 16px;
    bottom: 0;
  }
  .pf-controls {
    gap: 3px;
    font-size: 11px;
  }
  .pf-controls button {
    padding: 10px 7px;
  }
  .progress i {
    width: 10px;
  }
  .pf-controls a {
    padding-left: 9px;
    font-size: 12px;
  }
  .aura {
    filter: blur(32px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .intro .card {
    animation: unfold 0.7s 0.38s cubic-bezier(0.2, 0.85, 0.24, 1.1) backwards;
  }
  .intro .orbit ellipse {
    stroke-dasharray: 1;
    animation: draw 0.55s 0.75s backwards;
  }
  .intro .orbit circle,
  .intro .pf-controls {
    animation: appear 0.45s 0.8s backwards;
  }
}
@keyframes unfold {
  from {
    transform: translate(-50%, -45%) scale(0.75);
    opacity: 0;
  }
}
@keyframes appear {
  from {
    opacity: 0;
  }
}
@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .active:hover .glass::after {
    display: none;
  }
  .glass,
  .aura {
    transition: none;
  }
}
</style>
