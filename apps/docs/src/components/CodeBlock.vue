<template>
  <div class="snippet">
    <button type="button" aria-live="polite" @click="copy">{{ label }}</button>
    <pre class="pf-code"><code>{{code}}</code></pre>
  </div>
</template>
<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { copyText } from '../utils/clipboard'
const props = defineProps<{ code: string }>()
const label = ref('复制代码')
let timer: number | undefined
async function copy() {
  label.value = (await copyText(props.code)) ? '已复制' : '请手动复制'
  clearTimeout(timer)
  timer = window.setTimeout(() => (label.value = '复制代码'), 1800)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
<style scoped lang="scss">
.snippet {
  position: relative;
}
button {
  position: absolute;
  right: 12px;
  top: 8px;
  background: transparent;
  color: #edf0fa;
  border: none;
  cursor: pointer;
  padding: 6px;
}
button:hover {
  color: #a9baff;
}
.pf-code {
  max-width: 100%;
  margin: 16px 0 0;
  padding: 46px 20px 18px;
  overflow-x: auto;
  background: #141a2c;
  border: 1px solid var(--pf-line);
  border-radius: 14px;
  color: #edf0fa;
  font-family: var(--pf-mono);
  font-size: 12.5px;
  line-height: 1.8;
  tab-size: 2;
}
</style>
