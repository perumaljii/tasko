import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/api'
import { apiClient } from './apiClient'
import { endpoints } from './endpoints'

export const authService = {
  async register(payload: RegisterRequest) {
    const { data } = await apiClient.post<AuthResponse>(endpoints.auth.register, payload)
    return data
  },

  async login(payload: LoginRequest) {
    const { data } = await apiClient.post<AuthResponse>(endpoints.auth.login, payload)
    return data
  },

  async logout() {
    await apiClient.post(endpoints.auth.logout)
  },
}
