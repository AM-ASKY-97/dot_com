import type { User } from '../../types'

export interface LoginValues {
  email: string
  password: string
}

export interface RegisterValues {
  name: string
  email: string
  phone: string
  password: string
  password_confirmation: string
}

export interface AuthResult {
  user: User
  token: string
  token_type: 'Bearer'
}
