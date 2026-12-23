<template>
  <div v-loading="loading">
    <template v-if="model">
      <el-card shadow="never" class="model-header">
        <div class="header-row">
          <h1>{{ model.name }}</h1>
          <el-button @click="$router.push({ name: 'models' })">返回模型列表</el-button>
        </div>
        <div class="model-tags">
          <el-tag effect="dark">{{ model.code }}</el-tag>
          <el-tag effect="plain">{{ model.category }}</el-tag>
          <el-tag v-if="model.latestVersion" effect="plain">{{ model.latestVersion }}</el-tag>
          <el-tag v-if="model.latestVersionStatus === 'released'" type="success">已发布</el-tag>
        </div>
        <p v-if="model.description">{{ model.description }}</p>
      </el-card>
      <el-tabs v-model="tab">
        <el-tab-pane label="模型调用" name="invoke" lazy>
          <MethodDebug :key="model.code" :code="model.code" :stateful="model.stateful" />
        </el-tab-pane>
        <el-tab-pane label="版本管理" name="versions" lazy>
          <VersionManager :algorithm-id="model.id" @changed="loadModel" />
        </el-tab-pane>
      </el-tabs>
    </template>
    <el-empty v-else-if="!loading" description="无法读取模型服务，请返回模型列表后重试" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getDeployedModel } from '../api/deployedModel'
import MethodDebug from '../components/MethodDebug.vue'
import VersionManager from '../components/VersionManager.vue'

const route = useRoute()
const loading = ref(false)
const model = ref(null)
const tab = ref('invoke')

const loadModel = async () => {
  const code = route.params.code
  loading.value = true
  try {
    const next = await getDeployedModel(code)
    if (route.params.code === code) model.value = next
  } catch {
    if (route.params.code === code) model.value = null
  } finally {
    if (route.params.code === code) loading.value = false
  }
}

watch(() => route.params.code, () => {
  model.value = null
  tab.value = 'invoke'
  loadModel()
}, { immediate: true })
</script>

<style scoped>
.model-header { margin-bottom: 16px; }
.header-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
h1 { margin: 0 0 10px; font-size: 22px; }
.model-tags { display: flex; flex-wrap: wrap; gap: 8px; }
p { margin: 12px 0 0; color: var(--el-text-color-secondary); }
</style>
