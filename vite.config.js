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
    // CSS 压缩走 esbuild 而非 Vite 8 默认的 lightningcss：
    // lightningcss 上游不发布 openharmony 构建，其二进制依赖 libgcc_s.so.1，
    // OpenHarmony（musl）系统没有该库，dlopen 直接失败。
    // esbuild 有官方 @esbuild/openharmony-arm64 绑定，两种平台都能跑。
    cssMinify: 'esbuild',
  },
})
