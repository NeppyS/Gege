import { createApp } from 'vue'
import App from './App.vue'
import motionDirectives from './directives'
import { startMotion } from './composables/motion'
import './assets/main.css'
import 'uno.css'

startMotion()

createApp(App).use(motionDirectives).mount('#app')
