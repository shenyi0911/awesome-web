import { createApp } from 'vue'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

// Element Plus 按需引入：组件与其样式成对深路径导入，避免整包引入
import { ElAlert } from 'element-plus/es/components/alert/index'
import 'element-plus/es/components/alert/style/css'
import { ElButton } from 'element-plus/es/components/button/index'
import 'element-plus/es/components/button/style/css'
import { ElCard } from 'element-plus/es/components/card/index'
import 'element-plus/es/components/card/style/css'
import { ElCol } from 'element-plus/es/components/col/index'
import 'element-plus/es/components/col/style/css'
import { ElConfigProvider } from 'element-plus/es/components/config-provider/index'
import 'element-plus/es/components/config-provider/style/css'
import { ElAside, ElContainer, ElFooter, ElHeader, ElMain } from 'element-plus/es/components/container/index'
import 'element-plus/es/components/container/style/css'
import { ElDatePicker } from 'element-plus/es/components/date-picker/index'
import 'element-plus/es/components/date-picker/style/css'
import { ElDescriptions, ElDescriptionsItem } from 'element-plus/es/components/descriptions/index'
import 'element-plus/es/components/descriptions/style/css'
import { ElDialog } from 'element-plus/es/components/dialog/index'
import 'element-plus/es/components/dialog/style/css'
import { ElEmpty } from 'element-plus/es/components/empty/index'
import 'element-plus/es/components/empty/style/css'
import { ElForm, ElFormItem } from 'element-plus/es/components/form/index'
import 'element-plus/es/components/form/style/css'
// 组件入口只带 el-form.css，表单项布局样式在 el-form-item.css 中，需显式补齐
import 'element-plus/theme-chalk/el-form-item.css'
import { ElIcon } from 'element-plus/es/components/icon/index'
import 'element-plus/es/components/icon/style/css'
import { ElInput } from 'element-plus/es/components/input/index'
import 'element-plus/es/components/input/style/css'
import { ElInputNumber } from 'element-plus/es/components/input-number/index'
import 'element-plus/es/components/input-number/style/css'
import ElLoading from 'element-plus/es/components/loading/index'
import 'element-plus/es/components/loading/style/css'
import { ElMenu, ElMenuItem } from 'element-plus/es/components/menu/index'
import 'element-plus/es/components/menu/style/css'
import { ElPageHeader } from 'element-plus/es/components/page-header/index'
import 'element-plus/es/components/page-header/style/css'
import { ElPagination } from 'element-plus/es/components/pagination/index'
import 'element-plus/es/components/pagination/style/css'
import { ElProgress } from 'element-plus/es/components/progress/index'
import 'element-plus/es/components/progress/style/css'
import { ElRadio, ElRadioButton, ElRadioGroup } from 'element-plus/es/components/radio/index'
import 'element-plus/es/components/radio/style/css'
// 组件入口只带 el-radio.css，按钮式单选的胶囊样式在 el-radio-button.css 中，需显式补齐
import 'element-plus/theme-chalk/el-radio-button.css'
import { ElRow } from 'element-plus/es/components/row/index'
import 'element-plus/es/components/row/style/css'
import { ElSegmented } from 'element-plus/es/components/segmented/index'
import 'element-plus/es/components/segmented/style/css'
import { ElOption, ElSelect } from 'element-plus/es/components/select/index'
import 'element-plus/es/components/select/style/css'
import { ElStep, ElSteps } from 'element-plus/es/components/steps/index'
import 'element-plus/es/components/steps/style/css'
// 组件入口只带 el-steps.css，步骤项样式在 el-step.css 中，需显式补齐
import 'element-plus/theme-chalk/el-step.css'
import { ElSwitch } from 'element-plus/es/components/switch/index'
import 'element-plus/es/components/switch/style/css'
import { ElTabPane, ElTabs } from 'element-plus/es/components/tabs/index'
import 'element-plus/es/components/tabs/style/css'
import { ElTable, ElTableColumn } from 'element-plus/es/components/table/index'
import 'element-plus/es/components/table/style/css'
import { ElTag } from 'element-plus/es/components/tag/index'
import 'element-plus/es/components/tag/style/css'
import { ElTooltip } from 'element-plus/es/components/tooltip/index'
import 'element-plus/es/components/tooltip/style/css'
import { ElUpload } from 'element-plus/es/components/upload/index'
import 'element-plus/es/components/upload/style/css'

import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
import './styles/theme.css'

const app = createApp(App)

const components = [
  ElAlert, ElButton, ElCard, ElCol, ElConfigProvider, ElAside, ElContainer, ElFooter, ElHeader,
  ElMain, ElDatePicker, ElDescriptions, ElDescriptionsItem, ElDialog, ElEmpty, ElForm, ElFormItem,
  ElIcon, ElInput, ElInputNumber, ElMenu, ElMenuItem, ElPageHeader, ElPagination, ElProgress,
  ElRadio, ElRadioButton, ElRadioGroup, ElRow, ElSegmented, ElOption, ElSelect, ElStep, ElSteps,
  ElSwitch, ElTabPane, ElTabs, ElTable, ElTableColumn, ElTag, ElTooltip, ElUpload
]
components.forEach((c) => app.use(c))

// v-loading 指令
app.directive('loading', ElLoading.directive)

// 全局注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(router)
app.mount('#app')
