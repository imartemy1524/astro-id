import { type Component, Show, onMount } from 'solid-js'
import { Router, Route, Navigate } from '@solidjs/router'
import { Layout } from './components/Layout'
import { Login, Register, Dashboard, Olympiads, OlympiadNew, OlympiadDetail, Venues, VenueNew, Participants, ParticipantNew, ParticipantImport, Grading, Appeals, RoundDetail } from './pages'
import { authStore } from './stores/auth'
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

const App: Component = () => {
  const { token, setUser, logout } = authStore

  onMount(async () => {
    if (token()) {
      try {
        const profile = await authApi.getProfile()
        setUser(profile)
      } catch {
        logout()
      }
    }
  })

  return (
    <Router>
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
    </Router>
  )
}

export default App
