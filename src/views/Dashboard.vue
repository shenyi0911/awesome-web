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
      <div class="hero-actions">
        <el-button class="hero-btn" @click="$router.push('/algorithms')">进入算法库</el-button>
        <el-button class="hero-btn" @click="$router.push('/models')">管理模型</el-button>
      </div>
    </div>

    <!-- 关键指标 -->
    <div class="page-header" style="margin-top: 24px">
      <div>
        <div class="page-title">关键指标</div>
        <div class="page-subtitle">算法与模型资产的实时概况</div>
      </div>
    </div>
    <el-row :gutter="18" class="stat-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="card in keyCards" :key="card.label">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-inner">
            <span class="stat-icon" :class="card.tone">
              <el-icon><component :is="card.icon" /></el-icon>
            </span>
            <div class="stat-meta">
              <div class="stat-label">{{ card.label }}</div>
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-sub">{{ card.sub }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 分布概览 -->
    <el-row :gutter="18" class="panel-row">
      <el-col :xs="24" :lg="14">
        <el-card shadow="never" class="panel-card" v-if="categoryCounts.length">
          <template #header>
            <div class="panel-head">
              <span>算法分类分布</span>
              <span class="panel-note">共 {{ stats.totalAlgorithms }} 个算法</span>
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
        <el-card shadow="never" class="panel-card" v-else>
          <el-empty description="暂无算法数据，请先启动后端并注册算法">
            <el-button type="primary" plain @click="reload">刷新数据</el-button>
          </el-empty>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="10">
        <el-card shadow="never" class="panel-card">
          <template #header>
            <div class="panel-head">
              <span>模型状态分布</span>
              <span class="panel-note">{{ models.length }} 个模型 · {{ runningInstances }} 个运行实例</span>
            </div>
          </template>
          <div class="donut-wrap">
            <div class="donut" :style="{ background: donutGradient }">
              <div class="donut-hole">
                <div class="donut-num">{{ models.length }}</div>
                <div class="donut-label">模型总数</div>
              </div>
            </div>
            <ul class="legend">
              <li v-for="item in statusBreakdown" :key="item.key">
                <span class="legend-dot" :style="{ background: item.color }"></span>
                <span class="legend-name">{{ item.label }}</span>
                <span class="legend-value">{{ item.count }}</span>
              </li>
            </ul>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势与热门 -->
    <el-row :gutter="18" class="panel-row">
      <el-col :xs="24" :lg="14">
        <el-card shadow="never" class="panel-card">
          <template #header>
            <div class="panel-head">
              <span>算法库数量趋势</span>
              <span class="panel-note">近 6 个月 · 本月新增 {{ currentMonthAdded }} 个</span>
            </div>
          </template>
          <div class="trend-chart">
            <div
              class="trend-col"
              v-for="item in trend"
              :key="item.key"
              :title="`${item.label}：新增 ${item.added} 个，累计 ${item.total} 个`"
            >
              <span class="trend-total">{{ item.total }}</span>
              <div class="trend-bar">
                <div class="trend-fill" :style="{ height: barHeight(item.total) }"></div>
              </div>
              <span class="trend-label">{{ item.label }}</span>
            </div>
          </div>
          <div class="trend-summary">
            <span>当前算法总数 <b>{{ stats.totalAlgorithms }}</b></span>
            <span>近 6 个月新增 <b>{{ trendAdded }}</b></span>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="10">
        <el-card shadow="never" class="panel-card">
          <template #header>
            <div class="panel-head">
              <span>热门算法</span>
              <span class="panel-note">按版本迭代排序</span>
            </div>
          </template>
          <div
            class="rank-row"
            v-for="(a, idx) in hotAlgorithms"
            :key="a.id"
            @click="$router.push(`/algorithms/${a.id}`)"
          >
            <span class="rank-no" :class="`rank-${idx + 1}`">{{ idx + 1 }}</span>
            <div class="rank-info">
              <div class="rank-name">{{ a.name }}</div>
              <div class="rank-meta">{{ a.category || '未分类' }} · {{ a.language || '-' }}</div>
            </div>
            <div class="rank-right">
              <el-tag size="small" type="primary" effect="plain">{{ a.latestVersion || '无版本' }}</el-tag>
              <span class="rank-sub">迭代 {{ versionCount(a) }} 次</span>
            </div>
          </div>
          <el-empty v-if="!hotAlgorithms.length" description="暂无算法数据" :image-size="70" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近更新 -->
    <el-row :gutter="18" class="panel-row">
      <el-col :xs="24" :lg="12">
        <el-card shadow="never" class="panel-card">
          <template #header>
            <div class="panel-head">
              <span>最近更新的算法</span>
              <el-button link type="primary" @click="$router.push('/algorithms')">查看全部</el-button>
            </div>
          </template>
          <div
            class="recent-row"
            v-for="a in recentAlgorithms"
            :key="a.id"
            @click="$router.push(`/algorithms/${a.id}`)"
          >
            <div class="recent-name">
              <span class="recent-avatar">{{ (a.name || 'A').slice(0, 1).toUpperCase() }}</span>
              <div class="recent-info">
                <div class="recent-title">{{ a.name }}</div>
                <div class="recent-code">{{ a.code || '-' }}</div>
              </div>
            </div>
            <el-tag size="small" :type="statusType(a.latestVersionStatus)" effect="light">
              {{ statusLabel(a.latestVersionStatus) }}
            </el-tag>
            <span class="recent-time">{{ formatDateTime(a.updatedAt) }}</span>
          </div>
          <el-empty v-if="!recentAlgorithms.length" description="暂无算法数据" :image-size="70" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="never" class="panel-card">
          <template #header>
            <div class="panel-head">
              <span>最近更新的模型</span>
              <el-button link type="primary" @click="$router.push('/models')">查看全部</el-button>
            </div>
          </template>
          <div class="recent-row" v-for="m in recentModels" :key="m.id" @click="$router.push(`/models/${m.id}`)">
            <div class="recent-name">
              <span class="recent-avatar">{{ (m.name || 'M').slice(0, 1).toUpperCase() }}</span>
              <div class="recent-info">
                <div class="recent-title">{{ m.name }}</div>
                <div class="recent-code">{{ m.code || '-' }}</div>
              </div>
            </div>
            <el-tag size="small" :type="statusType(latestOf(m)?.status)" effect="light">
              {{ statusLabel(latestOf(m)?.status) }}
            </el-tag>
            <span class="recent-time">{{ formatDateTime(m.updatedAt) }}</span>
          </div>
          <el-empty v-if="!recentModels.length" description="暂无模型数据" :image-size="70" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getDashboard } from '../api/info'
