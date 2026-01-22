import { type Component, createSignal, onMount, Show, For } from 'solid-js'
import { useNavigate, A } from '@solidjs/router'
import { authApi, type ParticipantResult, type ParticipantAppeal, type OnlineRound } from '../api'
import { participantStore } from '../stores/participant'

export const ParticipantDashboard: Component = () => {
  const navigate = useNavigate()
  const { participant, logout } = participantStore
  const [results, setResults] = createSignal<ParticipantResult[]>([])
  const [appeals, setAppeals] = createSignal<ParticipantAppeal[]>([])
  const [onlineRounds, setOnlineRounds] = createSignal<OnlineRound[]>([])
  const [loading, setLoading] = createSignal(true)
  const [showAppealModal, setShowAppealModal] = createSignal(false)
  const [selectedSubmission, setSelectedSubmission] = createSignal<string | null>(null)
  const [appealReason, setAppealReason] = createSignal('')
  const [submitting, setSubmitting] = createSignal(false)

  onMount(async () => {
    try {
      const [resultsData, appealsData, roundsData] = await Promise.all([
        authApi.getParticipantResults(),
        authApi.getParticipantAppeals(),
        authApi.getOnlineRounds(),
      ])
      setResults(resultsData)
      setAppeals(appealsData)
      setOnlineRounds(roundsData)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  })

  const handleLogout = () => {
    logout()
    navigate('/participant/login')
  }

  const openAppealModal = (submissionId: string) => {
    setSelectedSubmission(submissionId)
    setAppealReason('')
    setShowAppealModal(true)
  }

  const submitAppeal = async () => {
    const submissionId = selectedSubmission()
    if (!submissionId || !appealReason().trim()) return

    setSubmitting(true)
    try {
      const newAppeal = await authApi.createAppeal({
        submissionId,
        reason: appealReason(),
      })
      setAppeals([newAppeal, ...appeals()])
      setShowAppealModal(false)
    } catch (err) {
      console.error('Failed to submit appeal:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const hasAppealForSubmission = (submissionId: string) => {
    return appeals().some((a) => a.submission.id === submissionId)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'UNDER_REVIEW':
        return 'bg-blue-100 text-blue-800'
      case 'REVIEWED':
        return 'bg-green-100 text-green-800'
      case 'FINALIZED':
        return 'bg-gray-100 text-gray-800'
      case 'APPEALED':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getAppealStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'UNDER_REVIEW':
        return 'bg-blue-100 text-blue-800'
      case 'ACCEPTED':
        return 'bg-green-100 text-green-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div class="min-h-screen bg-gray-50">
      <header class="bg-white shadow">
        <div class="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 class="text-xl font-bold text-gray-900">astroID</h1>
            <Show when={participant()}>
              <p class="text-sm text-gray-500">
                {participant()!.firstName} {participant()!.lastName} |{' '}
                {participant()!.venue.olympiad.name}
              </p>
            </Show>
          </div>
          <button
            onClick={handleLogout}
            class="text-gray-600 hover:text-gray-900 text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 py-8">
        <Show when={loading()}>
          <div class="text-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600 mx-auto"></div>
            <p class="mt-2 text-gray-500">Loading...</p>
          </div>
        </Show>

        <Show when={!loading()}>
          <div class="grid gap-8">
            {/* Online Tests Section */}
            <Show when={onlineRounds().length > 0}>
              <section>
                <h2 class="text-lg font-semibold text-gray-900 mb-4">Online Tests</h2>
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <For each={onlineRounds()}>
                    {(round) => (
                      <div class="bg-white rounded-lg shadow p-4">
                        <div class="flex justify-between items-start mb-2">
                          <h3 class="font-medium text-gray-900">{round.name}</h3>
                          <Show when={round.isActive && !round.attempt}>
                            <span class="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                              Available
                            </span>
                          </Show>
                          <Show when={round.attempt?.status === 'IN_PROGRESS'}>
                            <span class="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                              In Progress
                            </span>
                          </Show>
                          <Show when={round.attempt?.status === 'SUBMITTED' || round.attempt?.status === 'GRADED'}>
                            <span class="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                              Submitted
                            </span>
                          </Show>
                          <Show when={!round.isActive && !round.attempt}>
                            <span class="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                              {new Date() < new Date(round.startTime) ? 'Upcoming' : 'Closed'}
                            </span>
                          </Show>
                        </div>
                        <p class="text-sm text-gray-500 mb-3">
                          {round.questionCount} questions
                          {round.durationMinutes ? ` · ${round.durationMinutes} min` : ''}
                        </p>
                        <p class="text-xs text-gray-400 mb-3">
                          {new Date(round.startTime).toLocaleString()}
                          {round.endTime && ` - ${new Date(round.endTime).toLocaleString()}`}
                        </p>
                        <Show when={round.attempt && round.attempt.totalScore !== null}>
                          <p class="text-sm font-semibold text-indigo-600 mb-3">
                            Score: {round.attempt.totalScore} / {round.attempt.maxPossibleScore}
                          </p>
                        </Show>
                        <Show when={round.isActive || round.attempt?.status === 'IN_PROGRESS'}>
                          <A
                            href={`/participant/test/${round.id}`}
                            class="block w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium"
                          >
                            {round.attempt?.status === 'IN_PROGRESS' ? 'Continue Test' : 'Start Test'}
                          </A>
                        </Show>
                        <Show when={round.attempt?.status === 'SUBMITTED' || round.attempt?.status === 'GRADED'}>
                          <A
                            href={`/participant/test/${round.id}`}
                            class="block w-full text-center bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium"
                          >
                            View Results
                          </A>
                        </Show>
                      </div>
                    )}
                  </For>
                </div>
              </section>
            </Show>

            {/* Results Section */}
            <section>
              <h2 class="text-lg font-semibold text-gray-900 mb-4">My Results</h2>
              <Show
                when={results().length > 0}
                fallback={
                  <div class="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                    No submissions yet
                  </div>
                }
              >
                <div class="bg-white rounded-lg shadow overflow-hidden">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                      <tr>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Task
                        </th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Round
                        </th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Score
                        </th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                      <For each={results()}>
                        {(result) => (
                          <tr>
                            <td class="px-4 py-3 whitespace-nowrap">
                              <span class="font-medium">
                                {result.task.number}. {result.task.title}
                              </span>
                            </td>
                            <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {result.round.name}
                            </td>
                            <td class="px-4 py-3 whitespace-nowrap">
                              <span
                                class={`px-2 py-1 text-xs rounded-full ${getStatusColor(result.status)}`}
                              >
                                {result.status}
                              </span>
                            </td>
                            <td class="px-4 py-3 whitespace-nowrap">
                              <Show
                                when={result.finalScore !== null}
                                fallback={
                                  <span class="text-gray-400">
                                    {result.averageScore !== null
                                      ? `~${result.averageScore.toFixed(1)}`
                                      : '-'}
                                  </span>
                                }
                              >
                                <span class="font-semibold">
                                  {result.finalScore} / {result.task.maxScore}
                                </span>
                              </Show>
                            </td>
                            <td class="px-4 py-3 whitespace-nowrap">
                              <Show
                                when={
                                  result.status === 'REVIEWED' &&
                                  !hasAppealForSubmission(result.id)
                                }
                              >
                                <button
                                  onClick={() => openAppealModal(result.id)}
                                  class="text-cyan-600 hover:text-cyan-800 text-sm font-medium"
                                >
                                  Appeal
                                </button>
                              </Show>
                              <Show when={hasAppealForSubmission(result.id)}>
                                <span class="text-gray-400 text-sm">
                                  Appeal submitted
                                </span>
                              </Show>
                            </td>
                          </tr>
                        )}
                      </For>
                    </tbody>
                  </table>
                </div>
              </Show>
            </section>

            {/* Appeals Section */}
            <section>
              <h2 class="text-lg font-semibold text-gray-900 mb-4">My Appeals</h2>
              <Show
                when={appeals().length > 0}
                fallback={
                  <div class="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                    No appeals submitted
                  </div>
                }
              >
                <div class="space-y-4">
                  <For each={appeals()}>
                    {(appeal) => (
                      <div class="bg-white rounded-lg shadow p-4">
                        <div class="flex justify-between items-start mb-2">
                          <div>
                            <span class="font-medium">
                              Task {appeal.submission.task.number}:{' '}
                              {appeal.submission.task.title}
                            </span>
                            <span class="text-gray-500 text-sm ml-2">
                              ({appeal.submission.round.name})
                            </span>
                          </div>
                          <span
                            class={`px-2 py-1 text-xs rounded-full ${getAppealStatusColor(appeal.status)}`}
                          >
                            {appeal.status}
                          </span>
                        </div>
                        <p class="text-sm text-gray-600 mb-2">{appeal.reason}</p>
                        <Show when={appeal.resolution}>
                          <div class="mt-2 p-2 bg-gray-50 rounded text-sm">
                            <span class="font-medium">Resolution:</span>{' '}
                            {appeal.resolution}
                            <Show when={appeal.scoreAfter !== null}>
                              <span class="ml-2">
                                (Score: {appeal.scoreBefore} → {appeal.scoreAfter})
                              </span>
                            </Show>
                          </div>
                        </Show>
                        <p class="text-xs text-gray-400 mt-2">
                          {new Date(appeal.createdAt).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </section>
          </div>
        </Show>
      </main>

      {/* Appeal Modal */}
      <Show when={showAppealModal()}>
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 class="text-lg font-semibold mb-4">Submit Appeal</h3>
            <textarea
              value={appealReason()}
              onInput={(e) => setAppealReason(e.currentTarget.value)}
              placeholder="Please describe the reason for your appeal..."
              class="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
              required
            />
            <div class="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowAppealModal(false)}
                class="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={submitAppeal}
                disabled={submitting() || !appealReason().trim()}
                class="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-400 text-white rounded-lg"
              >
                {submitting() ? 'Submitting...' : 'Submit Appeal'}
              </button>
            </div>
          </div>
        </div>
      </Show>
    </div>
  )
}
