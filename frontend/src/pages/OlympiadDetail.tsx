import { type Component, createResource, Show, For, createSignal } from 'solid-js'
import { useParams, A } from '@solidjs/router'
import { olympiadsApi } from '../api'
import { authStore } from '../stores/auth'

export const OlympiadDetail: Component = () => {
  const params = useParams<{ id: string }>()
  const { user } = authStore
  const [olympiad, { refetch }] = createResource(() => olympiadsApi.get(params.id))
  const [stats] = createResource(() => olympiadsApi.getStats(params.id))
  const [showRoundForm, setShowRoundForm] = createSignal(false)
  const [roundName, setRoundName] = createSignal('')
  const [roundType, setRoundType] = createSignal<'WRITTEN' | 'ONLINE'>('WRITTEN')
  const [roundStart, setRoundStart] = createSignal('')

  const handleCreateRound = async (e: Event) => {
    e.preventDefault()
    await olympiadsApi.createRound(params.id, {
      name: roundName(),
      type: roundType(),
      startTime: roundStart(),
    })
    setShowRoundForm(false)
    setRoundName('')
    setRoundStart('')
    refetch()
  }

  return (
    <div>
      <Show when={olympiad()}>
        {(data) => (
          <>
            <div class="mb-6">
              <A href="/olympiads" class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">&larr; Back to Olympiads</A>
              <h1 class="text-2xl font-bold text-gray-900">{data().name}</h1>
              <p class="text-gray-500">
                {new Date(data().startDate).toLocaleDateString()} - {new Date(data().endDate).toLocaleDateString()}
              </p>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-indigo-600">{stats()?.venues || 0}</p>
                <p class="text-sm text-gray-500">Venues</p>
              </div>
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-purple-600">{stats()?.participants || 0}</p>
                <p class="text-sm text-gray-500">Participants</p>
              </div>
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-blue-600">{stats()?.submissions || 0}</p>
                <p class="text-sm text-gray-500">Submissions</p>
              </div>
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-green-600">{stats()?.reviews || 0}</p>
                <p class="text-sm text-gray-500">Reviews</p>
              </div>
            </div>

            <div class="grid md:grid-cols-2 gap-8">
              <div>
                <div class="flex justify-between items-center mb-4">
                  <h2 class="text-lg font-semibold text-gray-900">Rounds</h2>
                  <Show when={user()?.role === 'ADMIN'}>
                    <button
                      onClick={() => setShowRoundForm(!showRoundForm())}
                      class="text-sm text-indigo-600 hover:text-indigo-700"
                    >
                      + Add Round
                    </button>
                  </Show>
                </div>

                <Show when={showRoundForm()}>
                  <form onSubmit={handleCreateRound} class="bg-gray-50 rounded-lg p-4 mb-4 space-y-3">
                    <input
                      type="text"
                      placeholder="Round name"
                      value={roundName()}
                      onInput={(e) => setRoundName(e.currentTarget.value)}
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      required
                    />
                    <select
                      value={roundType()}
                      onChange={(e) => setRoundType(e.currentTarget.value as 'WRITTEN' | 'ONLINE')}
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="WRITTEN">Written</option>
                      <option value="ONLINE">Online</option>
                    </select>
                    <input
                      type="datetime-local"
                      value={roundStart()}
                      onInput={(e) => setRoundStart(e.currentTarget.value)}
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      required
                    />
                    <button type="submit" class="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm">
                      Create Round
                    </button>
                  </form>
                </Show>

                <div class="space-y-2">
                  <For each={data().rounds} fallback={<p class="text-gray-500 text-sm">No rounds yet</p>}>
                    {(round) => (
                      <A
                        href={`/rounds/${round.id}`}
                        class="block bg-white rounded-lg p-4 border border-gray-200 hover:border-indigo-300"
                      >
                        <div class="flex justify-between items-center">
                          <div>
                            <p class="font-medium text-gray-900">{round.name}</p>
                            <p class="text-xs text-gray-500">{new Date(round.startTime).toLocaleString()}</p>
                          </div>
                          <span class={`px-2 py-1 text-xs rounded-full ${round.type === 'WRITTEN' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                            {round.type}
                          </span>
                        </div>
                      </A>
                    )}
                  </For>
                </div>
              </div>

              <div>
                <div class="flex justify-between items-center mb-4">
                  <h2 class="text-lg font-semibold text-gray-900">Venues</h2>
                  <Show when={user()?.role === 'ADMIN'}>
                    <A href={`/venues/new?olympiadId=${params.id}`} class="text-sm text-indigo-600 hover:text-indigo-700">
                      + Add Venue
                    </A>
                  </Show>
                </div>
                <div class="space-y-2">
                  <For each={data().venues} fallback={<p class="text-gray-500 text-sm">No venues yet</p>}>
                    {(venue) => (
                      <A
                        href={`/venues/${venue.id}`}
                        class="block bg-white rounded-lg p-4 border border-gray-200 hover:border-indigo-300"
                      >
                        <p class="font-medium text-gray-900">{venue.name}</p>
                        <p class="text-xs text-gray-500">
                          {venue.organizer?.firstName} {venue.organizer?.lastName} &middot; {venue._count?.participants || 0} participants
                        </p>
                      </A>
                    )}
                  </For>
                </div>
              </div>
            </div>
          </>
        )}
      </Show>
    </div>
  )
}
