import { type Component, Show, onMount } from 'solid-js'
import { Router, Route, Navigate } from '@solidjs/router'
import { Layout } from './components/Layout'
import { Login, Register, Dashboard, Olympiads, OlympiadNew, OlympiadDetail, Venues, VenueNew, Participants, ParticipantNew, ParticipantImport, Grading, Appeals, RoundDetail, ParticipantLogin, ParticipantDashboard, OnlineTestEditor, OnlineTestResults, ParticipantTest } from './pages'
import { authStore } from './stores/auth'
import { participantStore } from './stores/participant'
import { authApi } from './api'

const ProtectedRoute: Component<{ component: Component }> = (props) => {
  const { isAuthenticated } = authStore

  return (
    <Show when={isAuthenticated()} fallback={<Navigate href="/login" />}>
      <Layout>
        <props.component />
      </Layout>
    </Show>
  )
}

const ProtectedParticipantRoute: Component<{ component: Component }> = (props) => {
  const { isAuthenticated } = participantStore

  return (
    <Show when={isAuthenticated()} fallback={<Navigate href="/participant/login" />}>
      <props.component />
    </Show>
  )
}

const App: Component = () => {
  const { token, setUser, logout } = authStore

  onMount(async () => {
    // Check staff auth
    if (token()) {
      try {
        const profile = await authApi.getProfile()
        setUser(profile)
      } catch {
        logout()
      }
    }

    // Check participant auth
    const participantToken = participantStore.token()
    if (participantToken) {
      try {
        const profile = await authApi.getParticipantProfile()
        participantStore.setParticipant(profile)
      } catch {
        participantStore.logout()
      }
    }
  })

  return (
    <Router>
      {/* Staff routes */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/olympiads" component={() => <ProtectedRoute component={Olympiads} />} />
      <Route path="/olympiads/new" component={() => <ProtectedRoute component={OlympiadNew} />} />
      <Route path="/olympiads/:id" component={() => <ProtectedRoute component={OlympiadDetail} />} />
      <Route path="/venues" component={() => <ProtectedRoute component={Venues} />} />
      <Route path="/venues/new" component={() => <ProtectedRoute component={VenueNew} />} />
      <Route path="/venues/:id" component={() => <ProtectedRoute component={Venues} />} />
      <Route path="/participants" component={() => <ProtectedRoute component={Participants} />} />
      <Route path="/participants/new" component={() => <ProtectedRoute component={ParticipantNew} />} />
      <Route path="/participants/import" component={() => <ProtectedRoute component={ParticipantImport} />} />
      <Route path="/participants/:id" component={() => <ProtectedRoute component={Participants} />} />
      <Route path="/rounds/:id" component={() => <ProtectedRoute component={RoundDetail} />} />
      <Route path="/grading" component={() => <ProtectedRoute component={Grading} />} />
      <Route path="/appeals" component={() => <ProtectedRoute component={Appeals} />} />
      <Route path="/online-tests/:roundId/edit" component={() => <ProtectedRoute component={OnlineTestEditor} />} />
      <Route path="/online-tests/:roundId/results" component={() => <ProtectedRoute component={OnlineTestResults} />} />

      {/* Participant routes */}
      <Route path="/participant/login" component={ParticipantLogin} />
      <Route path="/participant" component={() => <ProtectedParticipantRoute component={ParticipantDashboard} />} />
      <Route path="/participant/test/:roundId" component={() => <ProtectedParticipantRoute component={ParticipantTest} />} />
    </Router>
  )
}

export default App
