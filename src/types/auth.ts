export interface RegisterPayload {
  name: string
  email: string
  password: string
  phone?: string
}

export interface RegisterData {
  _id: string
  name: string
  email: string
}
