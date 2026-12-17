export interface SSEEvent {
  /** 事件名，未声明时为 message */
  event: string
  /** 同一帧内多行 data 以 \n 拼接后的内容 */
  data: string
  id?: string
  retry?: number
}

export interface SSEParser {
  /** 写入一段已解码的文本，可包含不完整帧 */
  feed(chunk: string): void
  /** 结束输入，派发缓冲区中最后一个未以空行结尾的事件 */
  end(): void
  /** 丢弃缓冲并停止继续解析 */
  reset(): void
}

/**
 * 增量 SSE 解析器：只负责把分片的文本拼装成完整事件，不解析业务数据，
 * 也不决定文本如何展示。
 */
export function createSSEParser(onEvent: (event: SSEEvent) => void): SSEParser {
  let buffer = ''
  let eventName = ''
  let dataLines: string[] = []
  let lastId: string | undefined
  let retry: number | undefined
  let stopped = false

  function dispatch(): void {
    if (stopped) {
      return
    }

    if (dataLines.length === 0) {
      eventName = ''
      retry = undefined
      return
    }

    const event: SSEEvent = {
      event: eventName || 'message',
      data: dataLines.join('\n'),
    }

    if (lastId !== undefined) {
      event.id = lastId
    }

    if (retry !== undefined) {
      event.retry = retry
    }

    eventName = ''
    dataLines = []
    retry = undefined
    onEvent(event)
  }

  function processLine(line: string): void {
    if (line === '') {
      dispatch()
      return
    }

    // 以冒号开头的是注释行，用于保活，不产生事件
    if (line.startsWith(':')) {
      return
    }

    const colonAt = line.indexOf(':')
    const field = colonAt === -1 ? line : line.slice(0, colonAt)
    let value = colonAt === -1 ? '' : line.slice(colonAt + 1)

    if (value.startsWith(' ')) {
      value = value.slice(1)
    }

    if (field === 'data') {
      dataLines.push(value)
      return
    }

    if (field === 'event') {
      eventName = value
      return
    }

    if (field === 'id') {
      // 规范要求忽略包含 NUL 的 id
      if (!value.includes('\0')) {
        lastId = value
      }
      return
    }

    if (field === 'retry') {
      const parsed = Number(value)
      if (Number.isInteger(parsed) && parsed >= 0) {
        retry = parsed
      }
    }
  }

  return {
    feed(chunk) {
      if (stopped || !chunk) {
        return
      }

      buffer += chunk

      while (buffer.length > 0) {
        let terminator = -1
        let step = 1

        for (let index = 0; index < buffer.length; index += 1) {
          const char = buffer[index]

          if (char === '\n') {
            terminator = index
            break
          }

          if (char === '\r') {
            // 行尾的 CR 可能是下一片才到达的 CRLF，先等待
            if (index === buffer.length - 1) {
              terminator = -1
              break
            }

            terminator = index
            step = buffer[index + 1] === '\n' ? 2 : 1
            break
          }
        }

        if (terminator === -1) {
          break
        }

        const line = buffer.slice(0, terminator)
        buffer = buffer.slice(terminator + step)
        processLine(line)
      }
    },
    end() {
      if (stopped) {
        return
      }

      const rest = buffer.endsWith('\r') ? buffer.slice(0, -1) : buffer
      buffer = ''

      if (rest) {
        processLine(rest)
      }

      dispatch()
    },
    reset() {
      stopped = true
      buffer = ''
      eventName = ''
      dataLines = []
      lastId = undefined
      retry = undefined
    },
  }
}
