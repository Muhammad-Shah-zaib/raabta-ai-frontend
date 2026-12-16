import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE, APP_URL } from './src/core/constants/app.ts'

// Placeholders in index.html (%APP_NAME% and so on), filled from the app's constants.
// Only APP_ names: Vite fills its own %VITE_*% and %MODE% placeholders itself.
const HTML_VALUES: Record<string, string> = { APP_NAME, APP_TAGLINE, APP_DESCRIPTION, APP_URL }

function fillHtml(html: string): string {
  const filled = html.replace(/%(APP_[A-Z_]+)%/g, (match, key: string) => HTML_VALUES[key] ?? match)
  const missing = filled.match(/%APP_[A-Z_]+%/)
  // Fail the build rather than ship a link preview that says %SOMETHING%.
  if (missing) throw new Error(`index.html has an unknown placeholder: ${missing[0]}`)
  return filled
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' loads every variable from .env files, not only the VITE_ ones.
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.PORT) || 3000

  return {
    plugins: [
      vue(),
      tailwindcss(),
      // Fills index.html's tab title, description and link-preview tags from the same constants.
      { name: 'app-meta', transformIndexHtml: fillHtml },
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
