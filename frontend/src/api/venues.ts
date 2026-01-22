import { api } from './client'

export interface Venue {
  id: string
  olympiadId: string
  name: string
  address?: string
  timezone: string
  organizerId: string
  organizer?: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
  olympiad?: {
    id: string
    name: string
  }
  _count?: {
    participants: number
  }
}

export interface CreateVenueRequest {
  olympiadId: string
  name: string
  address?: string
  timezone?: string
  organizerId?: string
}

export const venuesApi = {
  list: (olympiadId?: string) => api.get<Venue[]>('/venues', olympiadId ? { olympiadId } : undefined),
  get: (id: string) => api.get<Venue>(`/venues/${id}`),
  getMy: () => api.get<Venue[]>('/venues/my'),
  create: (data: CreateVenueRequest) => api.post<Venue>('/venues', data),
  update: (id: string, data: Partial<CreateVenueRequest>) => api.put<Venue>(`/venues/${id}`, data),
  delete: (id: string) => api.delete(`/venues/${id}`),
}
