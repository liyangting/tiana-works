# @lyt/stream-text

Vue 3 的 SSE 流式输出与打字机渲染组件包：把「网络传输」「展示节奏」「视觉渲染」拆成三层，可组合使用，也可单独复用。

## 内容

- `StreamText.vue`：纯渲染组件，按打字机节奏展示累计文本，负责光标、状态与完成事件，不发起请求。
- `useSSEStream.ts`：基于 `fetch` + `ReadableStream` 的 SSE 客户端，支持 POST、自定义 headers、`AbortController` 中止与自定义文本提取。
- `useTypewriter.ts`：基于 `requestAnimationFrame` 时间预算的字符队列调度器，支持标点停顿、跳过动画与系统降动效。
- `sseParser.ts`：增量 SSE 解析器，处理跨 chunk 半帧、多行 `data:`、`event:`、`id:`、`retry:` 与注释行。

## 使用

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { StreamText, useSSEStream } from '@lyt/stream-text'

const { text, status, start, stop } = useSSEStream({
  url: '/api/chat',
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: () => JSON.stringify({ prompt: '介绍一下 SSE' }),
  selectText: (event) => JSON.parse(event.data).choices?.[0]?.delta?.content ?? '',
})

const streaming = computed(() => status.value === 'connecting' || status.value === 'streaming')
</script>

<template>
  <StreamText :text="text" :streaming="streaming" :speed="60" />
  <button :disabled="streaming" @click="start">开始</button>
  <button :disabled="!streaming" @click="stop">中止</button>
</template>
```

## 设计说明

- **传输与渲染解耦**：SSE 只负责追加文本，打字机只消费最新全文；网络突发不会把整段文字瞬间刷到屏幕上。
- **不用逐字定时器**：单条 rAF 链路按时间预算揭示字符，每帧有上限，切回后台后不会补发积压时间。
- **按码点切分**：内部使用 `Array.from` 迭代，避免 emoji 或代理对被拆开；解码使用 `TextDecoder({ stream: true })` 处理跨包 UTF-8。
- **可中止、可跳过**：`stop()` 会取消 reader 并中止请求；`flush()` 立即展示全部文本。
- **降动效**：开启 `respectReducedMotion` 时，系统 `prefers-reduced-motion: reduce` 会直接全文展示。
- `StreamText` 不解析 Markdown、不管理对话列表、不保存业务状态，这些由使用方决定。

## 独立调试

```bash
pnpm --filter @lyt/stream-text dev
```
