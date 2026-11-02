import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// WORKED。對應 shop 的 vite.config.js：沒有 proxy，前端用 VITE_API_URL 直接打
// Django，不靠 Vite dev server 代理。
export default defineConfig({
  plugins: [react()],
})
