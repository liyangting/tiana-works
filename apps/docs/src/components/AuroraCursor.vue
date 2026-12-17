<template>
  <div ref="layer" class="aurora" aria-hidden="true">
    <div ref="halo" class="halo"><span ref="label"></span></div>
    <div ref="dot" class="dot"></div>
    <div ref="pulse" class="pulse"></div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const layer = ref<HTMLElement>()
const halo = ref<HTMLElement>()
const dot = ref<HTMLElement>()
const pulse = ref<HTMLElement>()
const label = ref<HTMLElement>()
const router = useRouter()
const enabled = matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
)
const root = document.documentElement
const events = new AbortController()
const native =
  '.demo-stage, input, textarea, select, [contenteditable]:not([contenteditable="false"]), pre, code, iframe, video, :disabled, [data-native-cursor]'
let x = 0,
  y = 0,
  ringX = 0,
  ringY = 0
let targetX = 0,
  targetY = 0
let frame = 0,
  last = 0
let visible = false,
  inside = false,
  pressed = false
let ripple: Animation | undefined

function hide() {
  cancelAnimationFrame(frame)
  frame = 0
  visible = false
  delete root.dataset.aurora
  ripple?.cancel()
}

function reset() {
  inside = pressed = false
  layer.value?.classList.remove('pressed')
  hide()
}

// 光点始终指向真实点击位置，只有外环参与磁吸与惯性跟随。
function position(x: number, y: number) {
  return `calc(${x}px - 50%) calc(${y}px - 50%)`
}

function follow(now: number) {
  const hasLabel = !!label.value!.textContent
  const ease = 1 - Math.exp(-Math.max(0, Math.min(40, now - last)) / (hasLabel ? 22 : 58))
  last = now
  ringX += (targetX - ringX) * ease
  ringY += (targetY - ringY) * ease
  const dx = targetX - ringX,
    dy = targetY - ringY
  const distance = Math.hypot(dx, dy)
  const stretch = hasLabel ? 0 : Math.min(distance / 260, 0.38)
  const angle = Math.atan2(dy, dx)
  halo.value!.style.translate = position(ringX, ringY)
  halo.value!.style.transform = `rotate(${angle}rad) scale(${1 + stretch},${1 - stretch * 0.55}) rotate(${-angle}rad)`
  frame = distance > 0.12 ? requestAnimationFrame(follow) : 0
}

function update(target: Element | null) {
  if (
    !inside ||
    !enabled.matches ||
    !target ||
    target.closest(native) ||
    document.fullscreenElement ||
    (pressed && !document.getSelection()?.isCollapsed)
  ) {
    if (visible) hide()
    return
  }
  const action = target.closest<HTMLElement>('[data-cursor], a, button, [role="button"]')
  const text = action?.dataset.cursor ?? ''
  const mode = text
    ? 'label'
    : action?.closest('.app-nav, .app-brand')
      ? 'nav'
      : action
        ? 'button'
        : 'default'
  if (layer.value!.dataset.mode !== mode) layer.value!.dataset.mode = mode
  if (label.value!.textContent !== text) label.value!.textContent = text
  targetX = x
  targetY = y
  if (action && !text) {
    const rect = action.getBoundingClientRect()
    const dx = rect.left + rect.width / 2 - x,
      dy = rect.top + rect.height / 2 - y
    const pull = Math.min(0.3, 7 / Math.max(1, Math.hypot(dx, dy)))
    targetX += dx * pull
    targetY += dy * pull
  }
  dot.value!.style.translate = position(x, y)
  if (!visible) {
    visible = true
    root.dataset.aurora = ''
    ringX = x
    ringY = y
    halo.value!.style.translate = dot.value!.style.translate
    halo.value!.style.transform = 'none'
  }
  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(follow)
  }
}

