export type ChatMessageType = 'text' | 'image' | 'video' | 'audio' | 'file'

export interface PanelChatUser {
  id: number
  mobile: string
  name: string
  family: string
  status?: string
}

export interface PanelChat {
  id: string
  users: string[]
  sender: {
    id: string
    name: string
    family: string
  }
  receiver: {
    id: string
    name: string
    family: string
  }
  adShortLink: string
  ad: {
    title: string
    image: string | null
  }
  adOwner: PanelChatUser | null
  userDetails: PanelChatUser[]
  onlineUserIds?: string[]
  lastMessage?: {
    type?: ChatMessageType
    text?: string | null
    mediaUrl?: string | null
    senderId?: string
    createdAt?: string
  } | null
  createdAt: string
  updatedAt: string
}

export interface PanelChatMessage {
  id: string
  pvId: string
  senderId: string
  sender: PanelChatUser | null
  type: ChatMessageType
  content: {
    text?: string
    media?: {
      url: string
      thumbnail?: string
      size?: number
      format?: string
    }
  }
  repliedTo?: {
    messageId: string
    content: string
    senderId: string
  }
  isEdited: boolean
  editedAt?: string
  deletedByUserAt?: string
  sentAt: string
  createdAt: string
  updatedAt: string
}

export interface PanelChatsResponse {
  statusCode: number
  message: string
  data: {
    items: PanelChat[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface PanelChatMessagesResponse {
  statusCode: number
  message: string
  data: {
    pv: PanelChat
    items: PanelChatMessage[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface PanelChatFilters {
  chatId?: string
  userId?: number
  mobile?: string
  fromDate?: string
  toDate?: string
}
