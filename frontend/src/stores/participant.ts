import { createSignal, createRoot } from 'solid-js'

export interface Participant {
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

function createParticipantStore() {
  const [participant, setParticipant] = createSignal<Participant | null>(null)
  const [token, setToken] = createSignal<string | null>(
    localStorage.getItem('participantToken'),
  )

  const login = (accessToken: string, participantData: Participant) => {
    localStorage.setItem('participantToken', accessToken)
    setToken(accessToken)
    setParticipant(participantData)
  }

  const logout = () => {
    localStorage.removeItem('participantToken')
    setToken(null)
    setParticipant(null)
  }

  const isAuthenticated = () => !!token()

  return { participant, token, login, logout, isAuthenticated, setParticipant }
}

export const participantStore = createRoot(createParticipantStore)