function refresh() {
  if (inside) update(document.elementFromPoint(x, y))
}
function point(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || !enabled.matches) return reset()
  x = event.clientX
  y = event.clientY
  inside = true
  update(event.target instanceof Element ? event.target : null)
}
function down(event: PointerEvent) {
  if (event.button !== 0) return
  point(event)
  if (!visible) return
  pressed = true
  layer.value!.classList.add('pressed')
  ripple?.cancel()
  const origin = `translate3d(${x}px,${y}px,0)`
  ripple = pulse.value!.animate(
    [
      { transform: origin + ' scale(.45)', opacity: 0.95 },
      { transform: origin + ' scale(3.6)', opacity: 0 },
    ],
    { duration: 520, easing: 'ease-out' },
  )
}
function up() {
  pressed = false
  layer.value!.classList.remove('pressed')
  refresh()
}
const unsubscribe = router.afterEach(() => {
  if (inside) requestAnimationFrame(refresh)
})
onMounted(() => {
  const options = { signal: events.signal, passive: true, capture: true }
  window.addEventListener('pointermove', point, options)
  window.addEventListener('pointerover', point, options)
  window.addEventListener('pointerdown', down, options)
  window.addEventListener('pointerup', up, options)
  window.addEventListener('pointercancel', reset, options)
  window.addEventListener(
    'pointerout',
    (e) => {
      if (!e.relatedTarget) reset()
    },
    options,
  )
  window.addEventListener('blur', reset, options)
  window.addEventListener('scroll', refresh, options)
  window.addEventListener('resize', refresh, options)
  document.addEventListener('visibilitychange', reset, options)
  document.addEventListener('fullscreenchange', reset, options)
  enabled.addEventListener('change', reset, options)
})
onBeforeUnmount(() => {
  events.abort()
  unsubscribe()
  reset()
})
</script>

<style lang="scss">
html[data-aurora],
html[data-aurora] * {
  cursor: none !important;
}
.aurora {
  --glow: #8562ff;
  position: fixed;
  inset: 0;
  z-index: 10000;
  pointer-events: none;
  user-select: none;
  opacity: 0;
  color: var(--pf-accent);
  transition: opacity 0.12s;
  &[data-mode] {
    view-transition-name: aurora-cursor;
  }
  .dark & {
    --glow: #c2a1ff;
    color: #a5b4ff;
  }
  [data-aurora] & {
    opacity: 1;
    transition: none;
  }
  .dot,
  .halo,
  .pulse {
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 50%;
    translate: -50% -50%;
  }
  .dot {
    width: 7px;
    height: 7px;
    background: linear-gradient(135deg, currentColor 30%, var(--glow));
    box-shadow:
      0 0 0 1px #ffffffb3,
      0 0 10px currentColor;
    transition:
      scale 0.18s,
      opacity 0.16s;
  }
  .pulse {
    width: 24px;
    height: 24px;
    border: 1px solid currentColor;
    opacity: 0;
  }
  .halo {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    background: linear-gradient(125deg, #63ceff14, #936aff19);
    border: 1px solid color-mix(in srgb, currentColor 62%, transparent);
    box-shadow:
      inset 0 0 9px #969aff29,
      0 0 14px #8076ff32;
    transition:
      width 0.26s,
      height 0.26s,
      scale 0.24s cubic-bezier(0.2, 1.7, 0.4, 1),
      box-shadow 0.22s;
    span {
      white-space: nowrap;
      font: 600 13px/1 var(--app-font);
      color: white;
      opacity: 0;
      transition: opacity 0.15s;
    }
  }
  &[data-mode='nav'] .halo {
    width: 23px;
    height: 23px;
  }
  &[data-mode='button'] .halo {
    width: 46px;
    height: 46px;
    box-shadow:
      inset 0 0 16px #909fff55,
      0 0 24px #9075ff70;
    border-color: #a5b7ff;
  }
  &[data-mode='label'] {
    .dot {
      opacity: 0;
    }
    .halo {
      width: 78px;
      height: 78px;
      border-color: #ffffffaa;
      background: linear-gradient(135deg, #325de4dc, #6e4bd2d9);
      backdrop-filter: blur(8px);
      box-shadow:
        inset 0 2px 8px #ffffff45,
        0 8px 24px #483ac44a;
      span {
        opacity: 1;
      }
    }
  }
  &.pressed .dot {
    scale: 0.6;
  }
  &.pressed .halo {
    scale: 0.83;
  }
}
::view-transition-group(aurora-cursor) {
  z-index: 100;
  pointer-events: none;
  animation: none;
}
::view-transition-old(aurora-cursor) {
  display: none;
}
::view-transition-new(aurora-cursor) {
  animation: none;
  mix-blend-mode: normal;
}
</style>
