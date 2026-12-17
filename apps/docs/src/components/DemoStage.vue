<template>
  <div ref="stage" class="demo-stage" @fullscreenchange="sync">
    <button v-if="available" class="expand" type="button" @click="toggle">
      {{ full ? '退出全屏' : '全屏体验 ↗' }}
    </button>
    <div :data-work="$route.path" class="demo-content"><slot /></div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
const stage = ref<HTMLElement>()
const available = document.fullscreenEnabled
const full = ref(false)
async function toggle() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await stage.value?.requestFullscreen()
}
function sync() {
  full.value = document.fullscreenElement === stage.value
}
</script>
<style scoped lang="scss">
.demo-stage {
  position: relative;
}
.expand {
  position: absolute;
  right: 0;
  top: -48px;
  border: none;
  background: none;
  color: var(--pf-accent);
  font: 13px var(--app-font);
  cursor: pointer;
  padding: 8px;
}
.demo-stage:fullscreen {
  background: var(--pf-bg);
  overflow: auto;
  padding: 60px 4vw 32px;
}
.demo-stage:fullscreen .expand {
  top: 12px;
  right: 4vw;
}
</style>
