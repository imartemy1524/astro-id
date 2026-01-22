import { type Component, type JSX, Show } from 'solid-js'
import { A, useNavigate } from '@solidjs/router'
import { authStore } from '../stores/auth'

interface LayoutProps {
  children: JSX.Element
}

export const Layout: Component<LayoutProps> = (props) => {
  const navigate = useNavigate()
  const { user, logout, isAuthenticated } = authStore

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <A href="/" class="text-xl font-bold text-indigo-600">astroID</A>
              <Show when={isAuthenticated()}>
                <div class="ml-10 flex space-x-4">
                  <A href="/olympiads" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    Olympiads
                  </A>
                  <Show when={user()?.role === 'ADMIN' || user()?.role === 'ORGANIZER'}>
                    <A href="/venues" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                      Venues
                    </A>
                    <A href="/participants" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                      Participants
                    </A>
                  </Show>
                  <Show when={user()?.role === 'JURY'}>
                    <A href="/grading" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                      Grading
                    </A>
                  </Show>
                  <Show when={user()?.role === 'ADMIN' || user()?.role === 'JURY'}>
                    <A href="/appeals" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                      Appeals
                    </A>
                  </Show>
                </div>
              </Show>
            </div>
            <div class="flex items-center">
              <Show when={isAuthenticated()} fallback={
                <A href="/login" class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  Login
                </A>
              }>
                <span class="text-sm text-gray-600 mr-4">
                  {user()?.firstName} {user()?.lastName}
                  <span class="ml-2 px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                    {user()?.role}
                  </span>
                </span>
                <button
                  onClick={handleLogout}
                  class="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </Show>
            </div>
          </div>
        </div>
      </nav>
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {props.children}
      </main>
    </div>
  )
}
