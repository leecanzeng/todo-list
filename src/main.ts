import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import './assets/tailwind.css'

const app = createApp(App)

// Vue3 迁移点：入口统一通过 app.use(...) 注册生态插件。
// Vue2 对比：Vue2 常见写法是 Vue.use(...) 全局挂载。
app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
