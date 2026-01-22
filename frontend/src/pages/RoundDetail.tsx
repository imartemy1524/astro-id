import { type Component, createResource, createSignal, Show, For } from 'solid-js'
import { useParams, A } from '@solidjs/router'
import { olympiadsApi } from '../api'
import { authStore } from '../stores/auth'

export const RoundDetail: Component = () => {
  const params = useParams<{ id: string }>()
  const { user } = authStore
  const [round, { refetch }] = createResource(() => olympiadsApi.getRound(params.id))

  const [showTaskForm, setShowTaskForm] = createSignal(false)
  const [taskNumber, setTaskNumber] = createSignal(1)
  const [taskTitle, setTaskTitle] = createSignal('')
  const [taskMaxScore, setTaskMaxScore] = createSignal(10)
  const [loading, setLoading] = createSignal(false)

  const handleCreateTask = async (e: Event) => {
    e.preventDefault()
    setLoading(true)
    try {
      await olympiadsApi.createTask(params.id, {
        number: taskNumber(),
        title: taskTitle() || undefined,
        maxScore: taskMaxScore(),
      })
      setShowTaskForm(false)
      setTaskNumber((round()?.tasks?.length || 0) + 2)
      setTaskTitle('')
      setTaskMaxScore(10)
      refetch()
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (confirm('Delete this task? This will also delete all submissions for it.')) {
      await olympiadsApi.deleteTask(taskId)
      refetch()
    }
  }

  const totalMaxScore = () => round()?.tasks?.reduce((sum, t) => sum + t.maxScore, 0) || 0

  return (
    <div>
      <Show when={round.loading}>
        <div class="text-center py-12 text-gray-500">Loading...</div>
      </Show>

      <Show when={round()}>
        {(data) => (
          <>
            <div class="mb-6">
              <A href={`/olympiads/${data().olympiad?.id}`} class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">
                &larr; Back to {data().olympiad?.name}
              </A>
              <div class="flex justify-between items-start">
                <div>
                  <h1 class="text-2xl font-bold text-gray-900">{data().name}</h1>
                  <p class="text-gray-500">
                    {new Date(data().startTime).toLocaleString()}
                    <Show when={data().endTime}>
                      {(endTime) => ` - ${new Date(endTime()).toLocaleString()}`}
                    </Show>
                  </p>
                </div>
                <div class="flex items-center gap-3">
                  <span class={`px-3 py-1 text-sm rounded-full ${data().type === 'WRITTEN' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                    {data().type}
                  </span>
                  <Show when={data().type === 'ONLINE'}>
                    <A
                      href={`/online-tests/${params.id}/edit`}
                      class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm"
                    >
                      Edit Online Test
                    </A>
                  </Show>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-indigo-600">{data().tasks?.length || 0}</p>
                <p class="text-sm text-gray-500">Tasks</p>
              </div>
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-purple-600">{totalMaxScore()}</p>
                <p class="text-sm text-gray-500">Max Score</p>
              </div>
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-blue-600">{data()._count?.submissions || 0}</p>
                <p class="text-sm text-gray-500">Submissions</p>
              </div>
              <div class="bg-white rounded-xl p-4 border border-gray-200">
                <p class="text-2xl font-bold text-green-600">
                  {data()._count?.submissions ? Math.round((data()._count?.submissions || 0) / (data().tasks?.length || 1)) : 0}
                </p>
                <p class="text-sm text-gray-500">Avg per Task</p>
              </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 class="text-lg font-semibold text-gray-900">Tasks</h2>
                <Show when={user()?.role === 'ADMIN'}>
                  <button
                    onClick={() => {
                      setTaskNumber((data().tasks?.length || 0) + 1)
                      setShowTaskForm(!showTaskForm())
                    }}
                    class="text-sm text-indigo-600 hover:text-indigo-700"
                  >
                    + Add Task
                  </button>
                </Show>
              </div>

              <Show when={showTaskForm()}>
                <form onSubmit={handleCreateTask} class="p-4 bg-gray-50 border-b border-gray-200">
                  <div class="grid grid-cols-3 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Number</label>
                      <input
                        type="number"
                        min="1"
                        value={taskNumber()}
                        onInput={(e) => setTaskNumber(parseInt(e.currentTarget.value) || 1)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Title (optional)</label>
                      <input
                        type="text"
                        value={taskTitle()}
                        onInput={(e) => setTaskTitle(e.currentTarget.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="e.g., Celestial Coordinates"
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
                      <input
                        type="number"
                        min="1"
                        value={taskMaxScore()}
                        onInput={(e) => setTaskMaxScore(parseInt(e.currentTarget.value) || 10)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div class="mt-4 flex gap-2">
                    <button
                      type="submit"
                      disabled={loading()}
                      class="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-lg text-sm"
                    >
                      {loading() ? 'Creating...' : 'Create Task'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTaskForm(false)}
                      class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </Show>

              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">№</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Max Score</th>
                    <Show when={user()?.role === 'ADMIN'}>
                      <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </Show>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <For each={data().tasks} fallback={
                    <tr><td colspan="4" class="px-6 py-12 text-center text-gray-500">No tasks yet. Add tasks to this round.</td></tr>
                  }>
                    {(task) => (
                      <tr class="hover:bg-gray-50">
                        <td class="px-6 py-4 whitespace-nowrap">
                          <span class="inline-flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full font-medium">
                            {task.number}
                          </span>
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap text-gray-900">
                          {task.title || <span class="text-gray-400">Untitled</span>}
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap">
                          <span class="px-2 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                            {task.maxScore} pts
                          </span>
                        </td>
                        <Show when={user()?.role === 'ADMIN'}>
                          <td class="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              class="text-red-600 hover:text-red-900 text-sm"
                            >
                              Delete
                            </button>
                          </td>
                        </Show>
                      </tr>
                    )}
                  </For>
                </tbody>
                <Show when={(data().tasks?.length || 0) > 0}>
                  <tfoot class="bg-gray-50">
                    <tr>
                      <td class="px-6 py-3"></td>
                      <td class="px-6 py-3 text-sm font-medium text-gray-700">Total</td>
                      <td class="px-6 py-3">
                        <span class="px-2 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full font-medium">
                          {totalMaxScore()} pts
                        </span>
                      </td>
                      <Show when={user()?.role === 'ADMIN'}>
                        <td></td>
                      </Show>
                    </tr>
                  </tfoot>
                </Show>
              </table>
            </div>
          </>
        )}
      </Show>
    </div>
  )
}
