<template>
  <div v-loading="loading">
    <div class="detail-hero" v-if="model">
      <div class="hero-badge">{{ (model.name || 'M').slice(0, 1).toUpperCase() }}</div>
      <div class="hero-info">
        <div class="hero-name">{{ model.name }}</div>
        <div class="hero-meta">
          <el-tag class="code-tag" effect="dark">{{ model.code || '-' }}</el-tag>
          <el-tag :type="categoryType(model.category)">{{ model.category }}</el-tag>
          <el-tag v-if="latest" effect="plain">{{ latest.version }}</el-tag>
          <el-tag v-if="latest" :type="statusType(latest.status)">{{ statusLabel(latest.status) }}</el-tag>
          <el-tag v-if="runningCount" type="success" effect="dark">{{ runningCount }} 实例运行中</el-tag>
        </div>
      </div>
      <div class="hero-back">
        <el-button round @click="$router.back()"><el-icon><ArrowLeft /></el-icon><span>返回</span></el-button>
      </div>
    </div>
    <template v-if="model">
      <el-tabs v-model="activeTab" class="detail-tabs">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="info">
          <el-card shadow="never" class="lifecycle-card">
            <el-steps :active="lifecycleActive" finish-status="success" align-center>
              <el-step title="模型注册" description="基础信息与标识" />
              <el-step title="训练归档" description="训练集与评估指标" />
              <el-step title="版本发布" description="评审通过后发布" />
              <el-step title="实例加载" description="运行时绑定会话" />
            </el-steps>
          </el-card>
          <el-card shadow="never">
            <el-descriptions :column="2" border label-width="110px">
              <el-descriptions-item label="模型名称">{{ model.name }}</el-descriptions-item>
              <el-descriptions-item label="唯一标识符">{{ model.code || '-' }}</el-descriptions-item>
              <el-descriptions-item label="模型分类">
                <el-tag size="small" effect="plain" :type="categoryType(model.category)">{{ model.category }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="适用业务场景">{{ model.scene || '-' }}</el-descriptions-item>
              <el-descriptions-item label="当前版本">{{ latest?.version || '-' }}</el-descriptions-item>
              <el-descriptions-item label="版本状态">
                <el-tag v-if="latest" size="small" :type="statusType(latest.status)">{{ statusLabel(latest.status) }}</el-tag>
                <span v-else>-</span>
              </el-descriptions-item>
              <el-descriptions-item label="更新时间">{{ formatDateTime(model.updatedAt) }}</el-descriptions-item>
              <el-descriptions-item label="模型描述" :span="2">{{ model.description || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-row :gutter="20" style="margin-top:20px">
            <el-col :span="8">
              <el-card shadow="hover" class="kpi-card">
                <div class="kpi">版本总数</div>
                <div class="kpi-v">{{ model.versions.length }}</div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover" class="kpi-card kpi-draft">
                <div class="kpi">草稿</div>
                <div class="kpi-v">{{ draftCount }}</div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="hover" class="kpi-card kpi-published">
                <div class="kpi">已发布</div>
                <div class="kpi-v">{{ releasedCount }}</div>
              </el-card>
            </el-col>
          </el-row>

          <el-card shadow="never" style="margin-top:16px">
            <template #header>训练与评估信息（当前版本）</template>
            <el-descriptions v-if="latest" :column="2" border label-width="110px">
              <el-descriptions-item label="训练数据集">{{ latest.dataset || '-' }}</el-descriptions-item>
              <el-descriptions-item label="验证数据集">{{ latest.valDataset || '-' }}</el-descriptions-item>
              <el-descriptions-item label="评价指标">{{ latest.metric || '-' }}</el-descriptions-item>
              <el-descriptions-item label="准确率">{{ latest.accuracy != null ? latest.accuracy + '%' : '-' }}</el-descriptions-item>
              <el-descriptions-item label="学习率">{{ latest.learningRate || '-' }}</el-descriptions-item>
              <el-descriptions-item label="迭代轮次">{{ latest.epochs || '-' }}</el-descriptions-item>
              <el-descriptions-item label="batch-size">{{ latest.batchSize || '-' }}</el-descriptions-item>
              <el-descriptions-item label="训练起止时间">{{ trainRangeText(latest) }}</el-descriptions-item>
              <el-descriptions-item label="变更项">{{ latest.changeItems || '-' }}</el-descriptions-item>
              <el-descriptions-item label="变更人">{{ latest.changeUser || '-' }}</el-descriptions-item>
              <el-descriptions-item label="变更说明" :span="2">{{ latest.changeDesc || '-' }}</el-descriptions-item>
            </el-descriptions>
            <el-empty v-else description="暂无版本记录" :image-size="80" />
          </el-card>
        </el-tab-pane>

        <!-- 版本管理 -->
        <el-tab-pane label="版本管理" name="versions" lazy>
          <el-card shadow="never">
            <div class="table-toolbar">
              <el-button type="success" @click="openVersionCreate">新建版本</el-button>
            </div>
            <el-table :data="pagedVersions" border stripe empty-text="暂无版本" scrollbar-always-on>
              <el-table-column prop="version" label="版本号" width="90" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="训练起止时间" min-width="280">
                <template #default="{ row }">{{ trainRangeText(row) }}</template>
              </el-table-column>
              <el-table-column prop="learningRate" label="学习率" width="90" />
              <el-table-column prop="epochs" label="迭代轮次" width="90" />
              <el-table-column prop="batchSize" label="batch" width="80" />
              <el-table-column label="准确率" width="90">
                <template #default="{ row }">{{ row.accuracy != null ? row.accuracy + '%' : '-' }}</template>
              </el-table-column>
              <el-table-column prop="changeItems" label="变更项" min-width="150" show-overflow-tooltip />
              <el-table-column prop="changeUser" label="变更人" width="90" />
              <el-table-column prop="changeDesc" label="变更说明" min-width="200" show-overflow-tooltip />
              <el-table-column label="操作" width="130">
                <template #default="{ row }">
                  <el-button link type="success" :disabled="row.status !== 'draft'" @click="onPublish(row)">发布</el-button>
                  <el-button link type="warning" :disabled="row.status === 'archived'" @click="onArchive(row)">归档</el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-pagination
              v-if="vTotal > 0"
              class="pager"
              background
              layout="total, sizes, prev, pager, next, jumper"
              v-model:current-page="vPage"
              v-model:page-size="vLimit"
              :page-sizes="[5, 10, 20, 50]"
              :total="vTotal"
            />
          </el-card>
        </el-tab-pane>

        <!-- 模型文件 -->
        <el-tab-pane label="模型文件" name="files" lazy>
          <el-card shadow="never">
            <div class="toolbar">
              <div class="toolbar-left">
                <el-radio-group v-model="fileFilter">
                  <el-radio-button value="all">全部</el-radio-button>
                  <el-radio-button v-for="t in fileTypes" :key="t.value" :value="t.value">{{ t.label }}</el-radio-button>
                </el-radio-group>
                <span class="toolbar-label">共 {{ model.files.length }} 个文件 · {{ formatSize(totalFileSize) }}</span>
              </div>
              <el-button type="primary" @click="openUpload">上传文件</el-button>
            </div>
            <el-table :data="filteredFiles" border stripe empty-text="暂无模型文件" scrollbar-always-on>
              <el-table-column prop="name" label="文件名" min-width="280" show-overflow-tooltip />
              <el-table-column label="类型" width="110">
                <template #default="{ row }">
                  <el-tag size="small" :type="fileTagType(row.type)">{{ fileTypeLabel(row.type) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="大小" width="110" align="right">
                <template #default="{ row }">{{ formatSize(row.size) }}</template>
              </el-table-column>
              <el-table-column label="上传时间" width="170">
                <template #default="{ row }">{{ formatDateTime(row.uploadedAt) }}</template>
              </el-table-column>
              <el-table-column label="操作" width="100">
                <template #default="{ row }">
                  <el-button link type="danger" @click="onDeleteFile(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="foot-tip">权重文件、配置文件、数据集统一归档至 MinIO；演示环境仅记录文件元信息。</div>
          </el-card>
        </el-tab-pane>

        <!-- 运行实例 -->
        <el-tab-pane label="运行实例" name="instances" lazy>
          <el-alert
            class="boundary-alert"
            type="info"
            :closable="false"
            show-icon
            title="平台不提供在线训练能力，仅对外部离线训练产出的模型、超参、训练日志做归档管理；离线 exe 部署场景模型权重随包分发，不需要联网下载。"
          />
          <el-card shadow="never">
            <div class="toolbar">
              <div class="toolbar-left">
                <span class="toolbar-label">绑定版本</span>
                <el-select v-model="instanceVersion" style="width:150px">
                  <el-option
                    v-for="v in model.versions"
                    :key="v.version"
                    :label="`${v.version}（${statusLabel(v.status)}）`"
                    :value="v.version"
                  />
                </el-select>
                <el-button type="primary" :loading="loadingInstance" :disabled="!instanceVersion" @click="onLoadInstance">
                  加载实例
                </el-button>
              </div>
              <span class="toolbar-label">运行中：{{ runningCount }} · 占用内存：{{ runningMemory }} MB</span>
            </div>
            <el-table :data="model.instances" border stripe empty-text="暂无运行实例" scrollbar-always-on>
              <el-table-column prop="sessionId" label="会话 ID" min-width="200" />
              <el-table-column prop="version" label="绑定版本" width="110" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" type="success">{{ row.status === 'running' ? '运行中' : row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="内存占用" width="110" align="right">
                <template #default="{ row }">{{ row.memoryMB }} MB</template>
              </el-table-column>
              <el-table-column label="加载时间" width="170">
                <template #default="{ row }">{{ formatDateTime(row.loadedAt) }}</template>
              </el-table-column>
              <el-table-column label="操作" width="100">
                <template #default="{ row }">
                  <el-button link type="danger" @click="onReleaseInstance(row)">释放</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="foot-tip">
              加载逻辑由后端实现：按 sessionId 查询绑定的模型版本 → 从 MinIO 下载权重到本地临时目录 → 加载进内存并与 sessionId 绑定；
              同版本实例已驻留内存时直接复用。演示环境仅模拟实例状态。
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </template>
    <el-empty v-else-if="!loading" description="未找到模型" />

    <!-- 新建版本 -->
    <el-dialog v-model="versionVisible" title="新建模型版本" width="680px" align-center :lock-scroll="false">
      <el-form ref="versionFormRef" :model="versionForm" :rules="versionRules" label-position="left" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="versionForm.version" placeholder="如 1.2.1" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="变更人" prop="changeUser">
              <el-input v-model="versionForm.changeUser" placeholder="请输入变更人" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="训练起止时间">
              <el-date-picker
                v-model="versionForm.trainRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width:100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="训练数据集">
              <el-input v-model="versionForm.dataset" placeholder="训练集名称/版本" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证数据集">
              <el-input v-model="versionForm.valDataset" placeholder="验证集名称/版本" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评价指标">
              <el-select v-model="versionForm.metric" style="width:100%">
                <el-option v-for="m in metrics" :key="m" :label="m" :value="m" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="准确率(%)">
              <el-input-number v-model="versionForm.accuracy" :min="0" :max="100" :precision="1" controls-position="right" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="学习率">
              <el-input v-model="versionForm.learningRate" placeholder="如 0.001" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="迭代轮次">
              <el-input v-model="versionForm.epochs" placeholder="如 120" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="batch-size">
              <el-input v-model="versionForm.batchSize" placeholder="如 32" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="变更项">
              <el-input v-model="versionForm.changeItems" placeholder="本次迭代变更内容" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="变更说明">
              <el-input v-model="versionForm.changeDesc" type="textarea" :rows="2" placeholder="变更背景与影响说明" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="versionVisible = false">取消</el-button>
        <el-button type="primary" @click="onVersionSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 上传模型文件 -->
    <el-dialog v-model="uploadVisible" title="上传模型文件" width="560px" align-center :lock-scroll="false" @closed="onUploadClosed">
      <el-form label-position="left" label-width="90px">
        <el-form-item label="文件类型">
          <el-radio-group v-model="uploadType">
            <el-radio v-for="t in fileTypes" :key="t.value" :value="t.value">{{ t.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="选择文件">
          <el-upload
            v-model:file-list="uploadFiles"
            drag
            multiple
            :auto-upload="false"
            style="width:100%"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">将文件拖到此处，或<em>点击选择</em></div>
            <template #tip>
              <div class="el-upload__tip">演示环境仅记录文件元信息，不执行真实上传</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" @click="onUploadSubmit">上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import ElMessage from 'element-plus/es/components/message/index'
import 'element-plus/es/components/message/style/css'
import ElMessageBox from 'element-plus/es/components/message-box/index'
import 'element-plus/es/components/message-box/style/css'
import {
  getModel, addModelVersion, publishModelVersion, archiveModelVersion,
  addModelFiles, deleteModelFile, loadModelInstance, releaseModelInstance,
  FILE_TYPES, fileTypeLabel
} from '../api/model'

const route = useRoute()

const model = ref(null)
const loading = ref(false)
const activeTab = ref('info')
const fileTypes = FILE_TYPES
const metrics = ['准确率', '召回率', 'F1', 'mAP']

const latest = computed(() => (model.value?.versions?.length ? model.value.versions[0] : null))
const runningCount = computed(() => (model.value?.instances || []).filter((i) => i.status === 'running').length)
const runningMemory = computed(() =>
  (model.value?.instances || [])
    .filter((i) => i.status === 'running')
    .reduce((sum, i) => sum + (i.memoryMB || 0), 0)
)
const totalFileSize = computed(() => (model.value?.files || []).reduce((sum, f) => sum + (f.size || 0), 0))
const lifecycleActive = computed(() => {
  const versions = model.value?.versions || []
  const hasTraining = versions.some((v) => v.dataset)
  const hasReleased = versions.some((v) => v.status === 'released')
  const hasRunning = (model.value?.instances || []).some((i) => i.status === 'running')
  if (hasRunning) return 4
  if (hasReleased) return 3
  if (hasTraining) return 2
  return 1
})
const draftCount = computed(() => (model.value?.versions || []).filter((v) => v.status === 'draft').length)
const releasedCount = computed(() => (model.value?.versions || []).filter((v) => v.status === 'released').length)

const vPage = ref(1)
const vLimit = ref(10)
const vTotal = computed(() => model.value?.versions?.length || 0)
const pagedVersions = computed(() => {
  const versions = model.value?.versions || []
  return versions.slice((vPage.value - 1) * vLimit.value, vPage.value * vLimit.value)
})

const fileFilter = ref('all')
const filteredFiles = computed(() => {
  const files = model.value?.files || []
  return fileFilter.value === 'all' ? files : files.filter((f) => f.type === fileFilter.value)
})

const versionVisible = ref(false)
const versionFormRef = ref()
const uploadVisible = ref(false)
const uploadFiles = ref([])
const uploadType = ref('weight')
const instanceVersion = ref('')
const loadingInstance = ref(false)

const versionForm = reactive({
  version: '', changeUser: '', trainRange: [],
  dataset: '', valDataset: '', metric: '准确率', accuracy: null,
  learningRate: '', epochs: '', batchSize: '', changeItems: '', changeDesc: ''
})

const versionRules = {
  version: [
    { required: true, message: '请输入版本号', trigger: ['blur', 'change'] },
    { pattern: /^\d+\.\d+\.\d+$/, message: '版本号格式为 x.y.z', trigger: ['blur', 'change'] }
  ],
  changeUser: [{ required: true, message: '请输入变更人', trigger: 'blur' }]
}

const statusLabel = (s) => ({ draft: '草稿', released: '已发布', archived: '已归档' }[s] || s)
const statusType = (s) => ({ draft: 'info', released: 'success', archived: 'warning' }[s] || 'info')
const categoryType = (c) => ({ 滤波: 'primary', 导向: 'success', 风险: 'danger' }[c] || 'info')
const fileTagType = (t) => ({ weight: 'success', config: 'info', dataset: 'warning' }[t] || 'info')

const fetchModel = async (showLoading = true) => {
  if (showLoading) loading.value = true
  try {
    model.value = await getModel(route.params.id)
    initInstanceVersion()
  } finally {
    if (showLoading) loading.value = false
  }
}

const initInstanceVersion = () => {
  const versions = model.value?.versions || []
  if (versions.some((v) => v.version === instanceVersion.value)) return
  const released = versions.find((v) => v.status === 'released')
  instanceVersion.value = (released || versions[0])?.version || ''
}

const suggestVersion = (v) => {
  if (!v) return '1.0.0'
  const parts = v.split('.').map(Number)
  if (parts.length !== 3 || parts.some((n) => isNaN(n))) return '1.0.0'
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`
}

const openVersionCreate = () => {
  Object.assign(versionForm, {
    version: suggestVersion(latest.value?.version),
    changeUser: '', trainRange: [],
    dataset: '', valDataset: '', metric: '准确率', accuracy: null,
    learningRate: '', epochs: '', batchSize: '', changeItems: '', changeDesc: ''
  })
  versionVisible.value = true
  nextTick(() => versionFormRef.value?.clearValidate())
}

const onVersionSubmit = async () => {
  await versionFormRef.value.validate()
  const payload = {
    version: versionForm.version,
    changeUser: versionForm.changeUser,
    trainStart: versionForm.trainRange?.[0] || '',
    trainEnd: versionForm.trainRange?.[1] || '',
    dataset: versionForm.dataset,
    valDataset: versionForm.valDataset,
    metric: versionForm.metric,
    accuracy: versionForm.accuracy,
    learningRate: versionForm.learningRate,
    epochs: versionForm.epochs,
    batchSize: versionForm.batchSize,
    changeItems: versionForm.changeItems,
    changeDesc: versionForm.changeDesc
  }
  try {
    await addModelVersion(model.value.id, payload)
    ElMessage.success('版本创建成功')
    versionVisible.value = false
    fetchModel(false)
  } catch (err) {
    ElMessage.error(err.message || '创建失败')
  }
}

const onPublish = async (row) => {
  try {
    await ElMessageBox.confirm(
      `发布版本「${row.version}」？发布后其他已发布版本将自动归档。`,
      '发布版本',
      { type: 'warning', confirmButtonText: '发布', cancelButtonText: '取消' }
    )
  } catch {
    return
  }
  await publishModelVersion(model.value.id, row.version)
  ElMessage.success('发布成功')
  fetchModel(false)
}

const onArchive = async (row) => {
  try {
    await ElMessageBox.confirm(`归档版本「${row.version}」？归档后保留历史记录，不再作为当前版本。`, '归档版本', {
      type: 'warning', confirmButtonText: '归档', cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await archiveModelVersion(model.value.id, row.version)
  ElMessage.success('已归档')
  fetchModel(false)
}

const openUpload = () => {
  uploadFiles.value = []
  uploadType.value = 'weight'
  uploadVisible.value = true
}

const onUploadClosed = () => {
  uploadFiles.value = []
}

const onUploadSubmit = async () => {
  if (!uploadFiles.value.length) {
    ElMessage.warning('请先选择文件')
    return
  }
  const files = uploadFiles.value.map((f) => ({
    name: f.name,
    type: uploadType.value,
    size: f.size ?? f.raw?.size ?? 0
  }))
  await addModelFiles(model.value.id, files)
  ElMessage.success(`已上传 ${files.length} 个文件`)
  uploadVisible.value = false
  fetchModel(false)
}

const onDeleteFile = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除文件「${row.name}」吗？`, '删除文件', {
      type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消', confirmButtonClass: 'el-button--danger'
    })
  } catch {
    return
  }
  await deleteModelFile(model.value.id, row.key)
  ElMessage.success('删除成功')
  fetchModel(false)
}

const onLoadInstance = async () => {
  loadingInstance.value = true
  try {
    const { instance, reused } = await loadModelInstance(model.value.id, instanceVersion.value)
    if (reused) {
      ElMessage.info(`版本 ${instance.version} 已有驻留实例，复用会话：${instance.sessionId}`)
    } else {
      ElMessage.success(`实例加载成功：${instance.sessionId}`)
    }
    fetchModel(false)
  } finally {
    loadingInstance.value = false
  }
}

const onReleaseInstance = async (row) => {
  try {
    await ElMessageBox.confirm(`释放实例「${row.sessionId}」并回收内存？`, '释放实例', {
      type: 'warning', confirmButtonText: '释放', cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await releaseModelInstance(model.value.id, row.sessionId)
  ElMessage.success('实例已释放')
  fetchModel(false)
}

const trainRangeText = (v) => {
  if (!v?.trainStart && !v?.trainEnd) return '-'
  return `${v.trainStart || '-'} ~ ${v.trainEnd || '-'}`
}

const formatSize = (bytes) => {
  if (bytes == null) return '-'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let n = bytes
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(1)} ${units[i]}`
}

const formatDateTime = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

onMounted(fetchModel)
watch(() => route.params.id, fetchModel)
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
.hero-back { margin-left: auto; }
.detail-tabs { margin-top: 16px; }
.lifecycle-card { margin-bottom: 16px; }
.lifecycle-card :deep(.el-card__body) { padding: 20px 24px 10px; }
.lifecycle-card :deep(.el-step__title) { font-size: 13px; font-weight: 600; }
.lifecycle-card :deep(.el-step__description) { font-size: 12px; }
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
.table-toolbar { margin-bottom: 16px; display: flex; justify-content: flex-end; }
.pager { margin-top: 16px; display: flex; justify-content: flex-end; }
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; gap: 12px; flex-wrap: wrap; }
.toolbar-left { display: flex; align-items: center; gap: 10px; }
.toolbar-label { color: #606266; font-size: 13px; }
.foot-tip { margin-top: 12px; color: #909399; font-size: 12px; line-height: 1.7; }
.boundary-alert { margin-bottom: 16px; }
:deep(.el-upload) { width: 100%; }
</style>
