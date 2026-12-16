import { axiosClient } from '../api/axiosClient'
import type { PanelConfigResponse, UpdatePanelConfigPayload } from '../types/panelConfig'

export async function getPanelConfig(signal?: AbortSignal): Promise<PanelConfigResponse> {
  const response = await axiosClient.get<PanelConfigResponse>('/panel/config', { signal })
  return response.data
}

export async function updatePanelConfig(
  payload: UpdatePanelConfigPayload,
): Promise<PanelConfigResponse> {
  const response = await axiosClient.patch<PanelConfigResponse>('/panel/config', payload)
  return response.data
}