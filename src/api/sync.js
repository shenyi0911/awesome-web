import request from '../utils/request'

// 离线版一键同步：拉取中心版快照并覆盖本地数据。
// 同步可能包含大量文件下载，单独放宽超时（默认 10 分钟）。
export function pullSync() {
  return request({
    url: '/sync/pull',
    method: 'post',
    timeout: 600000
  })
}
