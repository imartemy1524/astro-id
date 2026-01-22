import { api } from './client'

export interface Olympiad {
  id: string
  name: string
  startDate: string
  endDate: string
  createdAt: string
  rounds?: Round[]
  venues?: VenueSummary[]
  _count?: {
    rounds: number
    venues: number
  }
}

export interface VenueSummary {
  id: string
  name: string
  organizer?: {
    id: string
    firstName: string
    lastName: string
  }
  _count?: {
    participants: number
  }
}

export interface Round {
  id: string
  olympiadId: string
  name: string
  type: 'WRITTEN' | 'ONLINE'
  startTime: string
  endTime?: string
  tasks?: Task[]
  olympiad?: {
    id: string
    name: string
  }
  _count?: {
    tasks: number
    submissions: number
  }
}

export interface Task {
  id: string
  roundId: string
  number: number
  title?: string
  maxScore: number
  criteria?: Record<string, number>
}

export interface CreateOlympiadRequest {
  name: string
  startDate: string
  endDate: string
}

export interface CreateRoundRequest {
  name: string
  type: 'WRITTEN' | 'ONLINE'
  startTime: string
  endTime?: string
}

export interface CreateTaskRequest {
  number: number
  title?: string
  maxScore: number
  criteria?: Record<string, number>
}

export const olympiadsApi = {
  list: () => api.get<Olympiad[]>('/olympiads'),
  get: (id: string) => api.get<Olympiad>(`/olympiads/${id}`),
  create: (data: CreateOlympiadRequest) => api.post<Olympiad>('/olympiads', data),
  update: (id: string, data: Partial<CreateOlympiadRequest>) => api.put<Olympiad>(`/olympiads/${id}`, data),
  delete: (id: string) => api.delete(`/olympiads/${id}`),
  getStats: (id: string) => api.get<{ venues: number; participants: number; submissions: number; reviews: number }>(`/olympiads/${id}/stats`),

  // Rounds
  getRounds: (olympiadId: string) => api.get<Round[]>(`/olympiads/${olympiadId}/rounds`),
  createRound: (olympiadId: string, data: CreateRoundRequest) => api.post<Round>(`/olympiads/${olympiadId}/rounds`, data),
  getRound: (roundId: string) => api.get<Round>(`/olympiads/rounds/${roundId}`),
  deleteRound: (roundId: string) => api.delete(`/olympiads/rounds/${roundId}`),

  // Tasks
  getTasks: (roundId: string) => api.get<Task[]>(`/olympiads/rounds/${roundId}/tasks`),
  createTask: (roundId: string, data: CreateTaskRequest) => api.post<Task>(`/olympiads/rounds/${roundId}/tasks`, data),
  deleteTask: (taskId: string) => api.delete(`/olympiads/tasks/${taskId}`),
}
