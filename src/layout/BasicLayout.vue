<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <div class="brand">
        <div class="brand-mark">
          <el-icon><Aim /></el-icon>
        </div>
        <div class="brand-text">
          <div class="brand-title">算法库管理平台</div>
          <div class="brand-sub">ALGORITHM HUB</div>
        </div>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        class="menu"
        background-color="transparent"
        text-color="#9db0c8"
        active-text-color="#ffffff"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataLine /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        <el-menu-item index="/algorithms">
          <el-icon><Box /></el-icon>
          <span>算法管理</span>
        </el-menu-item>
        <el-menu-item index="/models">
          <el-icon><MagicStick /></el-icon>
          <span>AI模型管理</span>
        </el-menu-item>
      </el-menu>
      <!-- Grafana 独立监控大屏：保留在外部窗口，避免登录态/iframe 限制 -->
      <div class="external-menu-item" @click="openMonitoring">
        <el-icon><TrendCharts /></el-icon>
        <span>监控</span>
      </div>
      <div class="aside-footer">
        <span class="dot"></span>
        <span>Algorithm Platform · v1.0</span>
      </div>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <span class="header-accent"></span>
          <span class="title">{{ currentTitle }}</span>
        </div>
        <div class="header-right">
          <button class="theme-toggle" title="切换明暗主题" @click="toggleTheme">
            <el-icon><Moon v-if="!isDark" /><Sunny v-else /></el-icon>
          </button>
          <div class="status-pill" :class="healthState">
            <span class="status-dot"></span>
            <span>{{ healthText }}</span>
          </div>
          <span class="header-date">{{ todayText }}</span>
        </div>
      </el-header>
      <el-main class="main">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const health = ref('unknown')

// 明暗主题：跟随本地偏好/上次选择，写入 html.dark 并持久化
const isDark = ref(false)
const applyTheme = (dark) => {
  isDark.value = dark
  document.documentElement.classList.toggle('dark', dark)
  localStorage.setItem('theme', dark ? 'dark' : 'light')
}
const toggleTheme = () => applyTheme(!isDark.value)
const stored = localStorage.getItem('theme')
applyTheme(stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches)

const healthText = computed(() => ({ up: '服务正常', down: '服务离线', unknown: '检测中…' }[health.value]))
const healthState = computed(() => ({ up: 'is-up', down: 'is-down', unknown: 'is-unknown' }[health.value]))

const checkHealth = async () => {
  try {
    const res = await fetch('/ready', { signal: AbortSignal.timeout(4000) })
    health.value = res.ok ? 'up' : 'down'
  } catch {
    health.value = 'down'
  }
}

let healthTimer = null
onMounted(() => {
  checkHealth()
  healthTimer = setInterval(checkHealth, 30000)
  window.addEventListener('focus', checkHealth)
})
onBeforeUnmount(() => {
  if (healthTimer) clearInterval(healthTimer)
  window.removeEventListener('focus', checkHealth)
})

