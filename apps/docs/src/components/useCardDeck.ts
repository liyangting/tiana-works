import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

// 仅在当前 SPA 内保留浏览位置，重新加载时从第一张开始。
let lastIndex = 0
let manualPause = false

export function useCardDeck(root: Ref<HTMLElement | undefined>, count: number) {
  const wrap = (n: number) => ((n % count) + count) % count
  const current = ref(count ? wrap(lastIndex) : 0)
  const offset = ref(0)
  const dragging = ref(false)
  const hovered = ref(false)
  const focused = ref(false)
  const visible = ref(false)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = ref(motion.matches)
  const paused = ref(manualPause || reduced.value)
  const playing = computed(
    () => visible.value && !paused.value && !dragging.value && !hovered.value && !focused.value,
  )
  const syncMotion = () => {
    reduced.value = motion.matches
    paused.value = manualPause || reduced.value
    if (reduced.value) settle()
  }
  function togglePlay() {
    paused.value = !paused.value
    manualPause = paused.value
    // 主动恢复播放时，允许鼠标仍停留在播放按钮上。
    if (!paused.value) {
      hovered.value = false
      focused.value = false
    }
  }

  let frame = 0
  let velocity = 0
  function settle() {
    cancelAnimationFrame(frame)
    offset.value = velocity = 0
  }

  // 位移以卡片间距为单位。自动播放、箭头、侧卡和键盘先模拟拖动，再沿用松手后的弹簧。
  function move(step: number) {
    if (dragging.value || count < 2) return
    transition(step, velocity, true)
  }

  function transition(step: number, speed: number, simulateDrag: boolean) {
    lastIndex = current.value = wrap(current.value + step)
    if (!visible.value) return settle()
    cancelAnimationFrame(frame)
    offset.value -= step
    const startOffset = offset.value
    const start = performance.now()
    let time = start
    velocity = speed
    // 连续切换时从当前位移和速度接续，反向切换时限制初速，避免甩过目标。
    const duration = 0.24
    const travel = -startOffset * 0.6
    const initial = Math.max(-4, Math.min(4, speed)) * duration
    const end = travel * 1.5
    function tick(now: number) {
      const elapsed = Math.max(0, now - start) / 1000
      const dt = Math.min(0.032, Math.max(0, now - time) / 1000)
      time = now
      if (reduced.value) {
        // 保留短暂的方向提示，不加惯性和回弹。
        if (elapsed >= 0.16) return settle()
        offset.value = startOffset * (1 - elapsed / 0.16) ** 2
      } else if (simulateDrag && elapsed < duration) {
        // 三次 Hermite 插值使拖动末端与弹簧释放速度连续。
        const t = elapsed / duration
        const a = initial + end - 2 * travel
        const b = 3 * travel - 2 * initial - end
        offset.value = startOffset + ((a * t + b) * t + initial) * t
        velocity = ((3 * a * t + 2 * b) * t + initial) / duration
      } else {
        velocity += (-180 * offset.value - 19 * velocity) * dt
        offset.value += velocity * dt
        if (Math.abs(offset.value) < 0.001 && Math.abs(velocity) < 0.015) return settle()
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  function distance(index: number) {
    return wrap(index - current.value - offset.value + count / 2) - count / 2
  }

  let gesture:
    | {
        id: number
        x: number
        y: number
        start: number
        unit: number
        lastX: number
        time: number
        speed: number
      }
    | undefined
  let suppressClick = false
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || count < 2) return
    suppressClick = false
    gesture = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: offset.value,
      unit: Math.max(110, (e.currentTarget as HTMLElement).offsetWidth * 0.72),
      lastX: e.clientX,
      time: e.timeStamp,
      speed: 0,
    }
    const target = e.currentTarget as HTMLElement
    target.setPointerCapture(e.pointerId)
  }
  function drag(e: PointerEvent) {
    const g = gesture
    if (!g || g.id !== e.pointerId) return
    const dx = g.x - e.clientX
    if (!dragging.value) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return
      g.start = offset.value
      cancelAnimationFrame(frame)
      dragging.value = suppressClick = true
    }
    const dt = Math.max(8, e.timeStamp - g.time)
    g.speed = g.speed * 0.35 + (0.65 * (g.lastX - e.clientX) * 1000) / (g.unit * dt)
    g.time = e.timeStamp
    g.lastX = e.clientX
    offset.value = g.start + dx / g.unit
  }
  function release(e: PointerEvent) {
    const g = gesture
    if (!g || g.id !== e.pointerId) return
    gesture = undefined
    if (!dragging.value) return
    dragging.value = false
    const speed = e.type === 'pointerup' && e.timeStamp - g.time < 90 ? Math.max(-5, Math.min(5, g.speed)) : 0
    transition(Math.round(offset.value + speed * 0.09), speed, false)
  }
  function allowClick(e: MouseEvent) {
    return !suppressClick || e.detail === 0
  }

  let inView = false
  function checkVisibility() {
    visible.value = inView && !document.hidden
    if (!visible.value) settle()
  }
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    checkVisibility()
  })
  watch(playing, (enabled, _, onCleanup) => {
    if (!enabled || count < 2) return
    const timer = window.setInterval(() => move(1), 5600)
    onCleanup(() => clearInterval(timer))
  })
  onMounted(() => {
    if (root.value) observer.observe(root.value)
    document.addEventListener('visibilitychange', checkVisibility)
    motion.addEventListener('change', syncMotion)
  })
  onBeforeUnmount(() => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', checkVisibility)
    motion.removeEventListener('change', syncMotion)
    settle()
  })
  return {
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
  }
}
