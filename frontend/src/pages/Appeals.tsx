import { type Component, createResource, Show, For, createSignal } from 'solid-js'
import { appealsApi, type AppealStatus } from '../api/appeals'

export const Appeals: Component = () => {
  const [statusFilter, setStatusFilter] = createSignal<AppealStatus | ''>('')
  const [appeals, { refetch }] = createResource(statusFilter, (status) =>
    appealsApi.list(status ? { status } : undefined)
  )

  const [selectedAppeal, setSelectedAppeal] = createSignal<string | null>(null)
  const [resolution, setResolution] = createSignal('')
  const [newScore, setNewScore] = createSignal<number | undefined>()

  const handleResolve = async (status: AppealStatus) => {
    const id = selectedAppeal()
    if (!id) return

    await appealsApi.resolve(id, {
      status,
      resolution: resolution() || undefined,
      newScore: newScore(),
    })

    setSelectedAppeal(null)
    setResolution('')
    setNewScore(undefined)
    refetch()
  }

  const statusColors: Record<AppealStatus, string> = {
    PENDING: 'bg-yellow-100 text-yellow-700',
    UNDER_REVIEW: 'bg-blue-100 text-blue-700',
    ACCEPTED: 'bg-green-100 text-green-700',
    REJECTED: 'bg-red-100 text-red-700',
  }

  return (
    <div>
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Appeals</h1>
          <p class="text-gray-500">Review and resolve participant appeals</p>
        </div>
        <select
          value={statusFilter()}
          onChange={(e) => setStatusFilter(e.currentTarget.value as AppealStatus | '')}
          class="px-3 py-2 border border-gray-300 rounded-lg"
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div class="grid md:grid-cols-2 gap-6">
        <div class="space-y-4">
          <For each={appeals()} fallback={<p class="text-gray-500">No appeals found</p>}>
            {(appeal) => (
              <button
                onClick={() => setSelectedAppeal(appeal.id)}
                class={`w-full text-left bg-white rounded-xl border p-4 ${selectedAppeal() === appeal.id ? 'border-indigo-500' : 'border-gray-200 hover:border-indigo-300'}`}
              >
                <div class="flex justify-between items-start mb-2">
                  <div>
                    <p class="font-medium text-gray-900">
                      {appeal.participant?.lastName} {appeal.participant?.firstName}
                    </p>
                    <p class="text-sm text-gray-500">
                      Task {appeal.submission?.task?.number} - {appeal.submission?.round?.name}
                    </p>
                  </div>
                  <span class={`px-2 py-1 text-xs rounded-full ${statusColors[appeal.status]}`}>
                    {appeal.status}
                  </span>
                </div>
                <p class="text-sm text-gray-600 line-clamp-2">{appeal.reason}</p>
                <Show when={appeal.scoreBefore !== null}>
                  <p class="text-xs text-gray-500 mt-2">
                    Score: {appeal.scoreBefore} {appeal.scoreAfter !== null && `→ ${appeal.scoreAfter}`}
                  </p>
                </Show>
              </button>
            )}
          </For>
        </div>

        <Show when={selectedAppeal()}>
          {(_) => {
            const appeal = appeals()?.find((a) => a.id === selectedAppeal())
            return (
              <div class="bg-white rounded-xl border border-gray-200 p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-4">Appeal Details</h2>

                <div class="space-y-4 mb-6">
                  <div>
                    <p class="text-sm text-gray-500">Participant</p>
                    <p class="font-medium">{appeal?.participant?.lastName} {appeal?.participant?.firstName}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">Task</p>
                    <p class="font-medium">Task {appeal?.submission?.task?.number}: {appeal?.submission?.task?.title}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">Current Score</p>
                    <p class="font-medium">{appeal?.scoreBefore} / {appeal?.submission?.task?.maxScore}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">Reason</p>
                    <p class="text-gray-900">{appeal?.reason}</p>
                  </div>

                  <Show when={appeal?.submission?.reviews?.length}>
                    <div>
                      <p class="text-sm text-gray-500 mb-2">Reviews</p>
                      <For each={appeal?.submission?.reviews}>
                        {(review) => (
                          <div class="text-sm bg-gray-50 rounded p-2 mb-1">
                            <span class="font-medium">{review.jury.lastName}:</span> {review.score} pts
                          </div>
                        )}
                      </For>
                    </div>
                  </Show>
                </div>

                <Show when={appeal?.status === 'PENDING' || appeal?.status === 'UNDER_REVIEW'}>
                  <div class="border-t border-gray-200 pt-4 space-y-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">New Score (optional)</label>
                      <input
                        type="number"
                        min="0"
                        max={appeal?.submission?.task?.maxScore}
                        value={newScore() ?? ''}
                        onInput={(e) => setNewScore(e.currentTarget.value ? parseInt(e.currentTarget.value) : undefined)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Resolution Note</label>
                      <textarea
                        value={resolution()}
                        onInput={(e) => setResolution(e.currentTarget.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        rows="3"
                      />
                    </div>
                    <div class="flex gap-2">
                      <button
                        onClick={() => handleResolve('ACCEPTED')}
                        class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleResolve('REJECTED')}
                        class="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </Show>
              </div>
            )
          }}
        </Show>
      </div>
    </div>
  )
}
