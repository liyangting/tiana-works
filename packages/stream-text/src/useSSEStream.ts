import { getCurrentScope, onScopeDispose, ref, type Ref } from 'vue'
import { createSSEParser, type SSEEvent } from './sseParser'

export type SSEStreamStatus = 'idle' | 'connecting' | 'streaming' | 'done' | 'aborted' | 'error'

export interface SSEStreamOptions {
  /** 请求地址，允许传入 getter 以便随外部状态切换 */
  url: string | (() => string)
  method?: string
  headers?: Record<string, string> | (() => Record<string, string>)
  body?: BodyInit | (() => BodyInit | undefined)
  /** 替换内置 fetch，便于测试或复用业务请求层 */
  fetch?: typeof fetch
  /** 从事件中提取追加到文本的片段；返回空值表示忽略该事件 */
  selectText?: (event: SSEEvent) => string | null | undefined
  autoStart?: boolean
  onEvent?: (event: SSEEvent) => void
  onDone?: () => void
  onError?: (error: Error) => void
}

export interface SSEStreamReturn {
  status: Ref<SSEStreamStatus>
  text: Ref<string>
  error: Ref<Error | null>
  start: () => Promise<void>
  stop: () => void
  reset: () => void
}

/**
 * 用 fetch 读取 text/event-stream，逐帧追加文本。
 * 相比 EventSource，fetch 支持 POST、自定义 headers 与主动中止。
 */
export function useSSEStream(options: SSEStreamOptions): SSEStreamReturn {
  const status = ref<SSEStreamStatus>('idle')
  const text = ref('')
  const error = ref<Error | null>(null)

  const selectText: (event: SSEEvent) => string | null | undefined =
    options.selectText ?? ((event) => event.data)

  let controller: AbortController | null = null
  let runId = 0

  async function start(): Promise<void> {
    if (status.value === 'connecting' || status.value === 'streaming') {
      return
    }

    controller?.abort()
    controller = null

    const currentRun = runId + 1
    runId = currentRun

    const abort = new AbortController()
    controller = abort
    error.value = null
    text.value = ''
    status.value = 'connecting'

    let shouldStop = false

    const parser = createSSEParser((event) => {
      if (currentRun !== runId || shouldStop) {
        return
      }

      options.onEvent?.(event)

      if (event.data === '[DONE]') {
        shouldStop = true
        return
      }

      const piece = selectText(event)

      if (piece) {
        text.value += piece
      }
    })

    try {
      const fetcher = options.fetch ?? globalThis.fetch
      const url = typeof options.url === 'function' ? options.url() : options.url
      const headers = typeof options.headers === 'function' ? options.headers() : options.headers
      const body = typeof options.body === 'function' ? options.body() : options.body

      const response = await fetcher(url, {
        method: options.method ?? (body ? 'POST' : 'GET'),
        headers: { Accept: 'text/event-stream', ...headers },
        body,
        signal: abort.signal,
      })

      if (!response.ok) {
        throw new Error(`SSE 请求失败：${response.status} ${response.statusText}`)
      }

      if (!response.body) {
        throw new Error('当前响应不支持流式读取')
      }

      status.value = 'streaming'

      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')
      const cancelReader = (): void => {
        void reader.cancel().catch(() => undefined)
      }

      abort.signal.addEventListener('abort', cancelReader)

      try {
        while (!shouldStop) {
          const { done, value } = await reader.read()

          if (done) {
            break
          }

          if (value) {
            parser.feed(decoder.decode(value, { stream: true }))
          }
        }

        if (!shouldStop && !abort.signal.aborted) {
          parser.feed(decoder.decode())
        }
      } finally {
        abort.signal.removeEventListener('abort', cancelReader)

        if (shouldStop) {
          await reader.cancel().catch(() => undefined)
        }

        if (!abort.signal.aborted) {
          parser.end()
        }

        reader.releaseLock()
      }

      if (currentRun !== runId) {
        return
      }

      if (abort.signal.aborted) {
        status.value = 'aborted'
        return
      }

      status.value = 'done'
      options.onDone?.()
    } catch (caught) {
      if (currentRun !== runId) {
        return
      }

      if (abort.signal.aborted || (caught instanceof DOMException && caught.name === 'AbortError')) {
        status.value = 'aborted'
        return
      }

      const failure = caught instanceof Error ? caught : new Error(String(caught))
      error.value = failure
      status.value = 'error'
      options.onError?.(failure)
    } finally {
      if (currentRun === runId) {
        controller = null
      }
    }
  }

  function stop(): void {
    if (status.value !== 'connecting' && status.value !== 'streaming') {
      return
    }

    runId += 1
    controller?.abort()
    controller = null
    status.value = 'aborted'
  }

  function reset(): void {
    stop()
    status.value = 'idle'
    text.value = ''
    error.value = null
  }

  if (options.autoStart && typeof window !== 'undefined') {
    void start()
  }

  if (getCurrentScope()) {
    onScopeDispose(() => {
      runId += 1
      controller?.abort()
      controller = null
    })
  }

  return { status, text, error, start, stop, reset }
}
