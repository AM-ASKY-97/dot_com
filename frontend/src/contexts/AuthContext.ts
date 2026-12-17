import { createContext } from 'react'
import type { LoginValues, RegisterValues } from '../features/auth/types'
import type { User } from '../types'

export interface AuthContextValue {
  /** Null for a guest. */
  user: User | null
  /** Why a user who was logged in no longer is. */
  endedBy: 'logout' | 'expiry' | null
  login: (values: LoginValues) => Promise<void>
  register: (values: RegisterValues) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
