<template>
  <div>
    <!-- 欢迎横幅 -->
    <div class="hero-card">
      <div>
        <div class="hero-greeting">{{ greeting }}，欢迎回到算法平台</div>
        <div class="hero-sub">
          当前共有 <b>{{ stats.totalAlgorithms }}</b> 个算法 · <b>{{ stats.totalVersions }}</b> 个版本 · <b>{{ models.length }}</b> 个模型
        </div>
      </div>
      <div class="hero-art">
        <el-icon><Box /></el-icon>
        <el-icon><Files /></el-icon>
        <el-icon><Cpu /></el-icon>
      </div>
    </div>

    <!-- 算法资产 -->
    <div class="page-header" style="margin-top: 26px">
      <div>
        <div class="page-title">算法资产</div>
        <div class="page-subtitle">已注册算法及其版本发布状态</div>
      </div>
    </div>
    <el-row :gutter="18" class="stat-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="card in cards" :key="card.label">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-inner">
            <span class="stat-icon" :class="card.tone">
              <el-icon><component :is="card.icon" /></el-icon>
            </span>
            <div class="stat-meta">
              <div class="stat-label">{{ card.label }}</div>
              <div class="stat-value">{{ card.value }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- AI 模型资产 -->
    <div class="page-header" style="margin-top: 8px">
      <div>
        <div class="page-title">AI 模型资产</div>
        <div class="page-subtitle">离线训练模型的注册与运行概况</div>
      </div>
    </div>
    <el-row :gutter="18" class="stat-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="card in modelCards" :key="card.label">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-inner">
            <span class="stat-icon" :class="card.tone">
              <el-icon><component :is="card.icon" /></el-icon>
            </span>
            <div class="stat-meta">
              <div class="stat-label">{{ card.label }}</div>
              <div class="stat-value">{{ card.value }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 分类分布 -->
    <el-card shadow="never" class="cat-card" v-if="categoryCounts.length">
      <template #header>
        <div class="cat-header">
          <span>算法分类分布</span>
          <span class="cat-header-note">按已注册算法数量统计</span>
        </div>
      </template>
      <div class="cat-row" v-for="(row, idx) in categoryCounts" :key="row.category">
        <span class="cat-name">{{ row.category }}</span>
        <div class="cat-track">
          <div class="cat-fill" :class="`tone-${idx % 3}`" :style="{ width: percent(row.count) + '%' }"></div>
        </div>
        <span class="cat-count">{{ row.count }} 个 · {{ percent(row.count) }}%</span>
      </div>
    </el-card>

    <el-card shadow="never" class="cat-card" v-else>
      <el-empty description="暂无数据，请先启动 Go 后端并注册算法">
        <el-button type="primary" plain @click="reload">刷新数据</el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getDashboard } from '../api/info'
import { listModels } from '../api/model'

const stats = ref({ totalAlgorithms: 0, totalVersions: 0, draftVersions: 0, releasedVersions: 0, categoryCounts: {} })
const models = ref([])

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '早上好'
  if (h < 18) return '下午好'
  return '晚上好'
})

const cards = computed(() => [
  { label: '算法总数', value: stats.value.totalAlgorithms, icon: 'Box', tone: 'tone-blue' },
  { label: '版本总数', value: stats.value.totalVersions, icon: 'Files', tone: 'tone-cyan' },
  { label: '草稿版本', value: stats.value.draftVersions, icon: 'EditPen', tone: 'tone-orange' },
  { label: '已发布版本', value: stats.value.releasedVersions, icon: 'CircleCheck', tone: 'tone-green' }
])

const latestOf = (m) => (m.versions && m.versions.length ? m.versions[0] : null)

const modelCards = computed(() => [
  { label: '模型总数', value: models.value.length, icon: 'Cpu', tone: 'tone-blue' },
  {
    label: '已发布模型',
    value: models.value.filter((m) => latestOf(m)?.status === 'released').length,
    icon: 'CircleCheck',
    tone: 'tone-green'
  },
  {
    label: '草稿待发布',
    value: models.value.filter((m) => latestOf(m)?.status === 'draft').length,
    icon: 'EditPen',
    tone: 'tone-orange'
  },
  {
    label: '运行中实例',
    value: models.value.reduce((sum, m) => sum + (m.instances || []).filter((i) => i.status === 'running').length, 0),
    icon: 'VideoPlay',
    tone: 'tone-purple'
  }
])

const categoryCounts = computed(() =>
  Object.entries(stats.value.categoryCounts || {}).map(([category, count]) => ({ category, count }))
)

const percent = (count) => {
  const total = stats.value.totalAlgorithms || 1
  return Math.round((count / total) * 100)
}

const fetchData = async () => {
  try {
    stats.value = await getDashboard()
  } catch {
    // 后端不可用时保留默认值，模型资产板块仍可正常展示
  }
}

const fetchModels = async () => {
  models.value = await listModels({})
}

const reload = () => {
  fetchData()
  fetchModels()
}

onMounted(reload)
</script>

<style scoped>
.stat-row { margin-bottom: 6px; }
.stat-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  overflow: hidden;
}
.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 36px rgba(23, 35, 59, 0.12);
}
.stat-card :deep(.el-card__body) { padding: 18px 20px; }
.stat-inner { display: flex; align-items: center; gap: 14px; }
.stat-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  flex-shrink: 0;
}
.stat-label { color: #6b7789; font-size: 13px; white-space: nowrap; }
.stat-value { color: #17233b; font-size: 27px; font-weight: 700; margin-top: 3px; line-height: 1.2; }
.tone-blue { background: linear-gradient(135deg, #eef2ff, #e3eaff); color: #4c6fff; }
.tone-cyan { background: linear-gradient(135deg, #e5f8fb, #dcf4f8); color: #12a3bf; }
.tone-green { background: linear-gradient(135deg, #e7f9f1, #dff6ec); color: #1fa97b; }
.tone-orange { background: linear-gradient(135deg, #fff4e4, #ffeed6); color: #e69a2e; }
.tone-purple { background: linear-gradient(135deg, #f2eefe, #ebe5ff); color: #7b5cff; }
.cat-card { margin-top: 20px; }
.cat-header { display: flex; align-items: baseline; justify-content: space-between; }
.cat-header-note { font-size: 12px; font-weight: 400; color: #8a95aa; }
.cat-fill.tone-0 { background: linear-gradient(90deg, #4c6fff, #7b5cff); }
.cat-fill.tone-1 { background: linear-gradient(90deg, #12a3bf, #22c08a); }
.cat-fill.tone-2 { background: linear-gradient(90deg, #f5a623, #ff7a59); }
</style>
