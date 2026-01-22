import { type Component, createSignal } from 'solid-js'
import { A, useNavigate } from '@solidjs/router'
import { authApi } from '../api'
import { participantStore } from '../stores/participant'

export const ParticipantLogin: Component = () => {
  const navigate = useNavigate()
  const [login, setLogin] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authApi.participantLogin({
        login: login(),
        password: password(),
      })
      localStorage.setItem('participantToken', response.accessToken)
      const profile = await authApi.getParticipantProfile()
      participantStore.login(response.accessToken, profile)
      navigate('/participant')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div class="min-h-screen bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">astroID</h1>
        <p class="text-gray-500 mb-6">Participant Login</p>

        {error() && (
          <div class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error()}
          </div>
        )}

        <form onSubmit={handleSubmit} class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Login ID
            </label>
            <input
              type="text"
              value={login()}
              onInput={(e) => setLogin(e.currentTarget.value)}
              placeholder="e.g. struve25-001"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            {loading() ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-gray-500">
          Staff member?{' '}
          <A href="/login" class="text-cyan-600 hover:text-cyan-700 font-medium">
            Staff Login
          </A>
        </p>
      </div>
    </div>
  )
}
