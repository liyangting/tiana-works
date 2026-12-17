// 只在可交互卡片内写入局部坐标，触摸滚动和降动效模式不跟随指针。
export function trackHighlight(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const card = event.currentTarget as HTMLElement
  const bounds = card.getBoundingClientRect()
  card.style.setProperty('--light-x', `${event.clientX - bounds.left}px`)
  card.style.setProperty('--light-y', `${event.clientY - bounds.top}px`)
}
