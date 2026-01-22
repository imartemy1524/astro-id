import { type Component, createSignal } from 'solid-js'
import { A, useNavigate } from '@solidjs/router'
import { authApi } from '../api'
import { authStore } from '../stores/auth'

export const Login: Component = () => {
  const navigate = useNavigate()
  const [email, setEmail] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authApi.login({ email: email(), password: password() })
      // Save token first so getProfile can use it
      localStorage.setItem('token', response.accessToken)
      const profile = await authApi.getProfile()
      authStore.login(response.accessToken, profile)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">astroID</h1>
        <p class="text-gray-500 mb-6">Sign in to continue</p>

        {error() && (
          <div class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error()}
          </div>
        )}

        <form onSubmit={handleSubmit} class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email()}
              onInput={(e) => setEmail(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            {loading() ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <A href="/register" class="text-indigo-600 hover:text-indigo-700 font-medium">
            Create one
          </A>
        </p>

        <p class="mt-2 text-center text-sm text-gray-500">
          Participant?{' '}
          <A href="/participant/login" class="text-indigo-600 hover:text-indigo-700 font-medium">
            Participant Login
          </A>
        </p>
      </div>
    </div>
  )
}
