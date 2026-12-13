import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { APP_NAME } from './src/core/constants/app.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' loads every variable from .env files, not only the VITE_ ones.
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.PORT) || 3000

  return {
    plugins: [
      vue(),
      tailwindcss(),
      // Fills %APP_NAME% in index.html, so the tab title comes from the same constant.
      { name: 'app-name', transformIndexHtml: (html: string) => html.replaceAll('%APP_NAME%', APP_NAME) },
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    // ES module workers in dev and build alike: the pose worker loads MediaPipe's module runtime.
    worker: { format: 'es' },
    server: { port, strictPort: true },
    preview: { port, strictPort: true },
  }
})
