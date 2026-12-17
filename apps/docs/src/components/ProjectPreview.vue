<template>
  <figure class="project-preview" :style="{ '--ink': color }">
    <div class="frame">
      <Transition name="reveal">
        <div :key="project.slug" class="artwork" :class="project.slug">
          <img v-if="project.visual?.src" :src="project.visual.src" :alt="project.visual.caption" />
          <template v-else>
            <div class="illustration" aria-hidden="true">
              <template v-if="project.slug === 'smart-learning-platform'">
                <div class="orbit"><i /><i /><i /></div>
                <div class="planet"></div>
                <span class="bubble"><MagicStick /> AI 学伴</span>
                <span class="bubble"><Reading /> 知识地图</span>
              </template>
              <template v-else-if="project.slug === 'component-assets'">
                <img
                  v-for="entry in publishedComponents.slice(0, 3)"
                  :key="entry.name"
                  :src="entry.cover"
                  class="sample"
                  alt=""
                />
              </template>
              <template v-else-if="project.slug === 'bp-banpick-tool'">
                <div v-for="side in ['A', 'B']" :key="side" class="team">
                  <b>TEAM {{ side }}</b>
                  <div v-for="n in 3" :key="n"><UserFilled /><i /></div>
                </div>
                <strong class="vs">VS</strong>
              </template>
              <template v-else-if="['home-stock', 'zd-gongchengtong'].includes(project.slug)">
                <div class="phone">
                  <strong>{{ project.slug === 'home-stock' ? '有物家' : '工程通' }}</strong>
                  <div class="tiles">
                    <span v-for="(icon, index) in icons" :key="index"><component :is="icon" /></span>
                  </div>
                  <i /><i />
                </div>
                <span class="bubble"
                  ><CircleCheckFilled />{{ project.slug === 'home-stock' ? '家庭共享' : '移动审批' }}</span
                >
                <span class="bubble"
                  ><FolderOpened />{{ project.slug === 'home-stock' ? '物品清单' : '项目管理' }}</span
                >
              </template>
              <div v-else class="window">
                <div class="bar"><i /><i /><i /></div>
                <div class="sidebar"><Grid /><i /><i /><i /><i /></div>
                <div class="workspace">
                  <strong>{{ project.visual?.caption }}</strong>
                  <div v-if="project.slug === 'high-risk-control'" class="chart">
                    <i
                      v-for="n in [32, 48, 40, 65, 74, 56, 85, 70, 93]"
                      :key="n"
                      :style="{ height: n + '%' }"
                    />
                  </div>
                  <div v-else-if="project.slug === 'enterprise-saas-platform'" class="designer">
                    <i /><i /><span><Picture /></span><Pointer />
                  </div>
                  <div v-else class="table">
                    <span v-for="n in 4" :key="n"><UserFilled /><i /><i /><CircleCheckFilled /></span>
                  </div>
                </div>
              </div>
            </div>
            <span class="note">示意图</span>
          </template>
        </div>
      </Transition>
    </div>
    <figcaption :key="project.slug">
      <strong>{{ project.name }}</strong>
      <div class="tags">
        <span v-for="tag in project.tags" :key="tag">{{ tag }}</span>
      </div>
      <dl>
        <div v-for="metric in project.metrics" :key="metric.label">
          <dt>{{ metric.label }}</dt>
          <dd>{{ metric.value }}</dd>
        </div>
      </dl>
    </figcaption>
  </figure>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import {
  MagicStick,
  Reading,
  UserFilled,
  CircleCheckFilled,
  FolderOpened,
  Grid,
  Picture,
  Pointer,
  Apple,
  Box,
  House,
  ShoppingBag,
  Document,
  Calendar,
  Location,
  Camera,
} from '@element-plus/icons-vue'
import { publishedComponents } from '../data/component-registry'
import type { ProjectEntry } from '../data/project-registry'
const props = defineProps<{ project: ProjectEntry; color: string }>()
const icons = computed(() =>
  props.project.slug === 'home-stock'
    ? [Apple, Box, House, ShoppingBag]
    : [Document, Calendar, Location, Camera],
)
</script>
<style scoped lang="scss">
.project-preview {
  margin: 0;
  min-width: 0;
}
.frame {
  position: relative;
  aspect-ratio: 1.6;
  border-radius: 22px;
  overflow: hidden;
  isolation: isolate;
  background: var(--pf-bg-soft);
  container-type: inline-size;
}
.artwork {
  position: absolute;
  inset: 0;
  overflow: hidden;
  color: var(--ink);
  background:
    radial-gradient(ellipse at 16% 12%, #ffffffb3, transparent 65%),
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--ink) 15%, white),
      color-mix(in srgb, var(--ink) 44%, white)
    );
}
.artwork > img {
  height: 100%;
  width: 100%;
  object-fit: contain;
}
.illustration {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 2.6cqw;
}
.illustration svg {
  width: 1.35em;
  height: 1.35em;
}
.note {
  position: absolute;
  right: 3%;
  bottom: 4%;
  font-size: clamp(10px, 2cqw, 12px);
  background: #ffffffbc;
  border-radius: 15px;
  padding: 3px 9px;
  color: #414961;
}
.smart-learning-platform {
  background:
    radial-gradient(circle at 64% 25%, #5f83ed, transparent 60%),
    linear-gradient(120deg, #172363, #5367cf 70%, #b3aafa);
}
.smart-learning-platform::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(white 0.15cqw, transparent 0.22cqw) 0 0 / 8cqw 9cqw,
    radial-gradient(#fff8 0.09cqw, transparent 0.2cqw) 3cqw 1cqw / 5cqw 6cqw;
  opacity: 0.5;
}
.planet {
  width: 42%;
  aspect-ratio: 1;
  background: url('../assets/knowledge-graph-planet-cream.webp') center/contain no-repeat;
  filter: drop-shadow(0 0 4cqw #80caff);
  transform: rotate(-22deg);
}
.orbit,
.planet,
.sample,
.team,
.vs {
  grid-area: 1/1;
}
.orbit {
  border: 1px solid #fffc;
  border-radius: 50%;
  width: 82%;
  height: 49%;
  transform: rotate(-22deg);
  position: relative;
}
.orbit i {
  position: absolute;
  width: 3cqw;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 2cqw white;
  left: 12%;
  top: 10%;
}
.orbit i:nth-child(2) {
  left: 80%;
  top: 84%;
  width: 1.8cqw;
}
.orbit i:last-child {
  left: 96%;
  top: 27%;
  background: #ffe3a2;
}
.bubble,
.team,
.window,
.phone,
.sample {
  border: 1px solid #fff9;
  background: #fffe;
  box-shadow: 0 3cqw 6cqw -2cqw #14204d50;
}
.bubble {
  display: flex;
  align-items: center;
  gap: 1.6cqw;
  border-radius: 3cqw;
  position: absolute;
  left: 9%;
  bottom: 23%;
  padding: 2cqw 3cqw;
  font-weight: 600;
}
.bubble:last-child {
  left: auto;
  bottom: auto;
  right: 9%;
  top: 22%;
}
.sample {
  width: 46%;
  border-radius: 3cqw;
  transform: translate(-44%, 8%) rotate(-14deg);
}
.sample:nth-child(2) {
  transform: translate(44%, 8%) rotate(14deg);
}
.sample:last-child {
  transform: translateY(-18%);
  width: 50%;
}
.team {
  border-radius: 3cqw;
  padding: 3cqw;
  width: 32%;
  transform: translateX(-62%) rotate(-6deg);
}
.team:nth-child(2) {
  transform: translateX(62%) rotate(6deg);
  color: #3260bf;
}
.team div,
.table span {
  display: flex;
  align-items: center;
  gap: 2cqw;
  background: color-mix(in srgb, currentColor 10%, white);
  padding: 1.5cqw;
  border-radius: 1cqw;
  margin-top: 1.6cqw;
}
.team i,
.table i,
.phone i,
.designer i,
.sidebar i {
  display: block;
  height: 1.2cqw;
  width: 60%;
  background: currentColor;
  opacity: 0.26;
  border-radius: 1cqw;
}
.vs {
  font: italic bold 8cqw Georgia;
  color: white;
  text-shadow: 0 1cqw 2cqw #69293f66;
}
.phone {
  width: 29%;
  height: 86%;
  border: 1cqw solid white;
  background: #fafbff;
  border-radius: 4cqw;
  padding: 5cqw 2cqw 0;
  transform: rotate(-8deg);
  font-size: 3.4cqw;
}
.phone::before {
  content: '';
  position: absolute;
  top: 1.5cqw;
  left: 38%;
  width: 24%;
  height: 1cqw;
  background: #29344d;
  border-radius: 1cqw;
}
.phone i {
  margin: 2.2cqw 0;
  width: 87%;
}
.phone i:last-child {
  width: 50%;
}
.tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1cqw;
  margin: 2cqw 0 4cqw;
}
.tiles span {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  background: color-mix(in srgb, var(--ink) 13%, white);
  border-radius: 2cqw;
}
.window {
  width: 78%;
  height: 76%;
  border-radius: 2.5cqw;
  display: grid;
  grid-template-columns: 21% 1fr;
  grid-template-rows: 12% 1fr;
  overflow: hidden;
  transform: perspective(150cqw) rotateY(-9deg) rotateZ(2deg);
}
.bar {
  grid-column: span 2;
  display: flex;
  align-items: center;
  padding-left: 2cqw;
  gap: 1cqw;
}
.bar i {
  width: 1.3cqw;
  aspect-ratio: 1;
  background: var(--ink);
  opacity: 0.45;
  border-radius: 50%;
}
.sidebar {
  background: var(--ink);
  color: white;
  padding: 3cqw;
}
.sidebar i {
  width: 100%;
  margin-top: 4cqw;
  opacity: 0.5;
}
.workspace {
  padding: 3cqw 4cqw;
  display: grid;
  grid-template-rows: 20% 1fr;
  min-height: 0;
}
.chart {
  display: flex;
  align-items: end;
  justify-content: space-around;
  background: repeating-linear-gradient(0deg, #e4e8f2 0 1px, transparent 1px 6cqw);
}
.chart i {
  width: 7%;
  background: linear-gradient(var(--ink), #fff1);
  border-radius: 1cqw 1cqw 0 0;
}
.designer {
  position: relative;
  border: 1px dashed;
  padding: 3cqw;
  background: #fff;
}
.designer i {
  margin-bottom: 2cqw;
}
.designer span {
  display: grid;
  place-items: center;
  background: color-mix(in srgb, var(--ink) 12%, white);
  height: 60%;
  font-size: 5cqw;
}
.designer > svg {
  position: absolute;
  bottom: 0;
  right: 6%;
  font-size: 5cqw;
  fill: white;
}
.table span {
  margin: 0 0 1cqw;
  padding: 1cqw;
}
.table i:nth-child(2) {
  width: 28%;
}
figcaption {
  padding: 22px 2px 0;
}
figcaption > strong {
  font: 600 clamp(21px, 2vw, 28px) var(--pf-serif);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 13px;
}
.tags span {
  border: 1px solid var(--pf-line);
  padding: 4px 9px;
  border-radius: 16px;
  font-size: 12px;
  color: var(--pf-text-soft);
}
dl {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  border-top: 1px solid var(--pf-line);
  padding-top: 18px;
  margin: 20px 0 0;
}
dl div {
  display: flex;
  flex-direction: column-reverse;
  gap: 6px;
  justify-content: flex-end;
}
dt {
  color: var(--pf-text-soft);
  font-size: 12px;
}
dd {
  margin: 0;
  font: 600 clamp(19px, 2vw, 26px) var(--pf-serif);
  color: color-mix(in srgb, var(--ink) 60%, var(--pf-text));
}
@media (prefers-reduced-motion: no-preference) {
  .reveal-enter-active {
    transition: clip-path 0.52s cubic-bezier(0.22, 0.75, 0.24, 1);
    z-index: 1;
  }
  .reveal-leave-active {
    transition: opacity 0.52s;
  }
  .reveal-enter-from {
    clip-path: inset(0 100% 0 0);
  }
  .reveal-enter-to {
    clip-path: inset(0);
  }
  figcaption {
    animation: lift 0.4s ease-out;
  }
  @keyframes lift {
    from {
      opacity: 0;
      translate: 0 10px;
    }
  }
}
@media (min-width: 941px) {
  .tags {
    display: none;
  }
  figcaption {
    padding-top: 16px;
  }
  dl {
    margin-top: 12px;
    padding-top: 12px;
  }
}
@media (max-width: 940px) {
  figcaption > strong {
    display: none;
  }
  .tags {
    margin-top: 0;
  }
  figcaption {
    padding-top: 14px;
  }
  .frame {
    border-radius: 14px;
  }
}
</style>
