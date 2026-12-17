<template>
  <svg viewBox="0 0 320 370" fill="none" aria-hidden="true">
    <defs>
      <linearGradient :id="uid + '-mint'">
        <stop stop-color="#409b94" />
        <stop offset=".1" stop-color="#78c9b7" />
        <stop offset=".24" stop-color="#c0f3db" />
        <stop offset=".6" stop-color="#88d0bc" />
        <stop offset=".9" stop-color="#50a59d" />
        <stop offset="1" stop-color="#337b78" />
      </linearGradient>
      <linearGradient :id="uid + '-brass'" x2=".2" y2="1">
        <stop stop-color="#fff5bc" />
        <stop offset=".3" stop-color="#edbd78" />
        <stop offset=".56" stop-color="#ab6b30" />
        <stop offset=".8" stop-color="#f9d799" />
        <stop offset="1" stop-color="#be7b36" />
      </linearGradient>
      <linearGradient :id="uid + '-porcelain'" x2="0" y2="1">
        <stop stop-color="white" />
        <stop offset=".6" stop-color="#fff4db" />
        <stop offset="1" stop-color="#d7ac78" />
      </linearGradient>
      <radialGradient :id="uid + '-globe'" cx=".44" cy=".4" r=".62">
        <stop stop-color="#fff" stop-opacity=".05" />
        <stop offset=".65" stop-color="#cdf1ff" stop-opacity=".2" />
        <stop offset=".86" stop-color="#8ea6cc" stop-opacity=".38" />
        <stop offset=".95" stop-color="white" stop-opacity=".8" />
        <stop offset="1" stop-color="#9ca9c4" />
      </radialGradient>
      <radialGradient :id="uid + '-shell'" cx=".33" cy=".22" r=".8">
        <stop stop-color="white" />
        <stop offset=".32" stop-color="white" stop-opacity=".3" />
        <stop offset=".61" stop-color="#fff" stop-opacity="0" />
        <stop offset=".91" stop-color="#312d61" stop-opacity=".24" />
        <stop offset="1" stop-color="white" stop-opacity=".44" />
      </radialGradient>
      <g :id="uid + '-capsule'">
        <circle r="19" fill="currentColor" />
        <path d="M-19 0Q0 6 19 0A19 19 0 0 1-19 0" fill="white" opacity=".64" />
        <circle r="19" :fill="`url(#${uid}-shell)`" />
        <path d="M-19 0Q0 6 19 0" stroke="white" stroke-width="1.6" opacity=".86" />
        <ellipse cx="-7" cy="-10" rx="5" ry="2.5" fill="white" transform="rotate(-28 -7 -10)" />
      </g>
    </defs>
    <ellipse cx="160" cy="340" rx="106" ry="12" fill="#293861" opacity=".14" style="filter: blur(6px)" />
    <circle cx="160" cy="141" r="111" fill="#e4f1ff" fill-opacity=".62" stroke="white" stroke-width="3" />
    <g ref="balls">
      <use
        v-for="(ball, i) in bodies"
        :key="i"
        :href="'#' + uid + '-capsule'"
        :color="colors[i % colors.length]"
        :transform="pose(ball)"
      />
    </g>
    <circle cx="160" cy="141" r="111" :fill="`url(#${uid}-globe)`" />
    <path
      d="M68 123A95 95 0 0 1 133 52"
      stroke="white"
      stroke-opacity=".86"
      stroke-width="10"
      stroke-linecap="round"
    />
    <path
      d="M228 71Q256 96 257 134M63 145Q63 165 72 181"
      stroke="#fff"
      stroke-width="4"
      stroke-linecap="round"
      opacity=".75"
    />
    <rect x="108" y="19" width="104" height="36" rx="16" :fill="`url(#${uid}-mint)`" />
    <rect x="96" y="37" width="128" height="16" rx="8" :fill="`url(#${uid}-brass)`" />
    <rect x="67" y="219" width="186" height="121" rx="21" :fill="`url(#${uid}-mint)`" />
    <rect x="56" y="211" width="208" height="23" rx="11.5" :fill="`url(#${uid}-porcelain)`" />
    <rect x="64" y="325" width="192" height="16" rx="8" :fill="`url(#${uid}-porcelain)`" />
    <rect x="115" y="292" width="90" height="51" rx="13" :fill="`url(#${uid}-porcelain)`" />
    <rect x="123" y="300" width="74" height="35" rx="8" fill="#605044" />
    <use :href="'#' + uid + '-capsule'" transform="translate(160 318) scale(.87)" color="#92a1ff" />
    <rect x="221" y="250" width="12" height="32" rx="6" :fill="`url(#${uid}-brass)`" />
    <rect x="225" y="256" width="4" height="20" rx="2" fill="#805331" />
    <circle cx="160" cy="264" r="26" :fill="`url(#${uid}-brass)`" stroke="#ffefd1" stroke-width="3" />
    <circle cx="160" cy="264" r="19" fill="#a96e31" />
    <g :class="{ turn: active }" style="transform-origin: 160px 264px">
      <rect
        x="127"
        y="256"
        width="66"
        height="16"
        rx="8"
        :fill="`url(#${uid}-brass)`"
        stroke="#ffe9c1"
        transform="rotate(-18 160 264)"
      />
    </g>
    <g class="floater">
      <use
        :href="'#' + uid + '-capsule'"
        transform="translate(293 62) rotate(-28) scale(1.25)"
        color="#92baff"
      />
    </g>
    <g class="floater">
      <use
        :href="'#' + uid + '-capsule'"
        transform="translate(36 325) rotate(24) scale(1.42)"
        color="#ff9f86"
      />
    </g>
  </svg>
