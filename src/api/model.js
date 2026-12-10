// AI 模型管理模块（前端演示版）
// 后端接口尚未提供，当前使用 localStorage 模拟持久化，页面交互与真实接口保持一致。
// 后续接入后端时，仅需将各方法内部替换为 request({ url: '/models/...', ... }) 调用。

const STORAGE_KEY = 'ai-model-mgmt-v1'

export const MODEL_CATEGORIES = ['滤波', '导向', '风险']

export const FILE_TYPES = [
  { value: 'weight', label: '权重文件' },
  { value: 'config', label: '配置文件' },
  { value: 'dataset', label: '数据集' }
]

export const fileTypeLabel = (type) => FILE_TYPES.find((t) => t.value === type)?.label || type

const clone = (v) => JSON.parse(JSON.stringify(v))
const nowISO = () => new Date().toISOString()
const delay = () => new Promise((resolve) => setTimeout(resolve, 120))

const seedDB = () => ({
  models: [
    {
      id: 'm-filter-001',
      name: '目标航迹滤波模型',
      code: 'trajectory-filter',
      category: '滤波',
      scene: '多目标跟踪与航迹平滑',
      description: '基于卡尔曼滤波的多目标航迹平滑模型，输入雷达原始点迹，输出平滑航迹。',
      versions: [
        {
          version: '1.2.0',
          status: 'released',
          dataset: '航迹样本集-2026Q3',
          valDataset: '航迹验证集-2026Q3',
          metric: '准确率',
          accuracy: 96.8,
          learningRate: '0.001',
          epochs: '120',
          batchSize: '32',
          trainStart: '2026-11-02 09:00:00',
          trainEnd: '2026-11-02 18:30:00',
          changeItems: '优化卡尔曼增益估计',
          changeUser: '张伟',
          changeDesc: '引入自适应噪声估计，提升高机动目标跟踪精度',
          createdAt: '2026-11-02T10:30:00.000Z'
        },
        {
          version: '1.1.0',
          status: 'archived',
          dataset: '航迹样本集-2026Q2',
          valDataset: '航迹验证集-2026Q2',
          metric: '准确率',
          accuracy: 95.2,
          learningRate: '0.001',
          epochs: '100',
          batchSize: '32',
          trainStart: '2026-10-24 09:00:00',
          trainEnd: '2026-10-24 17:20:00',
          changeItems: '新增低空小目标样本',
          changeUser: '张伟',
          changeDesc: '补充低空小目标训练样本，提升弱目标检出错检率',
          createdAt: '2026-10-25T01:10:00.000Z'
        },
        {
          version: '1.0.0',
          status: 'archived',
          dataset: '航迹样本集-2026Q1',
          valDataset: '航迹验证集-2026Q1',
          metric: '准确率',
          accuracy: 93.5,
          learningRate: '0.002',
          epochs: '80',
          batchSize: '64',
          trainStart: '2026-10-11 09:00:00',
          trainEnd: '2026-10-11 15:40:00',
          changeItems: '模型初始注册',
          changeUser: '张伟',
          changeDesc: '首版滤波模型，完成离线训练与归档',
          createdAt: '2026-10-12T02:10:00.000Z'
        }
      ],
      files: [
        { key: 'm1-f1', name: 'trajectory_filter_1.2.0.pt', type: 'weight', size: 92640000, uploadedAt: '2026-11-02T10:30:00.000Z' },
        { key: 'm1-f2', name: 'model_config.yaml', type: 'config', size: 5120, uploadedAt: '2026-11-02T10:30:00.000Z' },
        { key: 'm1-f3', name: 'trajectory_dataset_2026Q3.zip', type: 'dataset', size: 356515840, uploadedAt: '2026-11-02T10:28:00.000Z' }
      ],
      instances: [
        { sessionId: 'sess-a1b2c3', version: '1.2.0', status: 'running', memoryMB: 512, loadedAt: '2026-11-03T08:00:00.000Z' }
      ],
      createdAt: '2026-10-12T02:10:00.000Z',
      updatedAt: '2026-11-02T10:30:00.000Z'
    },
    {
      id: 'm-guide-001',
      name: '导航路径导向模型',
      code: 'guide-path',
      category: '导向',
      scene: '无人机航路规划',
      description: '面向复杂地形的航路规划与动态重规划模型，输出可行航路与避障转向策略。',
      versions: [
        {
          version: '1.0.0',
          status: 'draft',
          dataset: '航路规划样本集-2026Q4',
          valDataset: '航路验证集-2026Q4',
          metric: 'F1',
          accuracy: 92.4,
          learningRate: '0.0005',
          epochs: '80',
          batchSize: '16',
          trainStart: '2026-12-08 09:30:00',
          trainEnd: '2026-12-08 17:10:00',
          changeItems: '模型初始注册',
          changeUser: '李娜',
          changeDesc: '首版导向模型，待发布评审',
          createdAt: '2026-12-08T09:30:00.000Z'
        }
      ],
      files: [
        { key: 'm2-f1', name: 'guide_model_config.yaml', type: 'config', size: 4096, uploadedAt: '2026-12-08T09:35:00.000Z' }
      ],
      instances: [],
      createdAt: '2026-12-08T09:20:00.000Z',
      updatedAt: '2026-12-08T09:35:00.000Z'
    },
    {
      id: 'm-risk-001',
      name: '风险态势评估模型',
      code: 'risk-assess',
      category: '风险',
      scene: '任务风险预警',
      description: '结合环境与任务要素评估风险等级，为任务规划提供风险预警与处置建议。',
      versions: [
        {
          version: '2.0.1',
          status: 'released',
          dataset: '风险样本集-2026Q3',
          valDataset: '风险验证集-2026Q3',
          metric: '准确率',
          accuracy: 94.1,
          learningRate: '0.0015',
          epochs: '150',
          batchSize: '48',
          trainStart: '2026-11-19 08:30:00',
          trainEnd: '2026-11-19 20:00:00',
          changeItems: '增加多源态势特征',
          changeUser: '王强',
          changeDesc: '融合多源态势数据，提升复合风险场景识别能力',
          createdAt: '2026-11-20T01:20:00.000Z'
        },
        {
          version: '2.0.0',
          status: 'archived',
          dataset: '风险样本集-2026Q2',
          valDataset: '风险验证集-2026Q2',
          metric: '准确率',
          accuracy: 91.7,
          learningRate: '0.002',
          epochs: '120',
          batchSize: '48',
          trainStart: '2026-10-27 09:00:00',
          trainEnd: '2026-10-27 18:00:00',
          changeItems: '模型初始注册',
          changeUser: '王强',
          changeDesc: '首版风险评估模型',
          createdAt: '2026-10-28T02:00:00.000Z'
        }
      ],
      files: [
        { key: 'm3-f1', name: 'risk_assess_2.0.1.pt', type: 'weight', size: 130023424, uploadedAt: '2026-11-20T01:20:00.000Z' },
        { key: 'm3-f2', name: 'risk_model_config.json', type: 'config', size: 6144, uploadedAt: '2026-11-20T01:20:00.000Z' },
        { key: 'm3-f3', name: 'risk_dataset_2026Q3.zip', type: 'dataset', size: 524288000, uploadedAt: '2026-11-20T01:15:00.000Z' }
      ],
      instances: [],
      createdAt: '2026-10-28T02:00:00.000Z',
      updatedAt: '2026-11-20T01:20:00.000Z'
    }
  ]
})

