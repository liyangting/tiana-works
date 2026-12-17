<template>
  <div class="stream-demo">
    <div class="stream-demo__screen">
      <div class="stream-demo__bar">
        <span class="stream-demo__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="stream-demo__status" :data-status="status">{{ statusLabel }}</span>
        <span class="stream-demo__meter">{{ text.length }} 字到达 · {{ pending }} 字待播放</span>
      </div>

      <div class="stream-demo__chat">
        <div class="stream-demo__row is-user">
          <span class="stream-demo__avatar">我</span>
          <p class="stream-demo__bubble">{{ current.question }}</p>
        </div>

        <div class="stream-demo__row is-ai">
          <span class="stream-demo__avatar is-ai">AI</span>
          <div class="stream-demo__answer">
            <div ref="scrollEl" class="stream-demo__scroll" @scroll="onScroll">
              <StreamText
                ref="textRef"
                :text="text"
                :streaming="streaming"
                :speed="speed"
                :max-chars-per-frame="1"
                :respect-reduced-motion="false"
                @progress="onProgress"
                @complete="onComplete"
              />
              <p v-if="error" class="stream-demo__error">{{ error.message }}</p>
              <p v-else-if="!text && status === 'idle'" class="stream-demo__idle">
                点击「开始流式」，或直接选择一个示例问题。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="stream-demo__chips" role="group" aria-label="示例问题">
      <button
        v-for="(item, index) in questions"
        :key="item.id"
        type="button"
        :class="{ 'is-active': index === activeIndex }"
        @click="ask(index)"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="stream-demo__controls">
      <div class="stream-demo__group">
        <button
          type="button"
          class="stream-demo__action is-primary"
          :disabled="streaming"
          @click="startStream"
        >
          开始流式
        </button>
        <button type="button" class="stream-demo__action" :disabled="!streaming" @click="stop">中止</button>
        <button type="button" class="stream-demo__action" @click="flushTyping">跳过打字机</button>
        <button type="button" class="stream-demo__action" @click="resetAll">重置</button>
      </div>

      <label class="stream-demo__range">
        <span>速度</span>
        <input v-model.number="speed" type="range" min="10" max="60" step="5" aria-label="打字速度" />
        <em>{{ speed }} 字/秒</em>
      </label>
    </div>

    <p class="stream-demo__hint">
      Mock 会把响应体按随机字节长度切片，用来覆盖跨包 UTF-8 与 SSE 半帧；事件体按
      <code>data:</code> 行返回文本。演示为了看清逐字节奏，关闭了系统降动效并限制每帧只展示 1
      个字符；组件默认仍会跟随 <code>prefers-reduced-motion</code>。
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { StreamText, useSSEStream } from '@lyt/stream-text'

interface DemoQuestion {
  id: string
  label: string
  question: string
  chunks: string[]
}

const questions: DemoQuestion[] = [
  {
    id: 'sse-vs-ws',
    label: 'SSE 和 WebSocket 怎么选？',
    question: '用三句话说明 SSE 和 WebSocket 的区别与选择依据。',
    chunks: [
      'SSE 基于普通 HTTP 长连接，服务端单向推送，断线后浏览器会自动重连；WebSocket 是双向长连接，适合聊天和协作编辑。\n\n',
      'SSE 的报文是纯文本事件流，调试成本低，也不需要协议升级；但它只能服务端发、客户端收，并受浏览器同域连接数限制。\n\n',
      '选择上：只需要服务端持续推送就用 SSE；需要低延迟双向通信，再上 WebSocket。',
    ],
  },
  {
    id: 'typewriter-buffer',
    label: '为什么打字机要做缓冲？',
    question: '流式输出时，为什么需要字符队列和打字机缓冲？',
    chunks: [
      'SSE 的到达节奏由网络决定，可能一秒涌进几百字；而逐字上屏的节奏由渲染决定，两者必须解耦。\n\n',
      '如果直接把每个数据块写进 DOM，会看到整段闪现、滚动抖动，屏幕阅读器也会反复播报。引入字符队列后，网络只管追加，渲染按帧消费。\n\n',
      '再配合「跳过动画」和 prefers-reduced-motion，既不牺牲可读性，也照顾无障碍与低性能设备。',
    ],
  },
  {
    id: 'utf8-boundary',
    label: '中文和 emoji 会被拆开吗？',
    question: '网络按字节切片时，中文和 emoji 为什么不会被截断？',
    chunks: [
      'SSE 帧是文本协议，但网络按字节切片，一个中文字或 emoji 可能被拆到两个包里。\n\n',
      '先用 TextDecoder 的 stream 模式解码，再按码点 Array.from 切分，最后才进入字符队列，就不会出现半个字或乱码。\n\n',
      '演示里的 Mock 流会把响应体按随机字节长度切开，正好覆盖这种边界。',
    ],
  },
]

