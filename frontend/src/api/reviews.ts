import { api } from './client'

export interface Review {
  id: string
  submissionId: string
  juryId: string
  score: number
  comment?: string
  isArbitration: boolean
  createdAt: string
  jury?: {
    id: string
    firstName: string
    lastName: string
  }
  submission?: {
    id: string
    participant?: {
      id: string
      firstName: string
      lastName: string
      grade: number
    }
    task?: {
      id: string
      number: number
      title?: string
    }
  }
}

export interface CreateReviewRequest {
  submissionId: string
  score: number
  comment?: string
  isArbitration?: boolean
}

export interface JuryStats {
  total: number
  today: number
}

export const reviewsApi = {
  create: (data: CreateReviewRequest) => api.post<Review>('/reviews', data),
  getBySubmission: (submissionId: string) => api.get<Review[]>(`/reviews/submission/${submissionId}`),
  getMy: (roundId?: string) => api.get<Review[]>('/reviews/my', roundId ? { roundId } : undefined),
  getMyStats: (olympiadId?: string) => api.get<JuryStats>('/reviews/my/stats', olympiadId ? { olympiadId } : undefined),
  update: (id: string, score: number, comment?: string) => api.put<Review>(`/reviews/${id}`, { score, comment }),
}
