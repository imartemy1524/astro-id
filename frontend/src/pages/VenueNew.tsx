import { type Component, createSignal, createResource, For } from 'solid-js'
import { A, useNavigate, useSearchParams } from '@solidjs/router'
import { venuesApi, olympiadsApi } from '../api'

export const VenueNew: Component = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedOlympiadId = typeof searchParams.olympiadId === 'string' ? searchParams.olympiadId : undefined

  const [olympiads] = createResource(() => olympiadsApi.list())
  const [name, setName] = createSignal('')
  const [address, setAddress] = createSignal('')
  const [timezone, setTimezone] = createSignal('Europe/Kyiv')
  const [olympiadId, setOlympiadId] = createSignal(preselectedOlympiadId || '')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const venue = await venuesApi.create({
        name: name(),
        address: address() || undefined,
        timezone: timezone(),
        olympiadId: olympiadId(),
      })
      navigate(`/venues/${venue.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create venue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <A href="/venues" class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">&larr; Back to Venues</A>
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Add Venue</h1>

      {error() && (
        <div class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error()}
        </div>
      )}

      <form onSubmit={handleSubmit} class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-lg space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Olympiad</label>
          <select
            value={olympiadId()}
            onChange={(e) => setOlympiadId(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          >
            <option value="">Select olympiad</option>
            <For each={olympiads()}>
              {(o) => <option value={o.id}>{o.name}</option>}
            </For>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            type="text"
            value={name()}
            onInput={(e) => setName(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Kyiv Main Venue"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <input
            type="text"
            value={address()}
            onInput={(e) => setAddress(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="123 Main St, Kyiv, Ukraine"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
          <select
            value={timezone()}
            onChange={(e) => setTimezone(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="Europe/Kyiv">Europe/Kyiv</option>
            <option value="Europe/Warsaw">Europe/Warsaw</option>
            <option value="Europe/Berlin">Europe/Berlin</option>
            <option value="Europe/London">Europe/London</option>
            <option value="UTC">UTC</option>
          </select>
        </div>

        <div class="pt-4">
          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {loading() ? 'Creating...' : 'Create Venue'}
          </button>
        </div>
      </form>
    </div>
  )
}
