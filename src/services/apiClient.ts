import type { ApiResponse } from '@/types/api'

const API_URL = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init)
  const body: ApiResponse<T> | null = await res.json().catch(() => null)

  if (!res.ok || !body || body.status === 'ERR') {
    throw new ApiError(body?.message ?? '', res.status)
  }

  return body.data as T
}

export const apiGet = <T>(path: string) => request<T>(path)

export const apiPost = <T>(path: string, payload: unknown) =>
  request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
