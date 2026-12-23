export interface ApiResponse<T> {
  status: 'OK' | 'ERR'
  data?: T
  message?: string
}
