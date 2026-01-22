import { type Component, createSignal, createResource, For } from 'solid-js'
import { A, useNavigate, useSearchParams } from '@solidjs/router'
import { participantsApi, venuesApi } from '../api'

export const ParticipantNew: Component = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedVenueId = typeof searchParams.venueId === 'string' ? searchParams.venueId : undefined

  const [venues] = createResource(() => venuesApi.list())
  const [firstName, setFirstName] = createSignal('')
  const [lastName, setLastName] = createSignal('')
  const [middleName, setMiddleName] = createSignal('')
  const [grade, setGrade] = createSignal(9)
  const [school, setSchool] = createSignal('')
  const [venueId, setVenueId] = createSignal(preselectedVenueId || '')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const participant = await participantsApi.create({
        firstName: firstName(),
        lastName: lastName(),
        middleName: middleName() || undefined,
        grade: grade(),
        school: school() || undefined,
        venueId: venueId(),
      })
      navigate(`/participants/${participant.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create participant')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <A href="/participants" class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">&larr; Back to Participants</A>
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Add Participant</h1>

      {error() && (
        <div class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error()}
        </div>
      )}

      <form onSubmit={handleSubmit} class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-lg space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Venue</label>
          <select
            value={venueId()}
            onChange={(e) => setVenueId(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          >
            <option value="">Select venue</option>
            <For each={venues()}>
              {(v) => <option value={v.id}>{v.name} ({v.olympiad?.name})</option>}
            </For>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
            <input
              type="text"
              value={firstName()}
              onInput={(e) => setFirstName(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
            <input
              type="text"
              value={lastName()}
              onInput={(e) => setLastName(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Middle Name</label>
          <input
            type="text"
            value={middleName()}
            onInput={(e) => setMiddleName(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Grade</label>
            <input
              type="number"
              min="1"
              max="12"
              value={grade()}
              onInput={(e) => setGrade(parseInt(e.currentTarget.value) || 9)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">School</label>
            <input
              type="text"
              value={school()}
              onInput={(e) => setSchool(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        <div class="pt-4">
          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {loading() ? 'Creating...' : 'Add Participant'}
          </button>
        </div>
      </form>
    </div>
  )
}
