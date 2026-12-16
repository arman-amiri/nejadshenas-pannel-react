export interface PanelUserSummary {
  id: number
  mobile: string
  name: string
  family: string
  status: string
  blockedUntil: string | null
  blockReason: string | null
  chatEnabled: boolean
  chatAccessReason: string | null
  canCreateAd: boolean
  adCreationReason: string | null
}

export interface BanPanelUserPayload {
  blockedUntil: string
  reason: string
}

export interface BanPanelUserResponse {
  statusCode: number
  message: string
  data: PanelUserSummary
}

export interface UpdatePanelUserChatAccessPayload {
  enabled: boolean
  reason?: string | null
}

export interface UpdatePanelUserChatAccessResponse {
  statusCode: number
  message: string
  data: PanelUserSummary
}

export interface UpdatePanelUserAdCreationPayload {
  enabled: boolean
  reason?: string | null
}

export interface UpdatePanelUserAdCreationResponse {
  statusCode: number
  message: string
  data: PanelUserSummary
}

export interface PanelUserListFilters {
  id?: number
  mobile?: string
  name?: string
  family?: string
  status?: string
  chatEnabled?: boolean
  canCreateAd?: boolean
}

export interface PanelUserListResponse {
  statusCode: number
  message: string
  data: {
    items: PanelUserSummary[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}
