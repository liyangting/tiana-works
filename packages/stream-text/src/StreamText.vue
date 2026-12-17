<template>
  <span class="stream-text" :aria-busy="busy">
    <slot :displayed="displayed" :typing="typing" :done="done" :flush="flush">
      <span class="stream-text__content">{{ displayed }}</span>
      <span v-if="showCursor && busy" class="stream-text__cursor" aria-hidden="true">{{ cursorText }}</span>
    </slot>
  </span>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'

import { useTypewriter } from './useTypewriter'
import type { StreamTextProps } from './types'

const props = withDefaults(defineProps<StreamTextProps>(), {
  streaming: false,
  speed: 60,
  maxCharsPerFrame: 8,
  showCursor: true,
  cursorText: '▍',
  respectReducedMotion: true,
})

const emit = defineEmits<{
  complete: []
  progress: [payload: { displayed: number; total: number }]
}>()

const { displayed, typing, push, flush, reset } = useTypewriter({
  speed: () => props.speed,
  maxCharsPerFrame: () => props.maxCharsPerFrame,
  respectReducedMotion: () => props.respectReducedMotion,
})

watch(
  () => props.text,
  (text) => {
    push(text)
  },
  { immediate: true },
)

watch(displayed, (value) => {
  emit('progress', { displayed: value.length, total: props.text.length })
})

const busy = computed(() => props.streaming || typing.value)
const done = computed(() => !props.streaming && !typing.value)

watch(done, (value) => {
  if (value) {
    emit('complete')
  }
})

defineExpose({ flush, reset })
</script>

<style scoped lang="scss">
.stream-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.stream-text__cursor {
  display: inline-block;
  margin-left: 1px;
  opacity: 0.72;
  animation: stream-text-blink 1s steps(2, start) infinite;
}

@keyframes stream-text-blink {
  50% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stream-text__cursor {
    animation: none;
    opacity: 0.72;
  }
}
</style>
