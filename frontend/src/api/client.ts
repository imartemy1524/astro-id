const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

interface RequestOptions extends RequestInit {
  params?: Record<string, string | undefined>
  useParticipantToken?: boolean
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private getToken(): string | null {
    return localStorage.getItem('token')
  }

  private getParticipantToken(): string | null {
    return localStorage.getItem('participantToken')
  }

  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { params, useParticipantToken, ...fetchOptions } = options

    let url = `${this.baseUrl}${endpoint}`
    if (params) {
      const filteredParams = Object.entries(params)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, v as string])
      if (filteredParams.length > 0) {
        const searchParams = new URLSearchParams(filteredParams)
        url += `?${searchParams.toString()}`
      }
    }

    const token = useParticipantToken ? this.getParticipantToken() : this.getToken()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers as Record<string, string>),
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }))
      throw new Error(error.message || `API Error: ${response.status}`)
    }

    return response.json()
  }

  async get<T>(endpoint: string, params?: Record<string, string | undefined>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', params })
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  // Participant-specific methods
  async participantGet<T>(endpoint: string, params?: Record<string, string | undefined>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', params, useParticipantToken: true })
  }

  async participantPost<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      useParticipantToken: true,
    })
  }
}

export const api = new ApiClient(API_BASE_URL)
