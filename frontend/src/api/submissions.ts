import { api } from './client'

export type SubmissionStatus = 'PENDING' | 'UNDER_REVIEW' | 'REVIEWED' | 'APPEALED' | 'FINALIZED'

export interface Submission {
  id: string
  participantId: string
  taskId: string
  roundId: string
  fileUrl?: string
  pageCount?: number
  status: SubmissionStatus
  finalScore?: number
  participant?: {
    id: string
    firstName: string
    lastName: string
    grade: number
    venue?: { name: string }
  }
  task?: {
    id: string
    number: number
    title?: string
    maxScore: number
    criteria?: Record<string, number>
  }
  reviews?: {
    id: string
    score: number
    comment?: string
    isArbitration: boolean
    jury: {
      id: string
      firstName: string
      lastName: string
    }
  }[]
}

export interface CreateSubmissionRequest {
  participantId: string
  taskId: string
  roundId: string
  fileUrl?: string
  pageCount?: number
}

export const submissionsApi = {
  list: (params?: { roundId?: string; taskId?: string; status?: SubmissionStatus }) =>
    api.get<Submission[]>('/submissions', params),
  get: (id: string) => api.get<Submission>(`/submissions/${id}`),
  create: (data: CreateSubmissionRequest) => api.post<Submission>('/submissions', data),
  updateStatus: (id: string, status: SubmissionStatus) => api.put<Submission>(`/submissions/${id}/status`, { status }),
  updateFile: (id: string, fileUrl: string, pageCount?: number) =>
    api.put<Submission>(`/submissions/${id}/file`, { fileUrl, pageCount }),
  finalize: (id: string, finalScore: number) => api.put<Submission>(`/submissions/${id}/finalize`, { finalScore }),
  getForGrading: (roundId: string) => api.get<Submission[]>(`/submissions/for-grading/${roundId}`),
  getNeedingReconciliation: (roundId: string) => api.get<Submission[]>(`/submissions/reconciliation/${roundId}`),
}
