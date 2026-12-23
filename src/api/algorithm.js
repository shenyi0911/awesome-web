import request from '../utils/request'

// 算法注册模块接口
export function listAlgorithms(params) {
  return request({ url: '/algorithms/getByList', method: 'get', params, paramsSerializer: { indexes: null } })
}

export function getAlgorithm(id) {
  return request({ url: `/algorithms/getByID/${id}`, method: 'get' })
}

export function getAlgorithmByCode(code, config = {}) {
  return request({ url: `/algorithms/getByCode/${code}`, method: 'get', ...config })
}

export function createAlgorithm(data, config = {}) {
  return request({ url: '/algorithms/register', method: 'post', data, ...config })
}

export function updateAlgorithm(id, data) {
  return request({ url: '/algorithms/update', method: 'post', data: { ...data, id } })
}

export function deleteAlgorithm(id) {
  return request({ url: '/algorithms/delete', method: 'post', data: { id } })
}
