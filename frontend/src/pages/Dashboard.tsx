import { type Component, createResource, Show, For } from 'solid-js'
import { A } from '@solidjs/router'
import { olympiadsApi } from '../api'
import { authStore } from '../stores/auth'

export const Dashboard: Component = () => {
  const { user } = authStore
  const [olympiads] = createResource(() => olympiadsApi.list())

  return (
    <div>
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Welcome, {user()?.firstName}!</h1>
        <p class="text-gray-600">Olympiad Management Dashboard</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Show when={user()?.role === 'ADMIN'}>
          <A href="/olympiads/new" class="block p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div class="text-indigo-600 mb-2">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900">Create Olympiad</h3>
            <p class="text-sm text-gray-500">Set up a new olympiad</p>
          </A>
        </Show>

        <A href="/olympiads" class="block p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div class="text-purple-600 mb-2">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900">Olympiads</h3>
          <p class="text-sm text-gray-500">{olympiads()?.length || 0} total</p>
        </A>

        <Show when={user()?.role === 'JURY'}>
          <A href="/grading" class="block p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div class="text-green-600 mb-2">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900">Grading</h3>
            <p class="text-sm text-gray-500">Review submissions</p>
          </A>
        </Show>

        <Show when={user()?.role === 'ORGANIZER'}>
          <A href="/venues/my" class="block p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div class="text-orange-600 mb-2">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900">My Venues</h3>
            <p class="text-sm text-gray-500">Manage your venues</p>
          </A>
        </Show>
      </div>

      <Show when={olympiads()?.length}>
        <div class="mt-8">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Recent Olympiads</h2>
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venues</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rounds</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <For each={olympiads()?.slice(0, 5)}>
                  {(olympiad) => (
                    <tr class="hover:bg-gray-50">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <A href={`/olympiads/${olympiad.id}`} class="text-indigo-600 hover:text-indigo-900 font-medium">
                          {olympiad.name}
                        </A>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(olympiad.startDate).toLocaleDateString()} - {new Date(olympiad.endDate).toLocaleDateString()}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {olympiad._count?.venues || 0}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {olympiad._count?.rounds || 0}
                      </td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>
        </div>
      </Show>
    </div>
  )
}
