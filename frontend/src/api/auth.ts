import { api } from './client'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'ORGANIZER' | 'JURY'
}

export interface AuthResponse {
  accessToken: string
  user: {
    id: string
    email: string
    role: string
  }
}

export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'ORGANIZER' | 'JURY'
  createdAt: string
}

export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data),
  getProfile: () => api.get<UserProfile>('/auth/profile'),
}
