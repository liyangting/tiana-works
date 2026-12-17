import {
  computed,
  getCurrentScope,
  onScopeDispose,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

const PUNCTUATION = /[，。！？；：、,.!?;:…—\n]/

export interface TypewriterOptions {
  /** 每秒展示的字符数，默认 60 */
  speed?: MaybeRefOrGetter<number>
  /** 单帧最多展示的字符数，避免掉帧后一次跳太多，默认 8 */
  maxCharsPerFrame?: MaybeRefOrGetter<number>
  /** 标点后的额外停顿毫秒数，默认 90 */
  pauseAfterPunctuation?: MaybeRefOrGetter<number>
  /** 关闭后直接全文展示，默认开启 */
  enabled?: MaybeRefOrGetter<boolean>
  /** 跟随系统 prefers-reduced-motion 直接全文展示，默认开启 */
  respectReducedMotion?: MaybeRefOrGetter<boolean>
}

export interface TypewriterReturn {
  /** 当前已经展示出的文本 */
  displayed: Ref<string>
  /** 是否还有未展示的字符 */
  typing: ComputedRef<boolean>
  /** 待展示的字符数 */
  pendingCount: ComputedRef<number>
  /** 更新完整文本，内部只追加新增部分 */
  push: (text: string) => void
  /** 立即展示全部文本 */
  flush: () => void
  /** 清空展示与缓冲 */
  reset: () => void
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * 打字机调度器：网络可以随时追加文本，这里只按时间预算逐帧揭示，
 * 用单条 requestAnimationFrame 链路代替逐字符定时器。
 */
export function useTypewriter(options: TypewriterOptions = {}): TypewriterReturn {
  const displayed = ref('')
  const targetText = ref('')
  const targetChars = ref<string[]>([])
  const revealed = ref(0)

  let rafId: number | null = null
  let lastTime = 0
  let budget = 0
  let pauseUntil = 0
  let disposed = false

  const speed = computed(() => Math.max(1, toValue(options.speed) ?? 60))
  const maxPerFrame = computed(() => Math.max(1, toValue(options.maxCharsPerFrame) ?? 8))
  const pauseMs = computed(() => Math.max(0, toValue(options.pauseAfterPunctuation) ?? 90))
  const enabled = computed(() => toValue(options.enabled) !== false)
  const respectReducedMotion = computed(() => toValue(options.respectReducedMotion) !== false)

  const typing = computed(() => revealed.value < targetChars.value.length)
  const pendingCount = computed(() => Math.max(0, targetChars.value.length - revealed.value))

  function isInstant(): boolean {
    return (respectReducedMotion.value && prefersReducedMotion()) || !enabled.value
  }

  function stopLoop(): void {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
    }
    rafId = null
    lastTime = 0
    budget = 0
  }

  function advance(count: number): void {
    const chars = targetChars.value
    const from = revealed.value
    const to = Math.min(from + count, chars.length)

    if (to <= from) {
      return
    }

    displayed.value += chars.slice(from, to).join('')
    revealed.value = to

    const lastChar = chars[to - 1]

    if (lastChar && pauseMs.value > 0 && PUNCTUATION.test(lastChar)) {
      pauseUntil = performance.now() + pauseMs.value
    }
  }

  function schedule(): void {
    if (disposed || rafId !== null) {
      return
    }

    if (typeof requestAnimationFrame !== 'function') {
      finishNow()
      return
    }

    rafId = requestAnimationFrame(tick)
  }

  function tick(timestamp: number): void {
    rafId = null

    if (disposed) {
      return
    }

    if (lastTime === 0) {
      lastTime = timestamp
    }

    // 切回后台再回来时不补发积压的时间预算
    const delta = Math.min(timestamp - lastTime, 100)
    lastTime = timestamp

    if (timestamp < pauseUntil) {
      schedule()
      return
    }

    budget = Math.min(budget + (delta * speed.value) / 1000, maxPerFrame.value)

    const count = Math.min(Math.floor(budget), maxPerFrame.value)

    if (count > 0) {
      budget -= count
      advance(count)
    }

    if (revealed.value < targetChars.value.length) {
      schedule()
    } else {
      // 队列排空后重新计时，避免下一条文本到达时把空闲时间算成一笔预算，
      // 一帧蹦出好几个字符。
      budget = 0
      lastTime = 0
    }
  }

  function finishNow(): void {
    stopLoop()
    pauseUntil = 0
    displayed.value = targetText.value
    revealed.value = targetChars.value.length
  }

  function push(text: string): void {
    if (text === targetText.value) {
      return
    }

    targetText.value = text
    targetChars.value = Array.from(text)

    // 新文本不是当前展示内容的延伸，视为一条新消息
    if (!text.startsWith(displayed.value)) {
      displayed.value = ''
      revealed.value = 0
      budget = 0
      pauseUntil = 0
    }

    if (isInstant()) {
      finishNow()
      return
    }

    if (revealed.value < targetChars.value.length) {
      schedule()
    }
  }

  function flush(): void {
    finishNow()
  }

  function reset(): void {
    stopLoop()
    targetText.value = ''
    targetChars.value = []
    displayed.value = ''
    revealed.value = 0
    pauseUntil = 0
  }

  watch(enabled, (value) => {
    if (!value) {
      finishNow()
    }
  })

  if (getCurrentScope()) {
    onScopeDispose(() => {
      disposed = true
      stopLoop()
    })
  }

  return { displayed, typing, pendingCount, push, flush, reset }
}
