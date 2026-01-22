import { api } from './client'

export interface Participant {
  id: string
  venueId: string
  firstName: string
  lastName: string
  middleName?: string
  grade: number
  school?: string
  login: string
  venue?: {
    id: string
    name: string
    olympiadId: string
  }
  _count?: {
    submissions: number
  }
}

export interface CreateParticipantRequest {
  venueId: string
  firstName: string
  lastName: string
  middleName?: string
  grade: number
  school?: string
}

export interface BulkImportRequest {
  venueId: string
  participants: {
    firstName: string
    lastName: string
    middleName?: string
    grade: number
    school?: string
  }[]
}

export interface BulkImportResponse {
  imported: number
  credentials: {
    id: string
    firstName: string
    lastName: string
    grade: number
    login: string
    password: string
  }[]
}

export const participantsApi = {
  list: (params?: { venueId?: string; olympiadId?: string }) =>
    api.get<Participant[]>('/participants', params),
  get: (id: string) => api.get<Participant>(`/participants/${id}`),
  create: (data: CreateParticipantRequest) => api.post<Participant & { generatedPassword: string }>('/participants', data),
  bulkImport: (venueId: string, participants: BulkImportRequest['participants']) =>
    api.post<BulkImportResponse>('/participants/bulk-import', { venueId, participants }),
  delete: (id: string) => api.delete(`/participants/${id}`),
  resetPassword: (id: string) => api.post<{ password: string }>(`/participants/${id}/reset-password`),
  getCredentials: (venueId: string) => api.get<{ firstName: string; lastName: string; grade: number; login: string }[]>(`/participants/venue/${venueId}/credentials`),
}
