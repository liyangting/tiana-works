<template>
  <span class="scene" :class="[entry.name, { running: active, card }]" aria-hidden="true">
    <CapsuleCover v-if="entry.name === 'GachaLottery'" :active="active" />
    <template v-else-if="entry.name === 'Waterfall'">
      <span
        v-for="(tile, i) in tiles"
        :key="i"
        class="tile"
        :style="{
          '--paint': tile.color,
          '--height': tile.height + '%',
          '--top': tile.top + '%',
          '--left': tile.left + '%',
          '--next': tile.next + '%',
          '--new-height': tile.newHeight + '%',
        }"
        ><i
      /></span>
    </template>
    <template v-else-if="entry.name === 'KnowledgeGraph'">
      <span class="planet"></span>
      <span class="path"></span>
      <span v-for="i in 5" :key="i" class="node" :style="{ '--index': i - 3 }"><i /></span>
    </template>
    <template v-else-if="entry.name === 'StreamText'">
      <span class="question">你好，Tiana ✦</span>
      <span class="answer"><b>✦</b><span>你好，欢迎来到</span><span>我的交互作品集。</span></span>
      <span class="typing">•••</span>
    </template>
    <img v-else :src="entry.cover || entry.previews?.[0]?.src" alt="" draggable="false" />
  </span>
</template>
<script setup lang="ts">
import CapsuleCover from './CapsuleCover.vue'
import type { ComponentEntry } from '../data/component-registry'
defineProps<{ entry: ComponentEntry; active: boolean; card?: boolean }>()
const palette = ['#f38d69', '#eebb88', '#f6b29f', '#9bb8d5', '#d79a74', '#ffcb7e']
const tiles = palette.map((color, i) => {
  const col = i % 3
  const first = i < 3
  const split = [52, 32, 46][col],
    next = [30, 52, 34][col]
  return {
    color,
    left: 5 + col * 31,
    top: first ? 9 : 13 + split,
    height: first ? split : 78 - split,
    next: first ? 9 : 13 + next,
    newHeight: first ? next : 78 - next,
  }
})
</script>
<style scoped lang="scss">
.scene {
  display: block;
  position: absolute;
  inset: 0;
  container-type: inline-size;
}
img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.tile,
.node,
.answer,
.question {
  position: absolute;
  border-radius: 5cqw;
  background: #ffffffeb;
  box-shadow:
    0 3cqw 6cqw -2cqw #41426136,
    inset 0 0 0 1px #fff8;
}
.tile {
  width: 28%;
  left: var(--left);
  top: var(--top);
  height: var(--height);
  overflow: hidden;
  border: 1cqw solid white;
}
.tile i {
  display: block;
  height: calc(100% - 11cqw);
  background: linear-gradient(145deg, #ffffff36, transparent), var(--paint);
  border-radius: 4cqw;
}
.tile i::before,
.tile i::after,
.node::after {
  content: '';
  position: absolute;
  height: 1.8cqw;
  border-radius: 2cqw;
  bottom: 6.2cqw;
  background: #bbb5ad;
  left: 3cqw;
  width: 65%;
}
.tile i::after {
  bottom: 2.6cqw;
  width: 40%;
  opacity: 0.52;
}
.tile::after {
  content: '';
  position: absolute;
  right: 3cqw;
  top: 4cqw;
  width: 9cqw;
  height: 9cqw;
  background: #fff7;
  border-radius: 50%;
}
.running .tile {
  animation: reflow 3.6s cubic-bezier(0.6, 0, 0.2, 1);
}
@keyframes reflow {
  35%,
  65% {
    top: var(--next);
    height: var(--new-height);
  }
}
.KnowledgeGraph:not(.card) {
  overflow: hidden;
}
.planet {
  position: absolute;
  width: 86%;
  aspect-ratio: 1;
  top: 50%;
  left: -53%;
  translate: 0 -50%;
  background: url('../assets/knowledge-graph-planet-cream.webp') center/contain no-repeat;
  filter: drop-shadow(0 0 6cqw #86a0fa88);
}
.path {
  position: absolute;
  width: 144%;
  aspect-ratio: 1;
  left: -102%;
  top: 50%;
  translate: 0 -50%;
  border: 1px dashed #699ad8aa;
  border-radius: 100%;
}
.node {
  top: calc(44% + var(--index) * 17%);
  left: calc(48% - var(--index) * var(--index) * 3%);
  width: 48%;
  height: 12%;
  border-radius: 3cqw;
}
.node::before {
  content: '';
  position: absolute;
  width: 7cqw;
  height: 7cqw;
  top: 50%;
  translate: 0 -50%;
  left: -9.5cqw;
  background: radial-gradient(circle at 30% 25%, white, #83b8ff 56%, #5869b1);
  border-radius: 50%;
}
.node::after {
  height: 2cqw;
  top: 35%;
  width: 51%;
  background: #7899c6;
  box-shadow: 0 4cqw #ccd9ee;
}
.node i {
  position: absolute;
  right: 7%;
  width: 20%;
  height: 38%;
  top: 31%;
  border-radius: 2cqw;
  background: #b7ddff;
}
.running .planet {
  animation: spin 5s ease-in-out;
}
.running .node {
  animation: travel 3.6s ease-in-out;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes travel {
  36%,
  64% {
    translate: calc((2 * var(--index) - 1) * 6%) -120%;
  }
}
.question,
.answer {
  font: 500 6cqw/1.65 var(--app-font);
  padding: 5cqw 7cqw;
  text-align: left;
}
.question {
  top: 16%;
  right: 7%;
  background: linear-gradient(145deg, #b4a0ec, #7755c8);
  color: white;
  border-bottom-right-radius: 1cqw;
}
.answer {
  top: 39%;
  left: 6%;
  width: 83%;
  color: #504172;
  border-top-left-radius: 1cqw;
}
.answer b {
  font-size: 9cqw;
  color: #976cd6;
}
.answer span {
  display: block;
  white-space: nowrap;
  width: max-content;
}
.answer span:last-child::after {
  content: '';
  display: inline-block;
  height: 1em;
  width: 2px;
  background: #8056ca;
  vertical-align: middle;
}
.running .answer span {
  animation: type 1s steps(7) 0.2s backwards;
}
.running .answer span:last-child {
  animation-delay: 1.2s;
}
.running .answer span:last-child::after {
  animation: blink 0.6s steps(2) 7;
}
/* 卡片保留回答的轮廓，悬停时逐字加深，避免首帧突然清空。 */
.card .answer span {
  background: linear-gradient(90deg, #504172 50%, #50417266 50%) right / 200% 100% no-repeat;
  background-clip: text;
  color: transparent;
}
.card.running .answer span {
  animation: ink 1s steps(7) 0.2s both;
}
.card.running .answer span:last-child {
  animation-delay: 1.2s;
}
@keyframes ink {
  to {
    background-position: left;
  }
}
.typing {
  position: absolute;
  top: 81%;
  left: 12%;
  letter-spacing: 2cqw;
  color: #9577cd;
  font-size: 6cqw;
}
@keyframes type {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0);
  }
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
