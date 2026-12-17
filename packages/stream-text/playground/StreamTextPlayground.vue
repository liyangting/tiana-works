<template>
  <div class="playground">
    <header class="playground__head">
      <p class="playground__kicker">@lyt/stream-text</p>
      <h1 class="playground__title">SSE 流式输出 + 打字机</h1>
      <p class="playground__lead">
        本地 Mock 用 ReadableStream 模拟被切碎的网络帧，经过增量 SSE
        解析后进入字符队列，最后由打字机按帧揭示。
      </p>
    </header>

    <section class="playground__panel">
      <div class="playground__toolbar">
        <span class="playground__status" :data-status="status">{{ statusLabel }}</span>
        <div class="playground__actions">
          <button type="button" :disabled="running" @click="startStream">开始</button>
          <button type="button" :disabled="!running" @click="stop">中止</button>
          <button type="button" @click="flushTyping">跳过动画</button>
          <button type="button" @click="resetAll">重置</button>
        </div>
      </div>

      <div class="playground__answer">
        <StreamText
          ref="textRef"
          :text="text"
          :streaming="running"
          :speed="speed"
          :max-chars-per-frame="1"
          :respect-reduced-motion="false"
          @progress="onProgress"
        />
        <p v-if="error" class="playground__error">{{ error.message }}</p>
      </div>

      <div class="playground__toolbar">
        <label class="playground__range">
          速度
          <input v-model.number="speed" type="range" min="10" max="60" step="5" />
          <span>{{ speed }} 字/秒</span>
        </label>
        <span class="playground__meta"> 已接收 {{ text.length }} 字 · 待播放 {{ pending }} 字 </span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { StreamText, useSSEStream } from '../src/index'

const ANSWER_CHUNKS = [
  'SSE 基于普通 HTTP 长连接，服务端单向推送，断线后浏览器会自动重连；WebSocket 是双向长连接，适合聊天和协作编辑。\n\n',
  'SSE 的报文是纯文本事件流，调试成本低，也不需要协议升级；但它只能服务端发、客户端收，并受浏览器同域连接数限制。\n\n',
  '选择上：只需要服务端持续推送就用 SSE；需要低延迟双向通信，再上 WebSocket。',
]

const speed = ref(30)
const shownChars = ref(0)
const textRef = ref<{ flush: () => void; reset: () => void } | null>(null)

/** 把文本包装成合法的 SSE 帧，多行内容拆成多条 data。 */
function toFrame(text: string): string {
  const lines = text.split('\n').map((line) => `data: ${line}`)
  return `${lines.join('\n')}\n\n`
}

/** 用 ReadableStream 模拟被网络任意切片的响应体。 */
function createMockFetch(): typeof fetch {
  const payload = new TextEncoder().encode(`${ANSWER_CHUNKS.map(toFrame).join('')}data: [DONE]\n\n`)

  return async () => {
    let cursor = 0

    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        if (cursor >= payload.length) {
          controller.close()
          return
        }

        // 后台标签页的定时器会被节流，不可见时直接放行
        if (document.visibilityState === 'visible') {
          await new Promise((resolve) => setTimeout(resolve, 60 + Math.random() * 70))
        }

        const size = 16 + Math.floor(Math.random() * 36)
        controller.enqueue(payload.slice(cursor, cursor + size))
        cursor += size
      },
    })

    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }
}

const { status, text, error, start, stop, reset } = useSSEStream({
  url: 'mock://stream-text',
  fetch: createMockFetch(),
})

const running = computed(() => status.value === 'connecting' || status.value === 'streaming')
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

function onProgress(payload: { displayed: number }): void {
  shownChars.value = payload.displayed
}

function startStream(): void {
  shownChars.value = 0
  void start()
}

function flushTyping(): void {
  textRef.value?.flush()
}

function resetAll(): void {
  reset()
  textRef.value?.reset()
  shownChars.value = 0
}

onMounted(() => {
  startStream()
})
</script>

<style scoped lang="scss">
.playground {
  min-height: 100vh;
  padding: 40px 24px 64px;
  box-sizing: border-box;
  background: #14100d;
  color: #f4eadc;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei',
    sans-serif;
}

.playground__head {
  max-width: 920px;
  margin: 0 auto 24px;
}

.playground__kicker {
  margin: 0;
  color: #b09177;
  font-family: ui-monospace, 'SF Mono', Menlo, monospace;
  font-size: 12px;
  letter-spacing: 0.04em;
}

.playground__title {
  margin: 10px 0 0;
  font-size: clamp(26px, 4vw, 36px);
  font-weight: 600;
  letter-spacing: 0.01em;
}

.playground__lead {
  max-width: 42em;
  margin: 12px 0 0;
  color: rgb(244 234 220 / 62%);
  font-size: 14px;
  line-height: 1.8;
}

.playground__panel {
  max-width: 920px;
  padding: 22px;
  margin: 0 auto;
  border: 1px solid rgb(244 234 220 / 12%);
  border-radius: 18px;
  background: #1c1713;
}

.playground__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 20px;
}

.playground__toolbar + .playground__answer {
  margin-top: 18px;
}

.playground__answer {
  min-height: 220px;
  padding: 20px;
  margin-bottom: 18px;
  border: 1px solid rgb(244 234 220 / 10%);
  border-radius: 14px;
  background: #17120f;
  font-size: 15px;
  line-height: 1.95;
}

.playground__status {
  padding: 4px 11px;
  border: 1px solid rgb(244 234 220 / 16%);
  border-radius: 999px;
  color: rgb(244 234 220 / 62%);
  font-size: 12px;
}

.playground__status[data-status='streaming'] {
  border-color: #f2704f;
  color: #f2704f;
}

.playground__status[data-status='done'] {
  border-color: #5c9c7d;
  color: #8fc4a8;
}

.playground__status[data-status='error'] {
  border-color: #c8503c;
  color: #e7806c;
}

.playground__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.playground__actions button {
  padding: 7px 14px;
  border: 1px solid rgb(244 234 220 / 20%);
  border-radius: 999px;
  background: transparent;
  color: rgb(244 234 220 / 82%);
  font-size: 12.5px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.playground__actions button:hover:not(:disabled) {
  border-color: #f2704f;
  background: rgb(242 112 79 / 14%);
}

.playground__actions button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.playground__range {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: rgb(244 234 220 / 62%);
  font-size: 12.5px;
}

.playground__range span {
  min-width: 64px;
  font-family: ui-monospace, 'SF Mono', Menlo, monospace;
  font-size: 11.5px;
}

.playground__meta {
  color: rgb(244 234 220 / 45%);
  font-family: ui-monospace, 'SF Mono', Menlo, monospace;
  font-size: 11.5px;
}

.playground__error {
  margin: 12px 0 0;
  color: #e7806c;
  font-size: 13px;
}
</style>
