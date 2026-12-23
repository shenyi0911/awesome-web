<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">AI 模型管理</div>
        <div class="page-subtitle">对外部离线训练产出的 AI 模型进行注册、版本归档与运行管理</div>
      </div>
      <div class="page-actions">
        <el-segmented v-model="viewMode" :options="viewOptions" />
        <el-button type="success" @click="openCreate"><el-icon><Plus /></el-icon><span>注册模型</span></el-button>
      </div>
    </div>

    <el-card shadow="never">
      <div class="filter-bar">
        <div class="filter-field">
          <span class="filter-label">模型名称</span>
          <el-input v-model="query.name" class="filter-input" placeholder="搜索模型名称" clearable @keyup.enter="onSearch">
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
        </div>
        <div class="filter-field">
          <span class="filter-label">唯一标识符</span>
          <el-input v-model="query.code" class="filter-input" placeholder="输入唯一标识符" clearable @keyup.enter="onSearch" />
        </div>
        <div class="filter-field">
          <span class="filter-label">模型分类</span>
          <el-select v-model="query.category" class="filter-select" placeholder="全部分类" clearable>
            <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
          </el-select>
        </div>
        <div class="filter-field">
          <span class="filter-label">版本状态</span>
          <el-select v-model="query.status" class="filter-select" placeholder="全部状态" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="released" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </div>
        <div class="filter-actions">
          <el-button type="primary" @click="onSearch"><el-icon><Search /></el-icon><span>查询</span></el-button>
          <el-button @click="onReset">重置</el-button>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" style="margin-top:16px">
      <el-table
        v-if="viewMode === 'table'"
        :data="pagedData"
        v-loading="loading"
        stripe
        style="width:100%"
        scrollbar-always-on
        empty-text="暂无模型，请先注册模型"
      >
        <el-table-column label="模型名称" min-width="180">
          <template #default="{ row }">
            <div class="model-cell">
              <span class="model-avatar" :class="`cat-${categoryKey(row.category)}`">
                {{ (row.name || 'M').slice(0, 1).toUpperCase() }}
              </span>
              <span class="model-name">{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="唯一标识符" min-width="140" />
        <el-table-column label="当前版本" min-width="180">
          <template #default="{ row }">
            <template v-if="latestOf(row)">
              <el-tag size="small">{{ latestOf(row).version }}</el-tag>
              <el-tag size="small" :type="statusType(latestOf(row).status)" style="margin-left:8px">
                {{ statusLabel(latestOf(row).status) }}
              </el-tag>
            </template>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="模型分类" width="110">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="categoryType(row.category)">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="运行状态" width="110">
          <template #default="{ row }">
            <el-tag v-if="row.deployed" size="small" effect="plain">平台托管</el-tag>
            <el-tag v-else-if="hasRunning(row)" size="small" type="success">运行中</el-tag>
            <span v-else class="muted-text">未加载</span>
          </template>
        </el-table-column>
        <el-table-column label="准确率" width="120">
          <template #default="{ row }">
            <div v-if="latestOf(row)?.accuracy != null" class="accuracy-cell">
              <span class="accuracy-num">{{ latestOf(row).accuracy }}%</span>
              <el-progress
                :percentage="latestOf(row).accuracy"
                :show-text="false"
                :stroke-width="4"
                :color="accuracyColor(latestOf(row).accuracy)"
              />
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="scene" label="适用业务场景" min-width="180" show-overflow-tooltip />
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="170">
          <template #default="{ row }">
            <el-button link type="primary" @click="goDetail(row)">详情</el-button>
            <template v-if="!row.deployed">
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" @click="onDelete(row)">删除</el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <div v-else class="model-grid" v-loading="loading">
        <div class="model-card" v-for="row in pagedData" :key="row.id" @click="goDetail(row)">
          <div class="model-card-head">
            <span class="model-avatar" :class="`cat-${categoryKey(row.category)}`">
              {{ (row.name || 'M').slice(0, 1).toUpperCase() }}
            </span>
            <div class="model-head-meta">
              <div class="model-name">{{ row.name }}</div>
              <div class="model-code">{{ row.code || '-' }}</div>
            </div>
            <el-tag v-if="row.deployed" size="small" effect="plain" class="run-tag">平台托管</el-tag>
            <el-tag v-else-if="hasRunning(row)" size="small" type="success" class="run-tag">运行中</el-tag>
          </div>
          <div class="model-version">
            <span class="ver-label">当前版本</span>
            <template v-if="latestOf(row)">
              <el-tag size="small" effect="plain">{{ latestOf(row).version }}</el-tag>
              <el-tag size="small" :type="statusType(latestOf(row).status)">{{ statusLabel(latestOf(row).status) }}</el-tag>
              <el-tag size="small" effect="plain" :type="categoryType(row.category)">{{ row.category }}</el-tag>
            </template>
            <span v-else class="ver-empty">—</span>
            <div v-if="latestOf(row)?.accuracy != null" class="acc-inline">
              <el-progress
                :percentage="latestOf(row).accuracy"
                :show-text="false"
                :stroke-width="5"
                :color="accuracyColor(latestOf(row).accuracy)"
              />
              <span class="acc-num">{{ latestOf(row).accuracy }}%</span>
            </div>
          </div>
          <div class="model-foot">
            <span class="model-scene"><el-icon><Location /></el-icon>{{ row.scene || '未填写业务场景' }}</span>
            <span class="model-time"><el-icon><Clock /></el-icon>{{ formatDateTime(row.updatedAt) }}</span>
          </div>
          <div class="model-actions" @click.stop>
            <el-button link type="primary" @click="goDetail(row)">详情</el-button>
            <template v-if="!row.deployed">
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" @click="onDelete(row)">删除</el-button>
            </template>
          </div>
        </div>
        <el-empty v-if="!loading && !pagedData.length" description="暂无模型，点击右上角「注册模型」" />
      </div>
      <el-pagination
        v-if="tableData.length"
        class="pager"
        background
        layout="total, prev, pager, next"
        :total="tableData.length"
        :current-page="page"
        :page-size="limit"
        @current-change="onPageChange"
      />
    </el-card>

    <!-- 新增模型 -->
    <el-dialog v-model="createVisible" title="注册 AI 模型" width="640px" align-center :lock-scroll="false">
      <el-form ref="createFormRef" :model="form" :rules="createRules" label-position="left" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="模型名称" prop="name">
              <el-input v-model="form.name" placeholder="中文/字母/数字" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="唯一标识符" prop="code" :error="codeError">
              <el-input v-model="form.code" placeholder="小写字母/数字/连字符/下划线" @input="codeError = ''" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="form.version" placeholder="如 1.0.0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="模型分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择分类" style="width:100%">
                <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="适用业务场景">
              <el-input v-model="form.scene" placeholder="如 多目标跟踪" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="模型描述">
              <el-input v-model="form.description" type="textarea" :rows="2" placeholder="模型用途、输入输出说明" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16" style="margin-top:8px">
          <el-col :span="12">
            <el-form-item label="训练数据集">
              <el-input v-model="form.dataset" placeholder="训练集名称/版本" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证数据集">
              <el-input v-model="form.valDataset" placeholder="验证集名称/版本" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评价指标">
              <el-select v-model="form.metric" style="width:100%">
                <el-option v-for="m in metrics" :key="m" :label="m" :value="m" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="准确率(%)">
              <el-input-number v-model="form.accuracy" :min="0" :max="100" :precision="1" controls-position="right" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="学习率">
              <el-input v-model="form.learningRate" placeholder="如 0.001" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="迭代轮次">
              <el-input v-model="form.epochs" placeholder="如 100" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="batch-size">
              <el-input v-model="form.batchSize" placeholder="如 32" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="变更人">
              <el-input v-model="form.changeUser" placeholder="默认 system" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="变更说明">
              <el-input v-model="form.changeDesc" placeholder="默认 初始版本" />
            </el-form-item>
          </el-col>
        </el-row>
        <div class="form-tip">平台不提供在线训练能力，此处仅登记并归档离线训练产出的模型信息。</div>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="onCreateSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 编辑模型 -->
    <el-dialog v-model="editVisible" title="编辑模型" width="560px" align-center :lock-scroll="false">
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-position="left" label-width="110px">
        <el-form-item label="模型名称" prop="name">
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="唯一标识符">
          <el-input v-model="editForm.code" disabled />
        </el-form-item>
        <el-form-item label="模型分类" prop="category">
          <el-select v-model="editForm.category" placeholder="请选择分类" style="width:100%">
            <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="适用业务场景">
          <el-input v-model="editForm.scene" />
        </el-form-item>
        <el-form-item label="模型描述">
          <el-input v-model="editForm.description" type="textarea" :rows="3" />
        </el-form-item>
        <div class="form-tip">版本号与训练信息请在模型详情页的「版本管理」中维护。</div>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="onEditSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import ElMessage from 'element-plus/es/components/message/index'
import 'element-plus/es/components/message/style/css'
import ElMessageBox from 'element-plus/es/components/message-box/index'
import 'element-plus/es/components/message-box/style/css'
import { listModels, createModel, updateModel, deleteModel, MODEL_CATEGORIES } from '../api/model'
import { listDeployedModels } from '../api/deployedModel'

const router = useRouter()
const loading = ref(false)
const submitting = ref(false)
const tableData = ref([])
const categories = MODEL_CATEGORIES
const metrics = ['准确率', '召回率', 'F1', 'mAP']

const query = reactive({ name: '', code: '', category: '', status: '' })
const page = ref(1)
const limit = ref(10)
const viewMode = ref('card')
const viewOptions = [
  { label: '卡片', value: 'card' },
  { label: '表格', value: 'table' }
]

const createVisible = ref(false)
const createFormRef = ref()
const codeError = ref('')
const editVisible = ref(false)
const editFormRef = ref()

const form = reactive({
  name: '', code: '', version: '1.0.0', category: '', scene: '', description: '',
  dataset: '', valDataset: '', metric: '准确率', accuracy: null,
  learningRate: '', epochs: '', batchSize: '', changeUser: '', changeDesc: ''
})

const editForm = reactive({ id: '', name: '', code: '', category: '', scene: '', description: '' })

const createRules = {
  name: [
    { required: true, message: '请输入模型名称', trigger: ['blur', 'change'] },
    { pattern: /^[a-zA-Z0-9\u4e00-\u9fa5_-]+$/, message: '仅允许中文、字母、数字、连字符、下划线', trigger: ['blur', 'change'] }
  ],
  code: [
    { required: true, message: '请输入唯一标识符', trigger: ['blur', 'change'] },
    { pattern: /^[a-z0-9_-]+$/, message: '仅允许小写字母、数字、连字符、下划线', trigger: ['blur', 'change'] }
  ],
  version: [
    { required: true, message: '请输入版本号', trigger: ['blur', 'change'] },
    { pattern: /^\d+\.\d+\.\d+$/, message: '版本号格式为 x.y.z', trigger: ['blur', 'change'] }
  ],
  category: [{ required: true, message: '请选择模型分类', trigger: 'change' }]
}

const editRules = {
  name: [
    { required: true, message: '请输入模型名称', trigger: ['blur', 'change'] },
    { pattern: /^[a-zA-Z0-9\u4e00-\u9fa5_-]+$/, message: '仅允许中文、字母、数字、连字符、下划线', trigger: ['blur', 'change'] }
  ],
  category: [{ required: true, message: '请选择模型分类', trigger: 'change' }]
}

const pagedData = computed(() => tableData.value.slice((page.value - 1) * limit.value, page.value * limit.value))

const latestOf = (row) => (row.versions && row.versions.length ? row.versions[0] : null)
const hasRunning = (row) => (row.instances || []).some((i) => i.status === 'running')

const statusLabel = (s) => ({ draft: '草稿', released: '已发布', archived: '已归档' }[s] || s)
const statusType = (s) => ({ draft: 'info', released: 'success', archived: 'warning' }[s] || 'info')
const categoryType = (c) => ({ 滤波: 'primary', 导向: 'success', 风险: 'danger' }[c] || 'info')
const categoryKey = (c) => ({ 滤波: 'filter', 导向: 'guide', 风险: 'risk' }[c] || 'default')
const accuracyColor = (v) => (v >= 95 ? '#2fa96b' : v >= 90 ? '#3b6cff' : '#e6a23c')

const fetchList = async () => {
  loading.value = true
  try {
    const [localModels, deployed] = await Promise.all([
      listModels({ name: query.name, code: query.code, category: query.category }),
      listDeployedModels()
    ])
    const deployedCodes = new Set(deployed.map(m => m.code))
    const matchedDeployments = deployed.filter(m =>
      m.name.toLowerCase().includes(query.name.trim().toLowerCase()) &&
      m.code.toLowerCase().includes(query.code.trim().toLowerCase()) &&
      (!query.category || m.category === query.category)
    )
    let list = [...matchedDeployments, ...localModels.filter(m => !deployedCodes.has(m.code))]
    if (query.status) list = list.filter((m) => latestOf(m)?.status === query.status)
    tableData.value = list
    const maxPage = Math.max(1, Math.ceil(tableData.value.length / limit.value))
    if (page.value > maxPage) page.value = maxPage
  } finally {
    loading.value = false
  }
}

const onSearch = () => { page.value = 1; fetchList() }
const onReset = () => { query.name = ''; query.code = ''; query.category = ''; query.status = ''; page.value = 1; fetchList() }
const onPageChange = (p) => { page.value = p }

const goDetail = (row) => row.deployed
  ? router.push({ name: 'deployed-model', params: { code: row.code } })
  : router.push(`/models/${row.id}`)

const resetCreateForm = () => {
  Object.assign(form, {
    name: '', code: '', version: '1.0.0', category: '', scene: '', description: '',
    dataset: '', valDataset: '', metric: '准确率', accuracy: null,
    learningRate: '', epochs: '', batchSize: '', changeUser: '', changeDesc: ''
  })
}

const openCreate = () => {
  resetCreateForm()
  codeError.value = ''
  createVisible.value = true
  nextTick(() => createFormRef.value?.clearValidate())
}

const openEdit = (row) => {
  Object.assign(editForm, {
    id: row.id,
    name: row.name,
    code: row.code || '',
    category: row.category,
    scene: row.scene || '',
    description: row.description || ''
  })
  editVisible.value = true
  nextTick(() => editFormRef.value?.clearValidate())
}

const onCreateSubmit = async () => {
  await createFormRef.value.validate()
  submitting.value = true
  try {
    const model = await createModel({
      name: form.name,
      code: form.code,
      version: form.version,
      category: form.category,
      scene: form.scene,
      description: form.description,
      dataset: form.dataset,
      valDataset: form.valDataset,
      metric: form.metric,
      accuracy: form.accuracy,
      learningRate: form.learningRate,
      epochs: form.epochs,
      batchSize: form.batchSize,
      changeUser: form.changeUser,
      changeDesc: form.changeDesc
    })
    ElMessage.success('模型注册成功')
    createVisible.value = false
    if (model && model.id) router.push(`/models/${model.id}`)
    else fetchList()
  } catch (err) {
    if ((err.message || '').includes('唯一标识符')) {
      codeError.value = '唯一标识符已存在'
    } else {
      ElMessage.error(err.message || '创建失败')
    }
  } finally {
    submitting.value = false
  }
}

const onEditSubmit = async () => {
  await editFormRef.value.validate()
  submitting.value = true
  try {
    await updateModel(editForm.id, {
      name: editForm.name,
      category: editForm.category,
      scene: editForm.scene,
      description: editForm.description
    })
    ElMessage.success('更新成功')
    editVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

const onDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定删除模型「${row.name}」吗？其版本记录、模型文件与运行实例将一并删除，操作不可恢复！`,
      '删除模型',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消', confirmButtonClass: 'el-button--danger' }
    )
  } catch {
    return
  }
  try {
    await deleteModel(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (err) {
    ElMessage.error(err.message || '删除失败')
  }
}

const formatDateTime = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

onMounted(fetchList)
</script>

<style scoped>
.muted-text { color: #a0a8b6; font-size: 13px; }
.pager { margin-top: 16px; display: flex; justify-content: flex-end; }
.form-tip { color: #909399; font-size: 12px; line-height: 1.6; padding-left: 12px; }
.model-cell { display: flex; align-items: center; gap: 10px; }
.model-avatar {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  background: linear-gradient(135deg, #4c6fff, #8d6dff);
  color: #fff;
  flex-shrink: 0;
}
.model-avatar.cat-guide { background: #eaf8f1; color: #2fa96b; }
.model-avatar.cat-risk { background: #fff1f0; color: #e5533d; }
.model-name { font-weight: 500; color: #1e2a3b; }
.accuracy-cell { display: flex; flex-direction: column; gap: 4px; }
.accuracy-num { font-weight: 600; color: #1e2a3b; line-height: 1.2; }
.accuracy-cell :deep(.el-progress) { width: 82px; }

/* 卡片视图 */
.model-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 16px;
  min-height: 120px;
}
.model-card {
  padding: 18px;
  border-radius: 16px;
  border: 1px solid #edf1f8;
  background: #fff;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.model-card:hover {
  transform: translateY(-4px);
  border-color: rgba(76, 111, 255, 0.4);
  box-shadow: 0 16px 36px rgba(23, 35, 59, 0.12);
}
.model-card-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.model-head-meta { flex: 1; min-width: 0; }
.model-card-head .model-avatar {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  font-size: 18px;
}
.model-avatar.cat-filter { background: linear-gradient(135deg, #12a3bf, #4c6fff); color: #fff; }
.model-avatar.cat-guide { background: linear-gradient(135deg, #1fa97b, #22c08a); color: #fff; }
.model-avatar.cat-risk { background: linear-gradient(135deg, #ff7a59, #ff5c50); color: #fff; }
.model-avatar.cat-default { background: linear-gradient(135deg, #4c6fff, #8d6dff); color: #fff; }
.model-name {
  font-size: 15px;
  font-weight: 600;
  color: #17233b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.model-code {
  margin-top: 2px;
  font-size: 12px;
  color: #8a95aa;
  font-family: Consolas, 'Courier New', monospace;
}
.run-tag { flex-shrink: 0; }
.model-version {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 14px 0 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f6f8fd;
  flex-wrap: wrap;
}
.ver-label { font-size: 12px; color: #8a95aa; flex-shrink: 0; }
.ver-empty { color: #a0a8b6; font-size: 13px; }
.acc-inline {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  min-width: 110px;
}
.acc-inline :deep(.el-progress) { flex: 1; }
.acc-num { font-weight: 600; color: #17233b; font-size: 13px; flex-shrink: 0; }
.model-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  color: #8a95aa;
  font-size: 12px;
  gap: 10px;
}
.model-scene {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.model-scene .el-icon { color: #8a95aa; flex-shrink: 0; }
.model-time {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.model-time .el-icon { color: #8a95aa; }
.model-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #f1f4fa;
}
</style>