import { listModels } from '../api/model'
import { listAlgorithms } from '../api/algorithm'

const stats = ref({ totalAlgorithms: 0, totalVersions: 0, draftVersions: 0, releasedVersions: 0, categoryCounts: {} })
const models = ref([])
const algorithms = ref([])

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '早上好'
  if (h < 18) return '下午好'
  return '晚上好'
})

const latestOf = (m) => (m.versions && m.versions.length ? m.versions[0] : null)
const runningInstances = computed(() =>
  models.value.reduce((sum, m) => sum + (m.instances || []).filter((i) => i.status === 'running').length, 0)
)

const keyCards = computed(() => {
  const releasedModels = models.value.filter((m) => latestOf(m)?.status === 'released').length
  const runningModels = models.value.filter((m) => (m.instances || []).some((i) => i.status === 'running')).length
  return [
    { label: '算法资产', value: stats.value.totalAlgorithms, sub: `共 ${stats.value.totalVersions} 个版本`, icon: 'Box', tone: 'tone-blue' },
    {
      label: '已发布版本',
      value: stats.value.releasedVersions,
      sub: `草稿 ${stats.value.draftVersions} 个`,
      icon: 'CircleCheck',
      tone: 'tone-green'
    },
    { label: '模型资产', value: models.value.length, sub: `已发布 ${releasedModels} 个`, icon: 'MagicStick', tone: 'tone-purple' },
    {
      label: '运行实例',
      value: runningInstances.value,
      sub: `${runningModels} 个模型已加载`,
      icon: 'VideoPlay',
      tone: 'tone-cyan'
    }
  ]
})

const categoryCounts = computed(() =>
  Object.entries(stats.value.categoryCounts || {}).map(([category, count]) => ({ category, count }))
)

