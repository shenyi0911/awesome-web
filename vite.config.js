import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 后端地址可通过环境变量覆盖，便于同一台机器同时运行中心版(8080)与离线版(8081)：
//   $env:VITE_BACKEND_TARGET='http://localhost:8081'; npm run dev -- --port 5174
const backendTarget = process.env.VITE_BACKEND_TARGET || 'http://localhost:8080'

// 开发服务器配置：把 /api 代理到 Go 后端（默认 8080）
// 若你的 Go 后端改了端口，只需改下面的 target
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true
      },
      // 页头健康状态指示需要访问后端探针
      '/ready': {
        target: backendTarget,
        changeOrigin: true
      },
      '/health': {
        target: backendTarget,
        changeOrigin: true
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vue: ['vue', 'vue-router'],
          'element-plus': ['element-plus', '@element-plus/icons-vue'],
          axios: ['axios']
        }
      }
    }
  }
})
