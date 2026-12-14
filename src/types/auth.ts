export interface LoginResponse {
  statusCode: number
  message: string
  data: {
    code: string
  }
}

export interface VerifyResponse {
  statusCode: number
  message: string
  data: {
    user: User
    accessToken: string
  }
}

export interface User {
  id: number
  mobile: string
  name: string
  family: string
  status?: string
  blockedUntil?: string | null
  blockReason?: string | null
  chatEnabled?: boolean
  chatAccessReason?: string | null
  canCreateAd?: boolean
  adCreationReason?: string | null
  roles: string[]
  permissions?: string[]
}

export interface CurrentUserResponse {
  statusCode: number
  message: string
  data: User
}