const statusBreakdown = computed(() => {
  const counts = { released: 0, draft: 0, archived: 0, none: 0 }
  models.value.forEach((m) => {
    const status = latestOf(m)?.status
    if (status === 'released' || status === 'draft' || status === 'archived') counts[status] += 1
    else counts.none += 1
  })
  const list = [
    { key: 'released', label: '已发布', count: counts.released, color: '#22c08a' },
    { key: 'draft', label: '草稿', count: counts.draft, color: '#f5a623' },
    { key: 'archived', label: '已归档', count: counts.archived, color: '#8a95aa' }
  ]
  if (counts.none) list.push({ key: 'none', label: '未发布', count: counts.none, color: '#c7d0e0' })
  return list
})

const donutGradient = computed(() => {
  const total = models.value.length
  if (!total) return 'conic-gradient(#e6ebf5 0% 100%)'
  let acc = 0
  const stops = []
  statusBreakdown.value.forEach((item) => {
    if (!item.count) return
    const start = (acc / total) * 100
    acc += item.count
    stops.push(`${item.color} ${start}% ${(acc / total) * 100}%`)
  })
  return `conic-gradient(${stops.join(', ')})`
})

const recentModels = computed(() =>
  models.value
    .slice()
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    .slice(0, 5)
)

const versionCount = (a) => {
  const match = /(\d+)/.exec(a.latestVersion || '')
  return match ? Number(match[1]) : 0
}

const recentAlgorithms = computed(() =>
  algorithms.value
    .slice()
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    .slice(0, 5)
)

const hotAlgorithms = computed(() =>
  algorithms.value
    .slice()
    .sort(
      (a, b) =>
        versionCount(b) - versionCount(a) ||
        new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
    )
    .slice(0, 5)
)

// 近 6 个月按创建时间统计：每月新增 + 月末累计
const trend = computed(() => {
  const now = new Date()
  const buckets = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: `${d.getMonth() + 1}月`, added: 0, total: 0 })
  }
  const bucketMap = new Map(buckets.map((b) => [b.key, b]))
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
  let baseline = 0
  algorithms.value.forEach((a) => {
    const d = new Date(a.createdAt)
    if (Number.isNaN(d.getTime())) return
    const bucket = bucketMap.get(`${d.getFullYear()}-${d.getMonth()}`)
    if (bucket) bucket.added += 1
    else if (d < sixMonthsAgo) baseline += 1
  })
  let running = baseline
  buckets.forEach((b) => {
    running += b.added
    b.total = running
  })
  return buckets
})

const trendAdded = computed(() => trend.value.reduce((sum, item) => sum + item.added, 0))
const currentMonthAdded = computed(() => trend.value[trend.value.length - 1]?.added || 0)
const trendMax = computed(() => Math.max(...trend.value.map((item) => item.total), 1))
const barHeight = (value) => (value ? `${Math.max((value / trendMax.value) * 100, 8)}%` : '0%')

const percent = (count) => {
  const total = stats.value.totalAlgorithms || 1
  return Math.round((count / total) * 100)
}

const statusLabel = (s) => ({ draft: '草稿', released: '已发布', archived: '已归档' }[s] || '未发布')
const statusType = (s) => ({ draft: 'warning', released: 'success', archived: 'info' }[s] || 'info')

