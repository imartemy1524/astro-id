import { api } from './client'

export type AppealStatus = 'PENDING' | 'UNDER_REVIEW' | 'ACCEPTED' | 'REJECTED'

export interface Appeal {
  id: string
  submissionId: string
  participantId: string
  reason: string
  status: AppealStatus
  resolution?: string
  scoreBefore?: number
  scoreAfter?: number
  createdAt: string
  participant?: {
    id: string
    firstName: string
    lastName: string
    grade: number
  }
  submission?: {
    id: string
    task?: {
      id: string
      number: number
      title?: string
      maxScore: number
    }
    round?: {
      id: string
      name: string
    }
    reviews?: {
      id: string
      score: number
      jury: {
        id: string
        firstName: string
        lastName: string
      }
    }[]
  }
}

export interface CreateAppealRequest {
  submissionId: string
  reason: string
}

export interface ResolveAppealRequest {
  status: AppealStatus
  resolution?: string
  newScore?: number
}

export const appealsApi = {
  list: (params?: { olympiadId?: string; status?: AppealStatus }) =>
    api.get<Appeal[]>('/appeals', params),
  get: (id: string) => api.get<Appeal>(`/appeals/${id}`),
  create: (data: CreateAppealRequest) => api.post<Appeal>('/appeals', data),
  resolve: (id: string, data: ResolveAppealRequest) => api.put<Appeal>(`/appeals/${id}/resolve`, data),
}
