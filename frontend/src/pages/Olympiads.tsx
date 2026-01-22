import { type Component, createResource, Show, For } from 'solid-js'
import { A } from '@solidjs/router'
import { olympiadsApi } from '../api'
import { authStore } from '../stores/auth'

export const Olympiads: Component = () => {
  const { user } = authStore
  const [olympiads, { refetch }] = createResource(() => olympiadsApi.list())

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this olympiad?')) {
      await olympiadsApi.delete(id)
      refetch()
    }
  }

  return (
    <div>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Olympiads</h1>
        <Show when={user()?.role === 'ADMIN'}>
          <A href="/olympiads/new" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
            Create Olympiad
          </A>
        </Show>
      </div>

      <Show when={olympiads.loading}>
        <div class="text-center py-12 text-gray-500">Loading...</div>
      </Show>

      <Show when={!olympiads.loading && olympiads()?.length === 0}>
        <div class="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p class="text-gray-500">No olympiads found</p>
        </div>
      </Show>

      <div class="grid gap-4">
        <For each={olympiads()}>
          {(olympiad) => (
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div class="flex justify-between items-start">
                <div>
                  <A href={`/olympiads/${olympiad.id}`} class="text-lg font-semibold text-gray-900 hover:text-indigo-600">
                    {olympiad.name}
                  </A>
                  <p class="text-sm text-gray-500 mt-1">
                    {new Date(olympiad.startDate).toLocaleDateString()} - {new Date(olympiad.endDate).toLocaleDateString()}
                  </p>
                </div>
                <div class="flex gap-2">
                  <span class="px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                    {olympiad._count?.rounds || 0} rounds
                  </span>
                  <span class="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                    {olympiad._count?.venues || 0} venues
                  </span>
                </div>
              </div>
              <Show when={user()?.role === 'ADMIN'}>
                <div class="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                  <A href={`/olympiads/${olympiad.id}/edit`} class="text-sm text-gray-600 hover:text-gray-900">
                    Edit
                  </A>
                  <button onClick={() => handleDelete(olympiad.id)} class="text-sm text-red-600 hover:text-red-900">
                    Delete
                  </button>
                </div>
              </Show>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}
