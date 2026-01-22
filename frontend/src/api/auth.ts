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

export interface ParticipantLoginRequest {
  login: string
  password: string
}

export interface ParticipantAuthResponse {
  accessToken: string
  participant: {
    id: string
    login: string
    firstName: string
    lastName: string
    venue: {
      id: string
      name: string
      olympiadId: string
      olympiad: { id: string; name: string }
    }
  }
}

export interface ParticipantProfile {
  id: string
  login: string
  firstName: string
  lastName: string
  middleName: string | null
  grade: number
  school: string
  venue: {
    id: string
    name: string
    olympiad: { id: string; name: string }
  }
}

export interface ParticipantResult {
  id: string
  task: { id: string; number: number; title: string; maxScore: number }
  round: { id: string; name: string; type: string; olympiad: { id: string; name: string } }
  status: string
  finalScore: number | null
  reviewCount: number
  averageScore: number | null
}

export interface ParticipantAppeal {
  id: string
  reason: string
  status: string
  resolution: string | null
  scoreBefore: number | null
  scoreAfter: number | null
  createdAt: string
  submission: {
    id: string
    task: { id: string; number: number; title: string }
    round: { id: string; name: string }
  }
}

export interface OnlineRound {
  id: string
  name: string
  startTime: string
  endTime: string | null
  questionCount: number
  durationMinutes: number | null
  isActive: boolean
  attempt: {
    id: string
    status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | 'PUBLISHED'
    startedAt: string
    submittedAt: string | null
    totalScore: number | null
    maxPossibleScore: number
  } | null
}

export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data),
  getProfile: () => api.get<UserProfile>('/auth/profile'),

  // Participant methods (use participant token)
  participantLogin: (data: ParticipantLoginRequest) =>
    api.post<ParticipantAuthResponse>('/auth/participant/login', data),
  getParticipantProfile: () =>
    api.participantGet<ParticipantProfile>('/auth/participant/profile'),
  getParticipantResults: () =>
    api.participantGet<ParticipantResult[]>('/participants/me/results'),
  getParticipantAppeals: () =>
    api.participantGet<ParticipantAppeal[]>('/participants/me/appeals'),
  createAppeal: (data: { submissionId: string; reason: string }) =>
    api.participantPost<ParticipantAppeal>('/appeals', data),
  getOnlineRounds: () =>
    api.participantGet<OnlineRound[]>('/participants/me/online-rounds'),
}
