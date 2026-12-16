import { axiosClient } from '../api/axiosClient'
import type { PanelUserListFilters, PanelUserListResponse } from '../types/panelUser'

export async function getPanelUsers(
  page = 1,
  limit = 20,
  filters: PanelUserListFilters = {},
  signal?: AbortSignal,
): Promise<PanelUserListResponse> {
  const response = await axiosClient.get<PanelUserListResponse>('/panel/users', {
    params: { page, limit, ...filters },
    signal,
  })
  return response.data
}
