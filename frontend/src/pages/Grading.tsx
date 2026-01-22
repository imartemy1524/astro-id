import { type Component, createResource, createSignal, Show, For } from 'solid-js'
import { submissionsApi, reviewsApi, olympiadsApi } from '../api'

export const Grading: Component = () => {
  const [olympiads] = createResource(() => olympiadsApi.list())
  const [selectedOlympiad, setSelectedOlympiad] = createSignal<string>('')
  const [selectedRound, setSelectedRound] = createSignal<string>('')
  const [rounds] = createResource(selectedOlympiad, (id) => id ? olympiadsApi.getRounds(id) : Promise.resolve([]))
  const [submissions, { refetch: refetchSubmissions }] = createResource(selectedRound, (id) => id ? submissionsApi.getForGrading(id) : Promise.resolve([]))
  const [stats] = createResource(() => reviewsApi.getMyStats())

  const [currentSubmission, setCurrentSubmission] = createSignal<string | null>(null)
  const [score, setScore] = createSignal(0)
  const [comment, setComment] = createSignal('')
  const [submitting, setSubmitting] = createSignal(false)

  const handleSubmitReview = async () => {
    const subId = currentSubmission()
    if (!subId) return

    setSubmitting(true)
    try {
      await reviewsApi.create({
        submissionId: subId,
        score: score(),
        comment: comment() || undefined,
      })
      setCurrentSubmission(null)
      setScore(0)
      setComment('')
      refetchSubmissions()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Grading</h1>
        <p class="text-gray-500">Review and grade submissions</p>
      </div>

      <div class="grid md:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-xl p-4 border border-gray-200">
          <p class="text-2xl font-bold text-indigo-600">{stats()?.total || 0}</p>
          <p class="text-sm text-gray-500">Total Reviews</p>
        </div>
        <div class="bg-white rounded-xl p-4 border border-gray-200">
          <p class="text-2xl font-bold text-green-600">{stats()?.today || 0}</p>
          <p class="text-sm text-gray-500">Today</p>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Olympiad</label>
            <select
              value={selectedOlympiad()}
              onChange={(e) => {
                setSelectedOlympiad(e.currentTarget.value)
                setSelectedRound('')
              }}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Select olympiad</option>
              <For each={olympiads()}>
                {(o) => <option value={o.id}>{o.name}</option>}
              </For>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Round</label>
            <select
              value={selectedRound()}
              onChange={(e) => setSelectedRound(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg"
              disabled={!selectedOlympiad()}
            >
              <option value="">Select round</option>
              <For each={rounds()}>
                {(r) => <option value={r.id}>{r.name}</option>}
              </For>
            </select>
          </div>
        </div>
      </div>

      <Show when={selectedRound()}>
        <div class="grid md:grid-cols-2 gap-6">
          <div>
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Submissions to Review</h2>
            <div class="space-y-2">
              <For each={submissions()} fallback={<p class="text-gray-500">No submissions to review</p>}>
                {(submission) => (
                  <button
                    onClick={() => setCurrentSubmission(submission.id)}
                    class={`w-full text-left p-4 rounded-lg border ${currentSubmission() === submission.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300'}`}
                  >
                    <div class="flex justify-between">
                      <span class="font-medium">Task {submission.task?.number}</span>
                      <span class="text-sm text-gray-500">Max: {submission.task?.maxScore}</span>
                    </div>
                    <p class="text-sm text-gray-500">
                      {submission.participant?.lastName} {submission.participant?.firstName} (Grade {submission.participant?.grade})
                    </p>
                  </button>
                )}
              </For>
            </div>
          </div>

          <Show when={currentSubmission()}>
            <div>
              <h2 class="text-lg font-semibold text-gray-900 mb-4">Submit Review</h2>
              <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Score</label>
                  <input
                    type="number"
                    min="0"
                    value={score()}
                    onInput={(e) => setScore(parseInt(e.currentTarget.value) || 0)}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Comment (optional)</label>
                  <textarea
                    value={comment()}
                    onInput={(e) => setComment(e.currentTarget.value)}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    rows="3"
                  />
                </div>
                <button
                  onClick={handleSubmitReview}
                  disabled={submitting()}
                  class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-2 rounded-lg"
                >
                  {submitting() ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  )
}
