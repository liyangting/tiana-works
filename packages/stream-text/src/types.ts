export interface StreamTextProps {
  /** 已接收的完整文本，组件按打字机节奏逐步展示 */
  text: string
  /** 上游是否仍在写入；为 false 且展示追平后触发 complete */
  streaming?: boolean
  /** 每秒展示的字符数 */
  speed?: number
  /** 单帧最多展示的字符数，避免掉帧后一次跳太多 */
  maxCharsPerFrame?: number
  /** 是否展示光标 */
  showCursor?: boolean
  /** 光标字符 */
  cursorText?: string
  /** 跟随系统 prefers-reduced-motion 直接全文展示 */
  respectReducedMotion?: boolean
}
