import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base 用相对路径：同一份构建产物既能放根路径，也能挂到学校已备案域名的子路径下。
// 需要绝对路径时用环境变量覆盖，例如 VITE_BASE=/site/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE || './',
  plugins: [vue()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 500,
  },
})