const activeIndex = ref(0)
const speed = ref(10)
const shownChars = ref(0)
const textRef = ref<{ flush: () => void; reset: () => void } | null>(null)
const scrollEl = ref<HTMLElement | null>(null)

let stickToBottom = true
let mockFetch: typeof fetch = createMockFetch(questions[0].chunks)

const current = computed(() => questions[activeIndex.value])

const { status, text, error, start, stop, reset } = useSSEStream({
  url: 'mock://stream-text',
  fetch: (input, init) => mockFetch(input, init),
})

const streaming = computed(() => status.value === 'connecting' || status.value === 'streaming')
const pending = computed(() => Math.max(0, text.value.length - shownChars.value))

const statusLabel = computed(() => {
  switch (status.value) {
    case 'connecting':
      return '连接中'
    case 'streaming':
      return pending.value > 0 ? '接收中 · 打字中' : '接收中'
    case 'done':
      return pending.value > 0 ? '收尾中' : '已完成'
    case 'aborted':
      return '已中止'
    case 'error':
      return '连接失败'
    default:
      return '等待开始'
  }
})

/** 把文本包装成合法的 SSE 帧，多行内容拆成多条 data。 */
function toFrame(text: string): string {
  const lines = text.split('\n').map((line) => `data: ${line}`)
  return `${lines.join('\n')}\n\n`
}

/** 用 ReadableStream 模拟被网络任意切片的响应体。 */
function createMockFetch(chunks: string[]): typeof fetch {
  const payload = new TextEncoder().encode(`${chunks.map(toFrame).join('')}data: [DONE]\n\n`)

  return async () => {
    let cursor = 0

    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        if (cursor >= payload.length) {
          controller.close()
          return
        }

        // 后台标签页的定时器会被节流，不可见时直接放行，避免演示卡住
        if (document.visibilityState === 'visible') {
          await new Promise((resolve) => setTimeout(resolve, 55 + Math.random() * 65))
        }

        const size = 14 + Math.floor(Math.random() * 34)

        try {
          controller.enqueue(payload.slice(cursor, cursor + size))
          cursor += size
        } catch {
          // 请求已中止，流已被 reader.cancel 关闭
        }
      },
    })

    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }
}

function onProgress(payload: { displayed: number }): void {
  shownChars.value = payload.displayed
}

function onComplete(): void {
  stickToBottom = true
}

function onScroll(): void {
  const el = scrollEl.value
  if (!el) {
    return
  }
  stickToBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 56
}

function startStream(): void {
  mockFetch = createMockFetch(current.value.chunks)
  shownChars.value = 0
  stickToBottom = true
  void start()
}

function ask(index: number): void {
  activeIndex.value = index
  startStream()
}

function flushTyping(): void {
  textRef.value?.flush()
}

function resetAll(): void {
  reset()
  textRef.value?.reset()
  shownChars.value = 0
  stickToBottom = true
}

watch([() => text.value, shownChars], async () => {
  if (!stickToBottom) {
    return
  }

  await nextTick()

  const el = scrollEl.value
  if (el) {
    el.scrollTop = el.scrollHeight
  }
})

onMounted(() => {
  startStream()
})
</script>

<style scoped lang="scss">
.stream-demo {
  padding: 22px;
  border: 1px solid var(--pf-line);
  border-radius: 18px;
  background: var(--pf-surface);
}

.stream-demo__screen {
  overflow: hidden;
  border: 1px solid var(--pf-line);
  border-radius: 14px;
  background: var(--pf-bg-soft);
}