const formatDateTime = (value) => {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '-'
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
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

const fetchAlgorithms = async () => {
  try {
    const res = await listAlgorithms({ limit: 100, offset: 0 })
    algorithms.value = res.list || []
  } catch {
    algorithms.value = []
  }
}

const reload = () => {
  fetchData()
  fetchModels()
  fetchAlgorithms()
}

onMounted(reload)
</script>

<style scoped>
.hero-actions {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}
.hero-actions .hero-btn {
  border: 1px solid rgba(255, 255, 255, 0.32);
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.hero-actions .hero-btn:hover {
  border-color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.24);
  color: #fff;
}
.stat-row { margin-bottom: 4px; }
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
.stat-label { color: var(--ink-3); font-size: 13px; white-space: nowrap; }
.stat-value { color: var(--ink); font-size: 27px; font-weight: 700; margin-top: 3px; line-height: 1.2; }
.stat-sub { margin-top: 3px; font-size: 12px; color: var(--ink-3); white-space: nowrap; }
.tone-blue { background: linear-gradient(135deg, #eef2ff, #e3eaff); color: #4c6fff; }
.tone-cyan { background: linear-gradient(135deg, #e5f8fb, #dcf4f8); color: #12a3bf; }
.tone-green { background: linear-gradient(135deg, #e7f9f1, #dff6ec); color: #1fa97b; }
.tone-orange { background: linear-gradient(135deg, #fff4e4, #ffeed6); color: #e69a2e; }
.tone-purple { background: linear-gradient(135deg, #f2eefe, #ebe5ff); color: #7b5cff; }

.panel-row { margin-top: 20px; }
.panel-card { height: 100%; }
.panel-head { display: flex; align-items: center; justify-content: space-between; font-weight: 600; }
.panel-note { font-size: 12px; font-weight: 400; color: var(--ink-3); }

.donut-wrap { display: flex; align-items: center; gap: 26px; padding: 8px 4px; }
.donut {
  width: 134px;
  height: 134px;
  border-radius: 50%;
  position: relative;
  flex-shrink: 0;
}
.donut-hole {
  position: absolute;
  inset: 16px;
  border-radius: 50%;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.donut-num { font-size: 26px; font-weight: 700; color: var(--ink); line-height: 1.1; }
.donut-label { font-size: 12px; color: var(--ink-3); margin-top: 3px; }
.legend { list-style: none; margin: 0; padding: 0; flex: 1; display: flex; flex-direction: column; gap: 11px; }
.legend li { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-2); }
.legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.legend-value { margin-left: auto; font-weight: 600; color: var(--ink); }

.cat-fill.tone-0 { background: linear-gradient(90deg, #4c6fff, #7b5cff); }
.cat-fill.tone-1 { background: linear-gradient(90deg, #12a3bf, #22c08a); }
.cat-fill.tone-2 { background: linear-gradient(90deg, #f5a623, #ff7a59); }

.trend-chart {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  height: 168px;
  padding: 10px 6px 0;
}
.trend-col { flex: 1; height: 100%; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.trend-total { font-size: 12px; color: var(--ink-3); }
.trend-bar { flex: 1; width: 100%; display: flex; align-items: flex-end; }
.trend-fill {
  width: 100%;
  border-radius: 8px 8px 4px 4px;
  background: linear-gradient(180deg, #6f8cff, #4c6fff);
  box-shadow: 0 6px 14px rgba(76, 111, 255, 0.18);
  transition: height 0.3s ease;
}
.trend-col:hover .trend-fill { background: linear-gradient(180deg, #8da4ff, #3d5df4); }
.trend-label { font-size: 12px; color: var(--ink-3); }
.trend-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 26px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--el-border-color-lighter);
  font-size: 12px;
  color: var(--ink-3);
}
.trend-summary b { color: var(--ink); font-size: 14px; margin-left: 2px; }

.rank-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 4px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  cursor: pointer;
  transition: background-color 0.2s;
}
.rank-row:last-child { border-bottom: none; }
.rank-row:hover { background: rgba(76, 111, 255, 0.04); }
.rank-no {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-3);
  background: var(--el-fill-color-light);
  flex-shrink: 0;
}
.rank-no.rank-1 { color: #8a5b00; background: linear-gradient(135deg, #ffe8ad, #ffd36e); }
.rank-no.rank-2 { color: #5b6472; background: linear-gradient(135deg, #eef1f6, #d9e0ea); }
.rank-no.rank-3 { color: #8a4d2a; background: linear-gradient(135deg, #ffe2cf, #ffc7a3); }
.rank-info { flex: 1; min-width: 0; }
.rank-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rank-meta { margin-top: 2px; font-size: 12px; color: var(--ink-3); }
.rank-right { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; flex-shrink: 0; }
.rank-sub { font-size: 11px; color: var(--ink-3); }
.recent-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 4px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  cursor: pointer;
  transition: background-color 0.2s;
}
.recent-row:last-child { border-bottom: none; }
.recent-row:hover { background: rgba(76, 111, 255, 0.04); }
.recent-name { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.recent-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
  background: rgba(76, 111, 255, 0.12);
  color: #6f8cff;
}
.recent-info { min-width: 0; }
.recent-title { font-size: 14px; font-weight: 600; color: var(--ink); }
.recent-code { font-size: 12px; color: var(--ink-3); font-family: Consolas, monospace; }
.recent-time { width: 150px; text-align: right; font-size: 12px; color: var(--ink-3); }

@media (max-width: 768px) {
  .hero-actions { display: none; }
  .donut-wrap { gap: 18px; }
  .recent-time { width: auto; }
}
</style>
