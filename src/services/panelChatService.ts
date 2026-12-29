import { axiosClient } from '../api/axiosClient'
import type {
  PanelChatFilters,
  PanelChatMessagesResponse,
  PanelChatsResponse,
} from '../types/panelChat'

export async function getPanelChats(
  page: number,
  limit: number,
  filters: PanelChatFilters,
  signal?: AbortSignal,
): Promise<PanelChatsResponse> {
  const response = await axiosClient.get<PanelChatsResponse>(
    '/panel/chats/active-pvs',
    { params: { page, limit, ...filters }, signal },
  )
  return response.data
}

export async function getPanelChatMessages(
  chatId: string,
  page: number,
  limit: number,
  dates: Pick<PanelChatFilters, 'fromDate' | 'toDate'>,
  signal?: AbortSignal,
): Promise<PanelChatMessagesResponse> {
  const response = await axiosClient.get<PanelChatMessagesResponse>(
    `/panel/chats/${encodeURIComponent(chatId)}/messages`,
    { params: { page, limit, ...dates }, signal },
  )
  return response.data
}
