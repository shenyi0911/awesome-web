import { getAlgorithmByCode } from './algorithm'
import { getAlgorithmInfo } from './info'

// Platform services presented as model assets in the console.
const services = { 'filternet-256hz': '滤波' }
export const deployedModelCodes = Object.keys(services)

export async function getDeployedModel(code) {
  if (!deployedModelCodes.includes(code)) return null
  const service = await getAlgorithmByCode(code, { silent: true })
  const { versions = [] } = await getAlgorithmInfo(service.id, { silent: true })
  const latest = versions[0]
  return {
    ...service,
    category: services[code],
    deployed: true,
    latestVersion: latest?.version,
    latestVersionStatus: latest?.status,
    versions
  }
}

export async function listDeployedModels() {
  const results = await Promise.allSettled(deployedModelCodes.map(getDeployedModel))
  return results.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : [])
}
