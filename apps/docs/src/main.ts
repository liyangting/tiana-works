import { createApp } from 'vue'
import { ElContainer, ElHeader, ElLink, ElMain } from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import App from './App.vue'
import router from './router'
import './styles/base.scss'
import './styles/page-motion.scss'

const app = createApp(App)
app.use(router)
;[ElContainer, ElHeader, ElMain, ElLink].forEach((component) => app.use(component))
app.mount('#app')
