import { type Component, createSignal } from 'solid-js'
import { A, useNavigate } from '@solidjs/router'
import { olympiadsApi } from '../api'

export const OlympiadNew: Component = () => {
  const navigate = useNavigate()
  const [name, setName] = createSignal('')
  const [startDate, setStartDate] = createSignal('')
  const [endDate, setEndDate] = createSignal('')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const olympiad = await olympiadsApi.create({
        name: name(),
        startDate: startDate(),
        endDate: endDate(),
      })
      navigate(`/olympiads/${olympiad.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create olympiad')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <A href="/olympiads" class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">&larr; Back to Olympiads</A>
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Create Olympiad</h1>

      {error() && (
        <div class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error()}
        </div>
      )}

      <form onSubmit={handleSubmit} class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-lg space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            type="text"
            value={name()}
            onInput={(e) => setName(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Struve Astronomy Olympiad 2025"
            required
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate()}
              onInput={(e) => setStartDate(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={endDate()}
              onInput={(e) => setEndDate(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div class="pt-4">
          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {loading() ? 'Creating...' : 'Create Olympiad'}
          </button>
        </div>
      </form>
    </div>
  )
}
