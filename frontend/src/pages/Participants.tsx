import { type Component, createResource, Show, For } from 'solid-js'
import { A, useSearchParams } from '@solidjs/router'
import { participantsApi } from '../api'
import { authStore } from '../stores/auth'

export const Participants: Component = () => {
  const { user } = authStore
  const [searchParams] = useSearchParams()
  const venueId = typeof searchParams.venueId === 'string' ? searchParams.venueId : undefined
  const olympiadId = typeof searchParams.olympiadId === 'string' ? searchParams.olympiadId : undefined
  const [participants, { refetch }] = createResource(() =>
    participantsApi.list({ venueId, olympiadId })
  )

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this participant?')) {
      await participantsApi.delete(id)
      refetch()
    }
  }

  return (
    <div>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Participants</h1>
        <Show when={user()?.role === 'ADMIN' || user()?.role === 'ORGANIZER'}>
          <div class="flex gap-2">
            <A href="/participants/import" class="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium">
              Bulk Import
            </A>
            <A href="/participants/new" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
              Add Participant
            </A>
          </div>
        </Show>
      </div>

      <Show when={participants.loading}>
        <div class="text-center py-12 text-gray-500">Loading...</div>
      </Show>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Login</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submissions</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <For each={participants()} fallback={
              <tr><td colspan="6" class="px-6 py-12 text-center text-gray-500">No participants found</td></tr>
            }>
              {(participant) => (
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <A href={`/participants/${participant.id}`} class="text-indigo-600 hover:text-indigo-900 font-medium">
                      {participant.lastName} {participant.firstName}
                    </A>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {participant.grade}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {participant.venue?.name}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                    {participant.login}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {participant._count?.submissions || 0}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button onClick={() => handleDelete(participant.id)} class="text-red-600 hover:text-red-900">
                      Delete
                    </button>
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