</template>
<script setup lang="ts">
import { useId, ref, watch, onBeforeUnmount } from 'vue'
const uid = useId()
const props = defineProps<{ active: boolean }>()
const balls = ref<SVGGElement>()
const colors = ['#ff997a', '#7bdcc3', '#b3a2ff', '#ffd379', '#8ebfff', '#ffafa6']
const bodies = Array.from({ length: 17 }, (_, i) => ({
  x: 160 + ((i % 4) - 1.5) * 39,
  y: 195 - Math.floor(i / 4) * 39,
  vx: 0,
  vy: 0,
  angle: i * 73,
}))
type Body = (typeof bodies)[number]
const pose = (b: Body) => `translate(${b.x} ${b.y}) rotate(${b.angle})`

// 固定物理步长，逐对消除穿透并交换法向速度，再约束到圆形玻璃罩内。
function step() {
  for (const b of bodies) {
    b.vy += 0.17
    b.x += b.vx
    b.y += b.vy
    b.angle += b.vx * 1.6
  }
  for (let pass = 0; pass < 3; pass++) {
    for (const [i, a] of bodies.entries()) {
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j]
        const dx = b.x - a.x,
          dy = b.y - a.y
        const len = Math.hypot(dx, dy) || 0.001
        if (len >= 38) continue
        const nx = dx / len,
          ny = dy / len
        const push = (38 - len) / 2
        const impulse = Math.max(0, (a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 0.84
        a.x -= push * nx
        a.y -= push * ny
        b.x += push * nx
        b.y += push * ny
        a.vx -= impulse * nx
        a.vy -= impulse * ny
        b.vx += impulse * nx
        b.vy += impulse * ny
      }
      const dx = a.x - 160,
        dy = a.y - 141
      const length = Math.hypot(dx, dy)
      if (length <= 90) continue
      const nx = dx / length,
        ny = dy / length
      const impulse = Math.max(0, a.vx * nx + a.vy * ny) * 1.57
      a.x = 160 + 90 * nx
      a.y = 141 + 90 * ny
      a.vx = (a.vx - impulse * nx) * 0.97
      a.vy = (a.vy - impulse * ny) * 0.97
    }
  }
}
for (let i = 0; i < 90; i++) step()
const resting = bodies.map((b) => ({ ...b }))
let frame = 0
watch(
  () => props.active,
  (active) => {
    cancelAnimationFrame(frame)
    if (!active) {
      bodies.forEach((body, i) => {
        Object.assign(body, resting[i])
        balls.value?.children[i].setAttribute('transform', pose(body))
      })
      return
    }
    const start = performance.now()
    let last = start
    let acc = 0
    for (const [i, b] of bodies.entries()) {
      b.vy = -3.2 - (i % 5) * 0.95
      b.vx = Math.sin(i * 31) * 3
    }
    function draw(now: number) {
      acc += Math.min(50, now - last)
      last = now
      while (acc >= 1000 / 120) {
        step()
        acc -= 1000 / 120
      }
      bodies.forEach((b, i) => balls.value?.children[i].setAttribute('transform', pose(b)))
      if (now - start < 2200) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
  },
  { immediate: true },
)
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>
<style scoped lang="scss">
svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(0 12px 9px #273c6528);
}
.turn {
  animation: crank 1s ease-in-out;
}
svg:has(.turn) .floater {
  animation: bob 2.3s ease-in-out 2 alternate;
}
.floater:last-child {
  animation-delay: -0.8s;
}
@keyframes crank {
  50% {
    transform: rotate(140deg);
  }
}
@keyframes bob {
  to {
    transform: translateY(-11px);
  }
}
</style>
