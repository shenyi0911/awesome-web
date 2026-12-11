# 算法库管理平台 · 前端 (Vue 3)

面向算法与 AI 模型资产的管理后台，对接 Go 后端 `awesomeProject`（Gin，端口 8080，接口前缀 `/api/v1`）。

## 功能概览

**仪表盘**
- 关键指标：算法资产、已发布版本、模型资产、运行实例
- 算法分类分布、模型状态分布（环形图）
- 算法库数量趋势（近 6 个月新增与累计）
- 热门算法（按版本迭代排序）、最近更新的算法 / 模型

**算法管理**
- 列表（表格 / 卡片双视图）、名称与唯一标识符筛选
- 算法注册、编辑、删除（已发布版本需先归档）
- 算法详情：基本信息、版本管理、方法调试
- 版本生命周期：草稿 → 发布 → 归档，含操作日志
- 版本文件：文件夹/多文件拖拽上传、批量下载、删除

**AI 模型管理**
- 模型注册、编辑、删除，按名称 / 标识符 / 分类 / 状态筛选
- 模型详情：基本信息、版本管理、模型文件、运行实例
- 版本发布 / 归档、文件上传与实例加载/释放
- ⚠️ 当前为纯前端演示版，数据通过 `localStorage` 持久化（键名 `ai-model-mgmt-v1`），后端接口预留

**通用**
- 明暗主题切换、后端健康状态指示、响应式布局
- 统一视觉体系：设计变量、渐变按钮、无竖线表格、深色详情 Hero

## 技术栈

- Vue 3 + Vite 5
- Vue Router 4
- Element Plus 2（按需引入 + 图标全局注册）
- Axios（统一响应拦截，解析 `{ code, message, data }`）

## 目录结构

```
awesome-web/
├── package.json
├── vite.config.js          # /api、/ready、/health 代理到 Go 后端 8080
├── index.html
└── src/
    ├── main.js             # 入口，挂载 Element Plus / Router / 全局图标
    ├── App.vue
    ├── router/index.js     # 仪表盘、算法、版本、AI 模型路由
    ├── styles/theme.css    # 设计变量、组件细节、暗色模式
    ├── utils/request.js    # Axios 封装
    ├── api/
    │   ├── algorithm.js    # 算法注册与查询
    │   ├── version.js      # 版本、文件、操作日志
    │   ├── info.js         # 仪表盘与算法详情聚合
    │   └── model.js        # AI 模型（localStorage 模拟）
    ├── layout/BasicLayout.vue
    ├── components/         # VersionManager、MethodDebug
    └── views/              # Dashboard / AlgorithmList / AlgorithmDetail
                            # VersionList / ModelList / ModelDetail
```

## 环境准备（关键）

**本机 Node 实际安装在 `D:\app`**（含 `node.exe`、`npm.cmd`）。
把它加入 PATH 才能使用 `npm`：

1. 此电脑 → 属性 → 高级系统设置 → 环境变量
2. 用户变量 `Path` → 新建 → 填 `D:\app` → 确定
3. 关闭所有终端重开，`node -v` / `npm -v` 能出版本号即成功

> 注：不要填 `C:\Program Files\nodejs`（本机不存在该目录）。`C:\nodejs` 若不存在也不要使用。

## 安装与启动

```bash
npm install                  # 国内网络慢可追加 --registry=https://registry.npmmirror.com
npm run dev                  # 默认 http://localhost:5173
```

启动后端（另开终端）：

```bash
cd C:\Users\Lenovo\GolandProjects\awesomeProject
go run .
```

若报 `address already in use :8080`，先停止占用 8080 的旧进程。

## 后端对接

开发环境已配置代理（见 `vite.config.js`），前端直接请求 `/api/v1/...` 即可，无需处理跨域：

| 页面 / 能力 | 接口 |
|------|----------|
| 仪表盘数据 | `GET /api/v1/info/dashboard` |
| 算法列表 | `GET /api/v1/algorithms/getByList` |
| 算法详情 | `GET /api/v1/info/algorithms/:id` |
| 算法注册 / 更新 / 删除 | `POST /api/v1/algorithms/register`、`/update`、`/delete` |
| 版本列表 / 新建 / 更新 | `GET/POST /api/v1/versions`、`PUT /api/v1/versions/:id` |
| 版本发布 / 归档 | `POST /api/v1/versions/:id/publish`、`/archive` |
| 版本操作日志 | `GET /api/v1/versions/:id/changelog` |
| 版本文件上传 / 删除 / 批量下载 | `POST/DELETE /api/v1/versions/:id/files`、`GET /api/v1/versions/:id/files/batch` |
| AI 模型 | 前端 localStorage 模拟，后端接口待接入 |

后端 CORS 已放开（`Access-Control-Allow-Origin: *`），也可绕过代理直连 8080。

## 构建与预览

```bash
npm run build      # 输出到 dist/
npm run preview    # 本地预览构建产物
```
