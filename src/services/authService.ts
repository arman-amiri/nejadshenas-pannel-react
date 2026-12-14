import { axiosClient } from '../api/axiosClient'
import type { CurrentUserResponse, LoginResponse, User, VerifyResponse } from '../types/auth'

export async function login(mobile: string): Promise<LoginResponse> {
  const response = await axiosClient.post<LoginResponse>('/auth/login', { mobile })
  return response.data
}

export async function verifyCode(mobile: string, code: string): Promise<VerifyResponse> {
  const response = await axiosClient.post<VerifyResponse>('/auth/verify', { mobile, code })
  return response.data
}

export async function getCurrentUser(): Promise<User> {
  const response = await axiosClient.get<CurrentUserResponse>('/users/me')
  return response.data.data
}
