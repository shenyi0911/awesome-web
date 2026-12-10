<template>
  <div v-loading="loading">
    <div class="detail-hero" v-if="info.algorithm">
      <div class="hero-badge">{{ (info.algorithm.name || 'A').slice(0, 1).toUpperCase() }}</div>
      <div class="hero-info">
        <div class="hero-name">{{ info.algorithm.name }}</div>
        <div class="hero-meta">
          <el-tag class="code-tag" effect="dark">{{ info.algorithm.code }}</el-tag>
          <el-tag>{{ info.algorithm.category || '未分类' }}</el-tag>
          <el-tag type="info">{{ info.algorithm.language || '-' }}</el-tag>
          <el-tag :type="info.algorithm.stateful ? 'warning' : 'info'">{{ info.algorithm.stateful ? '有状态' : '无状态' }}</el-tag>
        </div>
      </div>
      <div class="hero-back">
        <el-button round @click="$router.back()"><el-icon><ArrowLeft /></el-icon><span>返回</span></el-button>
      </div>
    </div>
    <template v-if="info.algorithm">
      <el-tabs v-model="activeTab" class="detail-tabs">
        <el-tab-pane label="基本信息" name="info">
          <el-card shadow="never">
            <el-descriptions :column="2" border label-width="110px">
              <el-descriptions-item label="名称">{{ info.algorithm.name }}</el-descriptions-item>
              <el-descriptions-item label="唯一标识符">{{ info.algorithm.code }}</el-descriptions-item>
              <el-descriptions-item label="分类">{{ info.algorithm.category }}</el-descriptions-item>
              <el-descriptions-item label="开发语言">{{ info.algorithm.language }}</el-descriptions-item>
              <el-descriptions-item label="作者">{{ info.algorithm.author }}</el-descriptions-item>
              <el-descriptions-item label="应用场景">{{ info.algorithm.scene || '-' }}</el-descriptions-item>
              <el-descriptions-item label="有状态">{{ info.algorithm.stateful ? '是' : '否' }}</el-descriptions-item>
              <el-descriptions-item label="更新人">{{ info.algorithm.updateUser || '-' }}</el-descriptions-item>
              <el-descriptions-item label="描述" :span="2">{{ info.algorithm.description || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-row :gutter="20" style="margin-top:20px">
            <el-col :span="8">
              <el-card shadow="hover" class="kpi-card">
                <div class="kpi">总数</div>
                <div class="kpi-v">{{ info.stats?.totalVersions ?? 0 }}</div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover" class="kpi-card kpi-draft">
                <div class="kpi">草稿</div>
                <div class="kpi-v">{{ info.stats?.draftVersions ?? 0 }}</div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover" class="kpi-card kpi-published">
                <div class="kpi">已发布</div>
                <div class="kpi-v">{{ info.stats?.releasedVersions ?? 0 }}</div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <el-tab-pane label="版本管理" name="versions" lazy>
          <VersionManager :algorithm-id="route.params.id" :open-on-mount="route.query.createVersion === '1'" @changed="fetchInfo" @opened="onVersionOpened" />
        </el-tab-pane>

        <el-tab-pane label="方法调试" name="debug" lazy>
          <MethodDebug :code="info.algorithm.code" :stateful="info.algorithm.stateful" />
        </el-tab-pane>
      </el-tabs>
    </template>
    <el-empty v-else description="未找到算法" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAlgorithmInfo } from '../api/info'
import VersionManager from '../components/VersionManager.vue'
import MethodDebug from '../components/MethodDebug.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const info = ref({ algorithm: null, versions: [], stats: {} })
// 带 createVersion=1 查询参数时默认打开「版本管理」Tab（保留新建版本直达行为）
const activeTab = ref(route.query.createVersion === '1' ? 'versions' : 'info')

const fetchInfo = async () => {
  loading.value = true
  try {
    info.value = await getAlgorithmInfo(route.params.id)
  } finally {
    loading.value = false
  }
}

const onVersionOpened = () => {
  router.replace({ query: {} })
}

onMounted(fetchInfo)
watch(() => route.params.id, fetchInfo)
</script>

<style scoped>
.detail-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 22px 26px;
  border-radius: 18px;
  background:
    radial-gradient(420px 220px at 90% -30%, rgba(76, 111, 255, 0.08), transparent 60%),
    #ffffff;
  box-shadow: 0 6px 22px rgba(23, 35, 59, 0.07);
  margin-bottom: 4px;
}
.hero-badge {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  color: #fff;
  background: linear-gradient(135deg, #4c6fff, #8d6dff);
  box-shadow: 0 10px 24px rgba(76, 111, 255, 0.35);
  flex-shrink: 0;
}
.hero-name {
  font-size: 21px;
  font-weight: 700;
  color: #17233b;
  letter-spacing: 0.3px;
}
.hero-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 9px;
  flex-wrap: wrap;
}
.code-tag.el-tag {
  background: #4c6fff;
  border-color: transparent;
  color: #fff;
  font-weight: 600;
}
.hero-back {
  margin-left: auto;
}
.detail-tabs { margin-top: 16px; }
.kpi-card {
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid #edf1f9;
  border-left: 3px solid #3b6cff;
  background: linear-gradient(135deg, #f2f7ff 0%, #ffffff 58%);
  box-shadow: 0 6px 18px rgba(16, 24, 40, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}
.kpi-card:hover { transform: translateY(-3px); box-shadow: 0 12px 26px rgba(16, 24, 40, 0.08); }
.kpi-card::after {
  content: '';
  position: absolute;
  right: -28px;
  top: -36px;
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(59, 108, 255, 0.16) 0%, rgba(59, 108, 255, 0) 70%);
}
.kpi-card :deep(.el-card__body) { position: relative; z-index: 1; padding: 16px 20px; }
.kpi-card.kpi-draft { border-left-color: #e6a23c; background: linear-gradient(135deg, #fff8ec 0%, #ffffff 58%); }
.kpi-card.kpi-draft::after { background: radial-gradient(circle, rgba(230, 162, 60, 0.18) 0%, rgba(230, 162, 60, 0) 70%); }
.kpi-card.kpi-published { border-left-color: #2fa96b; background: linear-gradient(135deg, #eefaf3 0%, #ffffff 58%); }
.kpi-card.kpi-published::after { background: radial-gradient(circle, rgba(47, 169, 107, 0.18) 0%, rgba(47, 169, 107, 0) 70%); }
.kpi { color: #6b7789; font-size: 13px; }
.kpi-v { font-size: 28px; font-weight: 700; margin-top: 6px; color: #1e2a3b; letter-spacing: 0.5px; }
</style>
