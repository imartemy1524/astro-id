import { type Component, createSignal, createResource, For, Show } from 'solid-js'
import { A, useNavigate } from '@solidjs/router'
import { participantsApi, venuesApi, type BulkImportResponse } from '../api'

export const ParticipantImport: Component = () => {
  const navigate = useNavigate()
  const [venues] = createResource(() => venuesApi.list())
  const [venueId, setVenueId] = createSignal('')
  const [csvData, setCsvData] = createSignal('')
  const [error, setError] = createSignal('')
  const [loading, setLoading] = createSignal(false)
  const [result, setResult] = createSignal<BulkImportResponse | null>(null)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)

    try {
      const lines = csvData().trim().split('\n')
      const participants = lines.map((line) => {
        const [lastName, firstName, middleName, gradeStr, school] = line.split(',').map((s) => s.trim())
        return {
          lastName,
          firstName,
          middleName: middleName || undefined,
          grade: parseInt(gradeStr) || 9,
          school: school || undefined,
          venueId: venueId(),
        }
      })

      const res = await participantsApi.bulkImport(venueId(), participants)
      setResult(res)

      if (res.imported > 0) {
        setTimeout(() => navigate('/participants'), 3000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <A href="/participants" class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">&larr; Back to Participants</A>
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Bulk Import Participants</h1>

      {error() && (
        <div class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error()}
        </div>
      )}

      <Show when={result()}>
        {(res) => (
          <div class="mb-4 p-4 rounded-lg bg-green-50 border border-green-200">
            <p class="font-medium text-green-700">Successfully imported {res().imported} participants</p>
            <Show when={res().credentials.length > 0}>
              <div class="mt-4">
                <p class="text-sm text-gray-700 font-medium mb-2">Generated Credentials:</p>
                <div class="bg-white rounded border overflow-x-auto">
                  <table class="min-w-full text-sm">
                    <thead class="bg-gray-50">
                      <tr>
                        <th class="px-3 py-2 text-left">Name</th>
                        <th class="px-3 py-2 text-left">Grade</th>
                        <th class="px-3 py-2 text-left">Login</th>
                        <th class="px-3 py-2 text-left">Password</th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={res().credentials}>
                        {(cred) => (
                          <tr class="border-t">
                            <td class="px-3 py-2">{cred.lastName} {cred.firstName}</td>
                            <td class="px-3 py-2">{cred.grade}</td>
                            <td class="px-3 py-2 font-mono">{cred.login}</td>
                            <td class="px-3 py-2 font-mono">{cred.password}</td>
                          </tr>
                        )}
                      </For>
                    </tbody>
                  </table>
                </div>
              </div>
            </Show>
          </div>
        )}
      </Show>

      <form onSubmit={handleSubmit} class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl space-y-4">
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

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            CSV Data
            <span class="font-normal text-gray-500 ml-2">Format: LastName, FirstName, MiddleName, Grade, School</span>
          </label>
          <textarea
            value={csvData()}
            onInput={(e) => setCsvData(e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm"
            rows={10}
            placeholder="Мельник, Анна, Іванівна, 9, Київський ліцей
Бондаренко, Іван, Петрович, 10, Харківська гімназія
Савченко, Марія, , 11, Одеський ліцей"
            required
          />
        </div>

        <div class="pt-4">
          <button
            type="submit"
            disabled={loading()}
            class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {loading() ? 'Importing...' : 'Import Participants'}
          </button>
        </div>
      </form>
    </div>
  )
}
