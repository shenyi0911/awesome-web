import { createRouter, createWebHistory } from 'vue-router'
import BasicLayout from '../layout/BasicLayout.vue'
import Dashboard from '../views/Dashboard.vue'
import AlgorithmList from '../views/AlgorithmList.vue'
import AlgorithmDetail from '../views/AlgorithmDetail.vue'
import VersionList from '../views/VersionList.vue'
import ModelList from '../views/ModelList.vue'
import ModelDetail from '../views/ModelDetail.vue'
import DeployedModelDetail from '../views/DeployedModelDetail.vue'

const routes = [
  {
    path: '/',
    component: BasicLayout,
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'dashboard', component: Dashboard, meta: { title: '仪表盘' } },
      { path: 'algorithms', name: 'algorithms', component: AlgorithmList, meta: { title: '算法管理' } },
      { path: 'algorithms/:id', name: 'algorithm-detail', component: AlgorithmDetail, meta: { title: '算法详情' } },
      { path: 'algorithms/:id/versions', name: 'algorithm-versions', component: VersionList, meta: { title: '版本管理' } },
      { path: 'models', name: 'models', component: ModelList, meta: { title: 'AI模型管理' } },
      { path: 'models/deployed/:code', name: 'deployed-model', component: DeployedModelDetail, meta: { title: '模型详情' } },
      { path: 'models/:id', name: 'model-detail', component: ModelDetail, meta: { title: '模型详情' } },
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
