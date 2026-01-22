import { type Component, createResource, Show, For } from 'solid-js'
import { A, useSearchParams } from '@solidjs/router'
import { venuesApi } from '../api'
import { authStore } from '../stores/auth'

export const Venues: Component = () => {
  const { user } = authStore
  const [searchParams] = useSearchParams()
  const olympiadId = typeof searchParams.olympiadId === 'string' ? searchParams.olympiadId : undefined
  const [venues, { refetch }] = createResource(() => venuesApi.list(olympiadId))

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this venue?')) {
      await venuesApi.delete(id)
      refetch()
    }
  }

  return (
    <div>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Venues</h1>
        <Show when={user()?.role === 'ADMIN'}>
          <A href="/venues/new" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
            Add Venue
          </A>
        </Show>
      </div>

      <Show when={venues.loading}>
        <div class="text-center py-12 text-gray-500">Loading...</div>
      </Show>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Olympiad</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organizer</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participants</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <For each={venues()} fallback={
              <tr><td colspan="5" class="px-6 py-12 text-center text-gray-500">No venues found</td></tr>
            }>
              {(venue) => (
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <A href={`/venues/${venue.id}`} class="text-indigo-600 hover:text-indigo-900 font-medium">
                      {venue.name}
                    </A>
                    <p class="text-xs text-gray-500">{venue.timezone}</p>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {venue.olympiad?.name}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {venue.organizer?.firstName} {venue.organizer?.lastName}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {venue._count?.participants || 0}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <Show when={user()?.role === 'ADMIN'}>
                      <button onClick={() => handleDelete(venue.id)} class="text-red-600 hover:text-red-900">
                        Delete
                      </button>
                    </Show>
                  </td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  )
}
