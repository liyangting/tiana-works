<template>
  <DocLayout>
    <header class="pf-doc__hero">
      <RouterLink class="pf-backlink" to="/components">
        <span aria-hidden="true">←</span>
        全部组件
      </RouterLink>
      <h1 class="pf-doc__title">StreamText <span>流式输出</span></h1>
      <p class="pf-doc__lead">
        把 SSE 传输、打字机节奏与文本渲染拆成三层：useSSEStream 负责读取事件流，useTypewriter
        负责按帧揭示字符，StreamText 只负责光标与完成状态。网络突发不会把整段回答瞬间刷到屏幕上。
      </p>
      <p class="pf-doc__meta">@lyt/stream-text · 流程与状态 · 进阶</p>
    </header>

    <section class="pf-doc__section" aria-labelledby="doc-demo">
      <h2 id="doc-demo">在线演示</h2>
      <DemoStage><StreamTextDemo /></DemoStage>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-design">
      <h2 id="doc-design">设计与边界</h2>
      <p>
        组件不绑定任何模型接口，也不假设回答格式。传输层只把事件流转换成追加文本，渲染层只消费累计全文，
        因此换成普通轮询、WebSocket 或本地 Mock 时，打字机部分可以原样复用。
      </p>
      <ul>
        <li>
          <strong>增量解析</strong>：SSE 解析器按行缓冲，能处理跨 chunk 的半帧、CRLF / LF / CR 三种换行、多行
          <code>data:</code>、注释行与 <code>[DONE]</code> 结束标记。
        </li>
        <li>
          <strong>按帧消费</strong>：打字机不创建逐字符定时器，而是用一条
          <code>requestAnimationFrame</code> 链路累计时间预算，每帧最多揭示
          <code>maxCharsPerFrame</code> 个字符；网络再快也不会整段闪现。
        </li>
        <li>
          <strong>可中止</strong>：<code>stop()</code> 同时中止 <code>fetch</code> 与
          <code>reader.cancel()</code>；卸载时自动取消动画帧与请求，不会留下悬挂的读取链路。
        </li>
        <li>
          <strong>码点安全</strong>：解码使用 <code>TextDecoder({ stream: true })</code>，切分使用
          <code>Array.from</code>，避免中文或 emoji 被拆成半个字符。
        </li>
        <li>
          <strong>边界</strong>：不解析 Markdown、不维护对话列表、不自动重连。使用 fetch
          方案时，断线重连与重试策略需要业务层补充。
        </li>
      </ul>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-usage">
      <h2 id="doc-usage">基础用法</h2>
      <p>
        用 <code>useSSEStream</code> 读取事件流，再用 <code>selectText</code> 把业务协议转换成纯文本；<code
          >StreamText</code
        >
        只接收累计文本与 <code>streaming</code> 状态。
      </p>
      <CodeBlock :code="basicUsage" />
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-custom">
      <h2 id="doc-custom">自定义逐字渲染</h2>
      <p>
        默认插槽会拿到当前已展示文本与打字状态。需要接入富文本或高亮时，可以保留
        <code>useTypewriter</code> 的节奏，自行决定如何渲染。
      </p>
      <CodeBlock :code="customUsage" />
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-composables">
      <h2 id="doc-composables">组合式 API</h2>
      <p><code>useSSEStream</code> 的参数与返回值：</p>
      <div class="pf-table-wrap">
        <table>
          <thead>
            <tr>
              <th>参数 / 返回值</th>
              <th>类型</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>url</code></td>
              <td><code>string | (() =&gt; string)</code></td>
              <td>请求地址，可传 getter 随外部状态切换</td>
            </tr>
            <tr>
              <td><code>method / headers / body</code></td>
              <td><code>string</code> / <code>Record</code> / <code>BodyInit</code></td>
              <td>原生 fetch 参数，均可传 getter；默认有 body 时用 POST</td>
            </tr>
            <tr>
              <td><code>fetch</code></td>
              <td><code>typeof fetch</code></td>
              <td>替换请求实现，用于测试或复用业务请求层</td>
            </tr>
            <tr>
              <td><code>selectText</code></td>
              <td><code>(event: SSEEvent) =&gt; string | null</code></td>
              <td>把事件转换成追加文本，返回空值表示忽略</td>
            </tr>
            <tr>
              <td><code>status</code></td>
              <td><code>Ref&lt;SSEStreamStatus&gt;</code></td>
              <td>idle / connecting / streaming / done / aborted / error</td>
            </tr>
            <tr>
              <td><code>text</code></td>
              <td><code>Ref&lt;string&gt;</code></td>
              <td>累计文本，每次 start 会清空</td>
            </tr>
            <tr>
              <td><code>start / stop / reset</code></td>
              <td><code>() =&gt; void</code></td>
              <td>启动、中止、回到 idle 并清空文本</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p><code>useTypewriter</code> 的参数与返回值：</p>
      <div class="pf-table-wrap">
        <table>
          <thead>
            <tr>
              <th>参数 / 返回值</th>
              <th>类型</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>speed</code></td>
              <td><code>number</code></td>
              <td>每秒展示字符数，默认 60</td>
            </tr>
            <tr>
              <td><code>maxCharsPerFrame</code></td>
              <td><code>number</code></td>
              <td>单帧揭示上限，默认 8</td>
            </tr>
            <tr>
              <td><code>pauseAfterPunctuation</code></td>
              <td><code>number</code></td>
              <td>标点后的额外停顿毫秒数，默认 90</td>
            </tr>
            <tr>
              <td><code>enabled / respectReducedMotion</code></td>
              <td><code>boolean</code></td>
              <td>关闭打字机或跟随系统降动效时直接全文展示</td>
            </tr>
            <tr>
              <td><code>displayed / typing / pendingCount</code></td>
              <td><code>Ref / ComputedRef</code></td>
              <td>已展示文本、是否仍在打字、待展示字符数</td>
            </tr>
            <tr>
              <td><code>push / flush / reset</code></td>
              <td><code>() =&gt; void</code></td>
              <td>追加目标文本、立即展示全部、清空缓冲</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-props">
      <h2 id="doc-props">Props</h2>
      <div class="pf-table-wrap">
        <table>
          <thead>
            <tr>
              <th>参数</th>
              <th>类型</th>
              <th>默认值</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>text</code></td>
              <td><code>string</code></td>
              <td>-</td>
              <td>累计全文，必传；只追加时不会重置已展示内容</td>
            </tr>
            <tr>
              <td><code>streaming</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>上游是否仍在写入，决定光标与完成事件</td>
            </tr>
            <tr>
              <td><code>speed</code></td>
              <td><code>number</code></td>
              <td><code>60</code></td>
              <td>每秒展示的字符数</td>
            </tr>
            <tr>
              <td><code>maxCharsPerFrame</code></td>
              <td><code>number</code></td>
              <td><code>8</code></td>
              <td>单帧最多展示的字符数</td>
            </tr>
            <tr>
              <td><code>showCursor</code></td>
              <td><code>boolean</code></td>
              <td><code>true</code></td>
              <td>是否展示打字光标</td>
            </tr>
            <tr>
              <td><code>cursorText</code></td>
              <td><code>string</code></td>
              <td><code>▍</code></td>
              <td>光标字符</td>
            </tr>
            <tr>
              <td><code>respectReducedMotion</code></td>
              <td><code>boolean</code></td>
              <td><code>true</code></td>
              <td>系统开启降动效时直接全文展示</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-emits">
      <h2 id="doc-emits">Emits</h2>
      <div class="pf-table-wrap">
        <table>
          <thead>
            <tr>
              <th>事件</th>
              <th>参数</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>progress</code></td>
              <td><code>&#123; displayed: number; total: number &#125;</code></td>
              <td>已展示字符数变化时触发，用于进度条或待播放计数</td>
            </tr>
            <tr>
              <td><code>complete</code></td>
              <td>-</td>
              <td>上游结束且展示追平时触发</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-slots">
      <h2 id="doc-slots">Slots</h2>
      <div class="pf-table-wrap">
        <table>
          <thead>
            <tr>
              <th>插槽</th>
              <th>参数</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>default</code></td>
              <td><code>&#123; displayed, typing, done, flush &#125;</code></td>
              <td>自定义渲染内容；提供后默认光标不再渲染</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-methods">
      <h2 id="doc-methods">暴露的方法</h2>
      <div class="pf-table-wrap">
        <table>
          <thead>
            <tr>
              <th>方法</th>
              <th>类型</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>flush</code></td>
              <td><code>() =&gt; void</code></td>
              <td>立即展示全部已接收文本，用于“跳过动画”</td>
            </tr>
            <tr>
              <td><code>reset</code></td>
              <td><code>() =&gt; void</code></td>
              <td>清空展示与缓冲，等待下一条消息</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-quality">
      <h2 id="doc-quality">性能、资源与可访问性</h2>
      <ul>
        <li>整条打字链路只有一条 rAF 循环，不创建逐字符定时器；卸载或中止时统一取消。</li>
        <li>时间预算按帧累积并有单帧上限，页面切到后台再回来不会补发积压字符。</li>
        <li>每次只追加新增片段，不重建整段文本；文本很长时也不会每帧重新拼接全文。</li>
        <li>
          root 元素带 <code>aria-busy</code>；逐字变化的文本不放进 live
          region，避免屏幕阅读器反复播报，建议在业务侧用独立状态区提示“正在生成”。
        </li>
        <li>
          没有额外图片或字体资源；组件默认在
          <code>prefers-reduced-motion: reduce</code> 下直接展示全文。在线演示为了看清逐字节奏会覆盖该设置，
          真实接入时可按产品要求决定是否保留。
        </li>
      </ul>
    </section>

    <section class="pf-doc__section" aria-labelledby="doc-source">
      <h2 id="doc-source">源码与独立调试</h2>
      <div class="pf-doc__links">
        <a
          class="pf-textlink"
          href="https://github.com/liyangting/tiana-works/tree/main/packages/stream-text"
          target="_blank"
          rel="noreferrer"
        >
          独立组件项目 @lyt/stream-text →
        </a>
        <code>pnpm --filter @lyt/stream-text dev</code>
      </div>
    </section>
  </DocLayout>
</template>

<script setup lang="ts">
import DocLayout from '../components/DocLayout.vue'
import CodeBlock from '../components/CodeBlock.vue'
import DemoStage from '../components/DemoStage.vue'

import StreamTextDemo from '../demos/StreamTextDemo.vue'

const scriptClose = '<' + '/script>'

const basicUsage = `<script setup lang="ts">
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
${scriptClose}

<template>
  <StreamText :text="text" :streaming="streaming" :speed="60" />
  <button :disabled="streaming" @click="start">开始</button>
  <button :disabled="!streaming" @click="stop">中止</button>
</template>`

const customUsage = `<script setup lang="ts">
import { computed } from 'vue'
import { StreamText, useSSEStream } from '@lyt/stream-text'

const { text, status } = useSSEStream({ url: '/api/chat' })
const streaming = computed(() => status.value === 'streaming')
${scriptClose}

<template>
  <StreamText v-slot="{ displayed, typing }" :text="text" :streaming="streaming">
    <span class="answer">{{ displayed }}</span>
    <span v-if="typing" class="caret" aria-hidden="true">▍</span>
  </StreamText>
</template>`
</script>

<style scoped lang="scss">
@use '../components/doc-content';
</style>
