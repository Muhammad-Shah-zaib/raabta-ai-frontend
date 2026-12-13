import { createPinia } from 'pinia'
import { createApp, watch } from 'vue'
import './assets/main.css'
import App from './App.vue'
import router from './core/router'
import { useSessionStore } from './core/stores/sessionStore'
import { usePoseModelStore } from './features/translate/stores/poseModelStore'
import { installRipple } from './core/utils/ripple'

const app = createApp(App).use(createPinia()).use(router)
const session = useSessionStore()
// Check the session cookies in the background; the page renders meanwhile.
void session.init()
// Load MediaPipe as soon as someone is logged in, on any page, so Start on /translate is instant.
const poseModel = usePoseModelStore()
watch(
  () => session.isAuthenticated,
  (loggedIn) => (loggedIn ? void poseModel.load() : poseModel.unload()),
)
installRipple()
app.mount('#app')
