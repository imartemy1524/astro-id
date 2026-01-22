import { type Component, createResource, For, Show } from 'solid-js'
import { useParams, A } from '@solidjs/router'
import { onlineTestsApi } from '../api'

const OnlineTestResults: Component = () => {
  const params = useParams()
  const roundId = () => params.roundId || ''

  const [results] = createResource(roundId, (id) => id ? onlineTestsApi.getRoundResults(id) : Promise.resolve([]))
  const [settings] = createResource(roundId, (id) => id ? onlineTestsApi.getSettings(id) : Promise.resolve(null))

  return (
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-6xl mx-auto py-8 px-4">
        <div class="flex justify-between items-center mb-6">
          <div>
            <A href={`/online-tests/${roundId()}/edit`} class="text-blue-600 hover:underline text-sm mb-2 inline-block">
              &larr; Back to Editor
            </A>
            <h1 class="text-2xl font-bold text-gray-800">Test Results</h1>
            <p class="text-gray-500 text-sm">Round: {roundId()}</p>
          </div>
          <Show when={settings()?.showResults}>
            <span class="bg-green-100 text-green-800 px-3 py-1 rounded">Published</span>
          </Show>
          <Show when={!settings()?.showResults}>
            <span class="bg-yellow-100 text-yellow-800 px-3 py-1 rounded">Not Published</span>
          </Show>
        </div>

        <Show when={results.loading}>
          <div class="bg-white rounded-lg shadow-sm p-8 text-center">
            <p class="text-gray-500">Loading results...</p>
          </div>
        </Show>

        <Show when={results()}>
          <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b bg-gray-50">
              <p class="text-gray-700">
                Total attempts: <span class="font-semibold">{results()!.length}</span>
              </p>
            </div>

            <Show when={results()!.length === 0}>
              <p class="text-gray-500 text-center py-8">No attempts yet.</p>
            </Show>

            <Show when={results()!.length > 0}>
              <table class="w-full">
                <thead>
                  <tr class="bg-gray-50 border-b">
                    <th class="text-left px-6 py-3 text-gray-600 font-medium">#</th>
                    <th class="text-left px-6 py-3 text-gray-600 font-medium">Participant ID</th>
                    <th class="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
                    <th class="text-left px-6 py-3 text-gray-600 font-medium">Started</th>
                    <th class="text-left px-6 py-3 text-gray-600 font-medium">Submitted</th>
                    <th class="text-right px-6 py-3 text-gray-600 font-medium">Score</th>
                    <th class="text-right px-6 py-3 text-gray-600 font-medium">%</th>
                  </tr>
                </thead>
                <tbody>
                  <For each={results()}>
                    {(attempt, index) => (
                      <tr class="border-b hover:bg-gray-50">
                        <td class="px-6 py-3 text-gray-500">{index() + 1}</td>
                        <td class="px-6 py-3 font-mono text-sm">{attempt.participantId.slice(0, 12)}...</td>
                        <td class="px-6 py-3">
                          <span
                            class={`px-2 py-1 rounded text-sm ${
                              attempt.status === 'SUBMITTED'
                                ? 'bg-green-100 text-green-800'
                                : attempt.status === 'IN_PROGRESS'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {attempt.status}
                          </span>
                        </td>
                        <td class="px-6 py-3 text-sm text-gray-600">
                          {new Date(attempt.startedAt).toLocaleString()}
                        </td>
                        <td class="px-6 py-3 text-sm text-gray-600">
                          {attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString() : '-'}
                        </td>
                        <td class="px-6 py-3 text-right font-semibold">
                          {attempt.totalScore ?? '-'} / {attempt.maxPossibleScore}
                        </td>
                        <td class="px-6 py-3 text-right">
                          {attempt.totalScore !== null
                            ? Math.round((attempt.totalScore / attempt.maxPossibleScore) * 100) + '%'
                            : '-'}
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </Show>
          </div>

          {/* Summary Stats */}
          <Show when={results()!.length > 0}>
            <div class="mt-6 grid grid-cols-4 gap-4">
              <div class="bg-white rounded-lg shadow-sm p-4">
                <p class="text-gray-500 text-sm">Total Attempts</p>
                <p class="text-2xl font-bold text-gray-800">{results()!.length}</p>
              </div>
              <div class="bg-white rounded-lg shadow-sm p-4">
                <p class="text-gray-500 text-sm">Submitted</p>
                <p class="text-2xl font-bold text-green-600">
                  {results()!.filter((a) => a.status === 'SUBMITTED').length}
                </p>
              </div>
              <div class="bg-white rounded-lg shadow-sm p-4">
                <p class="text-gray-500 text-sm">In Progress</p>
                <p class="text-2xl font-bold text-yellow-600">
                  {results()!.filter((a) => a.status === 'IN_PROGRESS').length}
                </p>
              </div>
              <div class="bg-white rounded-lg shadow-sm p-4">
                <p class="text-gray-500 text-sm">Average Score</p>
                <p class="text-2xl font-bold text-blue-600">
                  {(() => {
                    const submitted = results()!.filter((a) => a.totalScore !== null)
                    if (submitted.length === 0) return '-'
                    const avg = submitted.reduce((sum, a) => sum + (a.totalScore || 0), 0) / submitted.length
                    return avg.toFixed(1)
                  })()}
                </p>
              </div>
            </div>
          </Show>
        </Show>
      </div>
    </div>
  )
}

export default OnlineTestResults
