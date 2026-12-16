import { axiosClient } from '../api/axiosClient'
import type {
  BanPanelUserPayload,
  BanPanelUserResponse,
  PanelUserListFilters,
  PanelUserListResponse,
  UpdatePanelUserAdCreationPayload,
  UpdatePanelUserAdCreationResponse,
  UpdatePanelUserChatAccessPayload,
  UpdatePanelUserChatAccessResponse,
} from '../types/panelUser'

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

export async function banPanelUser(
  userId: number,
  payload: BanPanelUserPayload,
): Promise<BanPanelUserResponse> {
  const response = await axiosClient.post<BanPanelUserResponse>(
    `/panel/users/${userId}/ban`,
    payload,
  )
  return response.data
}

export async function unbanPanelUser(userId: number): Promise<BanPanelUserResponse> {
  const response = await axiosClient.delete<BanPanelUserResponse>(
    `/panel/users/${userId}/ban`,
  )
  return response.data
}

export async function updatePanelUserChatAccess(
  userId: number,
  payload: UpdatePanelUserChatAccessPayload,
): Promise<UpdatePanelUserChatAccessResponse> {
  const response = await axiosClient.post<UpdatePanelUserChatAccessResponse>(
    `/panel/users/${userId}/chat-access`,
    payload,
  )
  return response.data
}

export async function updatePanelUserAdCreation(
  userId: number,
  payload: UpdatePanelUserAdCreationPayload,
): Promise<UpdatePanelUserAdCreationResponse> {
  const response = await axiosClient.post<UpdatePanelUserAdCreationResponse>(
    `/panel/users/${userId}/ad-creation`,
    payload,
  )
  return response.data
}