const todayText = ref('')
const refreshDate = () => {
  const d = new Date()
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  todayText.value = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${week}`
}
let dateTimer = null
onMounted(() => {
  refreshDate()
  dateTimer = setInterval(refreshDate, 60000)
})
onBeforeUnmount(() => {
  if (dateTimer) clearInterval(dateTimer)
})

const activeMenu = computed(() => {
  if (route.path.startsWith('/algorithms/')) return '/algorithms'
  if (route.path.startsWith('/models/')) return '/models'
  return route.path
})
const currentTitle = computed(() => route.meta.title || '算法库管理平台')

// Grafana 地址可通过 VITE_GRAFANA_URL 覆盖，默认本地 Prometheus + Grafana 环境
const grafanaURL = import.meta.env.VITE_GRAFANA_URL || 'http://localhost:3000'

const openMonitoring = () => {
  window.open(grafanaURL, '_blank', 'noopener')
}
</script>

<style scoped>
.layout { height: 100vh; }
.aside {
  display: flex;
  flex-direction: column;
  position: relative;
  background:
    radial-gradient(360px 220px at 20% -6%, rgba(76, 111, 255, 0.22), transparent 62%),
    linear-gradient(180deg, #0b1526 0%, #0e1d33 58%, #10233c 100%);
}
.aside::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 18px 18px;
}
.brand { display: flex; align-items: center; gap: 11px; padding: 20px 18px 22px; position: relative; z-index: 1; }
.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #fff;
  background: linear-gradient(135deg, #4c6fff, #8d6dff);
  box-shadow: 0 8px 22px rgba(76, 111, 255, 0.45);
  flex-shrink: 0;
}
.brand-title { color: #fff; font-size: 16px; font-weight: 700; letter-spacing: 0.5px; }
.brand-sub { color: #7e91ad; font-size: 10px; letter-spacing: 2.5px; margin-top: 3px; }
.menu {
  border-right: none;
  padding: 0 12px;
  position: relative;
  z-index: 1;
  --el-menu-bg-color: transparent;
  --el-menu-hover-bg-color: transparent;
}
.menu :deep(.el-menu-item) {
  height: 46px;
  line-height: 46px;
  margin-bottom: 6px;
  border-radius: 12px;
  font-size: 14px;
  position: relative;
}
.menu :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}
.menu :deep(.el-menu-item.is-active) {
  color: #fff;
  background: linear-gradient(90deg, rgba(76, 111, 255, 0.92), rgba(125, 92, 255, 0.55));
  box-shadow: 0 8px 20px rgba(76, 111, 255, 0.32);
}
.menu :deep(.el-menu-item.is-active .el-icon) {
  color: #fff;
  filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.45));
}
.external-menu-item {
  display: flex;
  align-items: center;
  height: 46px;
  margin: 0 12px 6px;
  padding: 0 20px;
  border-radius: 12px;
  color: #9db0c8;
  font-size: 14px;
  cursor: pointer;
  position: relative;
  z-index: 1;
  transition: background-color 0.2s, color 0.2s;
}
.external-menu-item .el-icon {
  width: 24px;
  margin-right: 5px;
  font-size: 18px;
  justify-content: center;
  flex-shrink: 0;
}
.external-menu-item:hover { background: rgba(255, 255, 255, 0.06); color: #fff; }
.aside-footer {
  margin-top: auto;
  padding: 14px 18px 18px;
  color: #546882;
  font-size: 11px;
  letter-spacing: 0.4px;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}
.aside-footer .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c08a;
  box-shadow: 0 0 0 3px rgba(34, 192, 138, 0.18);
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(230, 235, 245, 0.9);
}
.header-left { display: flex; align-items: center; gap: 10px; }
.header-right { display: flex; align-items: center; gap: 18px; }
.theme-toggle {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f4f9;
  color: #5a6678;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.2s, color 0.2s;
}
.theme-toggle:hover {
  background: #e6ecfa;
  color: #4c6fff;
}
html.dark .theme-toggle {
  background: #1b2438;
  color: #9fb1d8;
}
html.dark .theme-toggle:hover {
  background: #242f48;
  color: #fff;
}
.header-accent {
  width: 4px;
  height: 18px;
  border-radius: 4px;
  background: linear-gradient(180deg, #4c6fff, #8d6dff);
}
.title { font-size: 17px; font-weight: 600; color: #1e2a3b; }
.header-date { color: #8a95a6; font-size: 13px; letter-spacing: 0.3px; }
.status-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  background: #f1f4f9;
  color: #6b7789;
}
.status-dot { width: 7px; height: 7px; border-radius: 50%; background: #a0a8b6; }
.status-pill.is-up { background: #eaf8f1; color: #23905c; }
.status-pill.is-up .status-dot { background: #2fa96b; box-shadow: 0 0 0 3px rgba(47, 169, 107, 0.15); }
.status-pill.is-down { background: #fff1f0; color: #d84a3a; }
.status-pill.is-down .status-dot { background: #e5533d; box-shadow: 0 0 0 3px rgba(229, 83, 61, 0.15); }
.main {
  padding: 24px;
  background: radial-gradient(1000px 500px at 100% -10%, rgba(59, 108, 255, 0.07), transparent 60%), #f5f7fb;
}

/* 页面切换过渡 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