.stream-demo__bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--pf-line);
}

.stream-demo__dots {
  display: inline-flex;
  gap: 5px;

  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--pf-line-strong);
  }
}

.stream-demo__status {
  padding: 2px 9px;
  border: 1px solid var(--pf-line);
  border-radius: 999px;
  color: var(--pf-text-dim);
  font-family: var(--pf-mono);
  font-size: 10.5px;

  &[data-status='streaming'] {
    border-color: var(--pf-accent);
    color: var(--pf-accent);
  }

  &[data-status='done'] {
    border-color: rgb(74 130 101 / 42%);
    color: rgb(58 112 84);
  }

  &[data-status='error'] {
    border-color: #c8503c;
    color: #c8503c;
  }
}

.stream-demo__meter {
  margin-left: auto;
  color: var(--pf-text-dim);
  font-family: var(--pf-mono);
  font-size: 10.5px;
}

.stream-demo__chat {
  display: grid;
  gap: 14px;
  padding: 18px;
}

.stream-demo__row {
  display: flex;
  align-items: flex-start;
  gap: 10px;

  &.is-user {
    justify-content: flex-end;
  }
}

.stream-demo__avatar {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--pf-line);
  border-radius: 50%;
  background: var(--pf-surface);
  color: var(--pf-text-dim);
  font-size: 10.5px;

  &.is-ai {
    border-color: var(--pf-accent);
    color: var(--pf-accent);
  }
}

.stream-demo__bubble {
  max-width: 76%;
  padding: 9px 14px;
  margin: 0;
  border-radius: 14px 14px 4px;
  background: var(--pf-accent-soft);
  color: var(--pf-text);
  font-size: 13.5px;
  line-height: 1.75;
}

.stream-demo__answer {
  flex: 1;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--pf-line);
  border-radius: 14px 14px 14px 4px;
  background: var(--pf-surface);
}

.stream-demo__scroll {
  max-height: 260px;
  overflow-y: auto;
  color: var(--pf-text);
  font-size: 13.5px;
  line-height: 1.95;
}

.stream-demo__idle {
  margin: 0;
  color: var(--pf-text-dim);
  font-size: 13px;
}

.stream-demo__error {
  margin: 12px 0 0;
  color: #c8503c;
  font-size: 12.5px;
}

.stream-demo__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.stream-demo__chips button {
  padding: 5px 12px;
  border: 1px solid var(--pf-line);
  border-radius: 999px;
  background: transparent;
  color: var(--pf-text-soft);
  font-size: 12px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    color 0.2s ease,
    background-color 0.2s ease;

  &:hover,
  &.is-active {
    border-color: var(--pf-accent);
    background: var(--pf-accent-soft);
    color: var(--pf-accent);
  }
}

.stream-demo__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
  padding-top: 16px;
  margin-top: 16px;
  border-top: 1px solid var(--pf-line);
}

.stream-demo__group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.stream-demo__action {
  padding: 6px 13px;
  border: 1px solid var(--pf-line);
  border-radius: 999px;
  background: transparent;
  color: var(--pf-text-soft);
  font-size: 12px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    opacity 0.2s ease;

  &:hover:not(:disabled) {
    border-color: var(--pf-accent);
    background: var(--pf-accent-soft);
  }

  &.is-primary {
    border-color: var(--pf-accent);
    color: var(--pf-accent);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.stream-demo__range {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--pf-text-dim);
  font-size: 12px;

  input {
    width: 110px;
    accent-color: var(--pf-accent);
  }

  em {
    min-width: 66px;
    font-family: var(--pf-mono);
    font-size: 11px;
    font-style: normal;
  }
}

.stream-demo__hint {
  margin: 14px 0 0;
  color: var(--pf-text-dim);
  font-size: 11.5px;
  line-height: 1.8;

  code {
    padding: 1px 5px;
    border: 1px solid var(--pf-line);
    border-radius: 4px;
    background: var(--pf-bg-soft);
    font-family: var(--pf-mono);
    font-size: 0.94em;
  }
}

@media (max-width: 720px) {
  .stream-demo {
    padding: 16px;
  }
}
</style>
