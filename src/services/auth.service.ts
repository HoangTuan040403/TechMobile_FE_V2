import { apiGet, apiPost } from './apiClient'
import type { RegisterData, RegisterPayload } from '@/types/auth'

export const authService = {
  register: (payload: RegisterPayload) =>
    apiPost<RegisterData>('/api/auth/register', payload),

  verifyEmail: (token: string) =>
    apiGet<void>(`/api/auth/verify-email?token=${encodeURIComponent(token)}`),

  resendVerifyEmail: (email: string) =>
    apiPost<void>('/api/auth/resend-verify-email', { email }),
}
