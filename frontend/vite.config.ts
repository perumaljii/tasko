import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

/**
 * VITE_API_BASE_URL is inlined into the bundle at build time, so it is checked
 * here: a missing or malformed value fails `vite dev` / `vite build` instead of
 * shipping a broken app to users.
 */
function validateApiBaseUrl(value: string | undefined): void {
  if (!value?.trim()) {
    throw new Error('VITE_API_BASE_URL is not set. Add it to frontend/.env (see .env.example).')
  }
  let protocol: string
  try {
    protocol = new URL(value.trim()).protocol
  } catch {
    protocol = ''
  }
  if (protocol !== 'http:' && protocol !== 'https:') {
    throw new Error(`VITE_API_BASE_URL must be an absolute http(s) URL, got "${value}".`)
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Empty prefix also picks up variables set by CI or the shell.
  validateApiBaseUrl(loadEnv(mode, process.cwd(), '').VITE_API_BASE_URL)

  return {
    plugins: [react()],
  }
})