const LEGACY_CODES = {
  'm-filter-001': 'trajectory-filter',
  'm-guide-001': 'guide-path',
  'm-risk-001': 'risk-assess'
}

const readDB = () => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    try {
      const db = JSON.parse(raw)
      // 兼容旧版本地数据：补齐缺失的唯一标识符
      let changed = false
      ;(db.models || []).forEach((m) => {
        const legacy = LEGACY_CODES[m.id]
        if (!m.code || (legacy && m.code === m.id)) {
          m.code = legacy || m.id
          changed = true
        }
      })
      if (changed) writeDB(db)
      return db
    } catch {
      // 本地数据损坏时回退到种子数据
    }
  }
  const db = seedDB()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  return db
}

const writeDB = (db) => localStorage.setItem(STORAGE_KEY, JSON.stringify(db))

export async function listModels(params = {}) {
  await delay()
  const { name = '', code = '', category = '' } = params
  const db = readDB()
  let list = db.models.slice()
  if (name.trim()) list = list.filter((m) => m.name.includes(name.trim()))
  if (code.trim()) list = list.filter((m) => m.code.includes(code.trim()))
  if (category) list = list.filter((m) => m.category === category)
  list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  return clone(list)
}

export async function getModel(id) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  return model ? clone(model) : null
}

export async function createModel(payload) {
  await delay()
  const db = readDB()
  if (db.models.some((m) => m.code === payload.code)) {
    throw new Error('唯一标识符已存在')
  }
  const now = nowISO()
  const model = {
    id: `m-${Date.now().toString(36)}`,
    name: payload.name,
    code: payload.code,
    category: payload.category,
    scene: payload.scene || '',
    description: payload.description || '',
    versions: [
      {
        version: payload.version,
        status: 'draft',
        dataset: payload.dataset || '',
        valDataset: payload.valDataset || '',
        metric: payload.metric || '准确率',
        accuracy: payload.accuracy === '' || payload.accuracy == null ? null : Number(payload.accuracy),
        learningRate: payload.learningRate || '',
        epochs: payload.epochs || '',
        batchSize: payload.batchSize || '',
        trainStart: payload.trainStart || '',
        trainEnd: payload.trainEnd || '',
        changeItems: '模型初始注册',
        changeUser: payload.changeUser || 'system',
        changeDesc: payload.changeDesc || '初始版本',
        createdAt: now
      }
    ],
    files: [],
    instances: [],
    createdAt: now,
    updatedAt: now
  }
  db.models.unshift(model)
  writeDB(db)
  return clone(model)
}

export async function updateModel(id, payload) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  model.name = payload.name
  model.category = payload.category
  model.scene = payload.scene || ''
  model.description = payload.description || ''
  model.updatedAt = nowISO()
  writeDB(db)
  return clone(model)
}

export async function deleteModel(id) {
  await delay()
  const db = readDB()
  db.models = db.models.filter((m) => m.id !== id)
  writeDB(db)
}

export async function addModelVersion(id, payload) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  if (model.versions.some((v) => v.version === payload.version)) {
    throw new Error('版本号已存在')
  }
  const now = nowISO()
  model.versions.unshift({
    status: 'draft',
    dataset: '',
    valDataset: '',
    metric: '准确率',
    accuracy: null,
    learningRate: '',
    epochs: '',
    batchSize: '',
    trainStart: '',
    trainEnd: '',
    changeItems: '',
    changeUser: '',
    changeDesc: '',
    ...payload,
    createdAt: now
  })
  model.updatedAt = now
  writeDB(db)
  return clone(model)
}

export async function publishModelVersion(id, version) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  // 同一时间仅保留一个已发布版本，旧版本自动归档
  model.versions.forEach((v) => {
    if (v.status === 'released') v.status = 'archived'
  })
  const target = model.versions.find((v) => v.version === version)
  if (target) target.status = 'released'
  model.updatedAt = nowISO()
  writeDB(db)
  return clone(model)
}

export async function archiveModelVersion(id, version) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  const target = model.versions.find((v) => v.version === version)
  if (target) target.status = 'archived'
  model.updatedAt = nowISO()
  writeDB(db)
  return clone(model)
}

export async function addModelFiles(id, files) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  const stamp = Date.now()
  const uploadedAt = nowISO()
  files.forEach((f, index) => {
    model.files.unshift({
      key: `f-${stamp}-${index}`,
      name: f.name,
      type: f.type,
      size: f.size || 0,
      uploadedAt
    })
  })
  model.updatedAt = uploadedAt
  writeDB(db)
  return clone(model)
}

export async function deleteModelFile(id, key) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  model.files = model.files.filter((f) => f.key !== key)
  model.updatedAt = nowISO()
  writeDB(db)
  return clone(model)
}

// 模拟模型实例加载：同一版本已驻留内存时直接复用
export async function loadModelInstance(id, version) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  const running = model.instances.find((i) => i.version === version && i.status === 'running')
  if (running) return { instance: clone(running), reused: true }
  const instance = {
    sessionId: `sess-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    version,
    status: 'running',
    memoryMB: Math.round(256 + Math.random() * 768),
    loadedAt: nowISO()
  }
  model.instances.unshift(instance)
  writeDB(db)
  return { instance: clone(instance), reused: false }
}

export async function releaseModelInstance(id, sessionId) {
  await delay()
  const db = readDB()
  const model = db.models.find((m) => m.id === id)
  if (!model) throw new Error('模型不存在')
  model.instances = model.instances.filter((i) => i.sessionId !== sessionId)
  writeDB(db)
  return clone(model)
}
