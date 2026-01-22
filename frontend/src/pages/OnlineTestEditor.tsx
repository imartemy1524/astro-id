import { type Component, createSignal, createResource, For, Show } from 'solid-js'
import { useParams, A } from '@solidjs/router'
import { onlineTestsApi, type Question, type QuestionType } from '../api'

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'SINGLE', label: 'Single choice' },
  { value: 'MULTIPLE', label: 'Multiple choice' },
  { value: 'NUMBER', label: 'Number' },
  { value: 'TEXT', label: 'Text' },
]

const QuestionEditor: Component<{
  question: Question
  onUpdate: () => void
  onDelete: (id: string) => void
}> = (props) => {
  const [editing, setEditing] = createSignal(false)
  const [content, setContent] = createSignal(props.question.content)
  const [maxScore, setMaxScore] = createSignal(props.question.maxScore)
  const [explanation, setExplanation] = createSignal(props.question.explanation || '')
  const [saving, setSaving] = createSignal(false)

  const [newOption, setNewOption] = createSignal({ label: '', content: '', isCorrect: false })
  const [addingOption, setAddingOption] = createSignal(false)

  const saveQuestion = async () => {
    setSaving(true)
    try {
      await onlineTestsApi.updateQuestion(props.question.id, {
        content: content(),
        maxScore: maxScore(),
        explanation: explanation() || undefined,
      })
      setEditing(false)
      props.onUpdate()
    } catch (e) {
      alert('Failed to save: ' + (e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const addOption = async () => {
    if (!newOption().label || !newOption().content) return
    setAddingOption(true)
    try {
      await onlineTestsApi.addOption(props.question.id, newOption())
      setNewOption({ label: '', content: '', isCorrect: false })
      props.onUpdate()
    } catch (e) {
      alert('Failed to add option: ' + (e as Error).message)
    } finally {
      setAddingOption(false)
    }
  }

  const toggleOptionCorrect = async (optionId: string, currentValue: boolean) => {
    try {
      await onlineTestsApi.updateOption(optionId, { isCorrect: !currentValue })
      props.onUpdate()
    } catch (e) {
      alert('Failed to update option: ' + (e as Error).message)
    }
  }

  const deleteOption = async (optionId: string) => {
    if (!confirm('Delete this option?')) return
    try {
      await onlineTestsApi.deleteOption(optionId)
      props.onUpdate()
    } catch (e) {
      alert('Failed to delete option: ' + (e as Error).message)
    }
  }

  return (
    <div class="border rounded-lg p-4 mb-4 bg-white shadow-sm">
      <div class="flex justify-between items-start mb-3">
        <div class="flex items-center gap-2">
          <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-medium">
            Q{props.question.number}
          </span>
          <span class="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">
            {props.question.type}
          </span>
          <span class="text-gray-500 text-sm">
            {props.question.maxScore} pts
          </span>
        </div>
        <div class="flex gap-2">
          <button
            onClick={() => setEditing(!editing())}
            class="text-blue-600 hover:text-blue-800 text-sm"
          >
            {editing() ? 'Cancel' : 'Edit'}
          </button>
          <button
            onClick={() => props.onDelete(props.question.id)}
            class="text-red-600 hover:text-red-800 text-sm"
          >
            Delete
          </button>
        </div>
      </div>

      <Show when={!editing()}>
        <div class="mb-3">
          <p class="text-gray-800 whitespace-pre-wrap">{props.question.content}</p>
          <Show when={props.question.explanation}>
            <p class="text-gray-500 text-sm mt-2 italic">
              Explanation: {props.question.explanation}
            </p>
          </Show>
        </div>
      </Show>

      <Show when={editing()}>
        <div class="space-y-3 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea
              value={content()}
              onInput={(e) => setContent(e.currentTarget.value)}
              class="w-full border rounded px-3 py-2 min-h-[100px]"
              placeholder="Question content (supports LaTeX: $formula$)"
            />
          </div>
          <div class="flex gap-4">
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
              <input
                type="number"
                value={maxScore()}
                onInput={(e) => setMaxScore(parseInt(e.currentTarget.value) || 1)}
                min="1"
                class="w-full border rounded px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Explanation (shown after)</label>
            <textarea
              value={explanation()}
              onInput={(e) => setExplanation(e.currentTarget.value)}
              class="w-full border rounded px-3 py-2"
              placeholder="Explanation for the correct answer"
            />
          </div>
          <button
            onClick={saveQuestion}
            disabled={saving()}
            class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {saving() ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </Show>

      {/* Options for SINGLE/MULTIPLE type questions */}
      <Show when={['SINGLE', 'MULTIPLE'].includes(props.question.type)}>
        <div class="mt-4 border-t pt-4">
          <h4 class="font-medium text-gray-700 mb-2">Options</h4>
          <div class="space-y-2">
            <For each={props.question.options}>
              {(option) => (
                <div class="flex items-center gap-3 p-2 bg-gray-50 rounded">
                  <span class="font-medium text-gray-600 w-8">{option.label}.</span>
                  <span class="flex-1">{option.content}</span>
                  <button
                    onClick={() => toggleOptionCorrect(option.id, option.isCorrect)}
                    class={`px-2 py-1 rounded text-sm ${
                      option.isCorrect
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {option.isCorrect ? 'Correct' : 'Mark correct'}
                  </button>
                  <button
                    onClick={() => deleteOption(option.id)}
                    class="text-red-500 hover:text-red-700"
                  >
                    X
                  </button>
                </div>
              )}
            </For>
          </div>

          {/* Add new option */}
          <div class="mt-3 flex gap-2 items-end">
            <div class="w-16">
              <label class="block text-xs text-gray-500 mb-1">Label</label>
              <input
                type="text"
                value={newOption().label}
                onInput={(e) => setNewOption({ ...newOption(), label: e.currentTarget.value })}
                class="w-full border rounded px-2 py-1 text-sm"
                placeholder="A"
              />
            </div>
            <div class="flex-1">
              <label class="block text-xs text-gray-500 mb-1">Content</label>
              <input
                type="text"
                value={newOption().content}
                onInput={(e) => setNewOption({ ...newOption(), content: e.currentTarget.value })}
                class="w-full border rounded px-2 py-1 text-sm"
                placeholder="Option text"
              />
            </div>
            <label class="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                checked={newOption().isCorrect}
                onChange={(e) => setNewOption({ ...newOption(), isCorrect: e.currentTarget.checked })}
              />
              Correct
            </label>
            <button
              onClick={addOption}
              disabled={addingOption()}
              class="bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-300 disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>
      </Show>

      {/* Subquestions */}
      <Show when={props.question.subquestions.length > 0}>
        <div class="mt-4 border-t pt-4">
          <h4 class="font-medium text-gray-700 mb-2">Subquestions</h4>
          <div class="space-y-2 pl-4">
            <For each={props.question.subquestions}>
              {(sub) => (
                <div class="p-2 bg-gray-50 rounded">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-medium text-gray-600">{sub.label})</span>
                    <span class="text-xs bg-gray-200 px-1 rounded">{sub.type}</span>
                    <span class="text-xs text-gray-500">{sub.maxScore} pts</span>
                  </div>
                  <p class="text-sm">{sub.content}</p>
                  <Show when={sub.correctAnswer}>
                    <p class="text-xs text-green-600 mt-1">
                      Answer: {sub.correctAnswer}
                      {sub.tolerance ? ` (±${sub.tolerance})` : ''}
                    </p>
                  </Show>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>
    </div>
  )
}

const OnlineTestEditor: Component = () => {
  const params = useParams()
  const roundId = () => params.roundId || ''

  const [questions, { refetch }] = createResource(roundId, (id) => id ? onlineTestsApi.getQuestions(id) : Promise.resolve([]))
  const [settings, { refetch: refetchSettings }] = createResource(roundId, (id) => id ? onlineTestsApi.getSettings(id) : Promise.resolve(null))

  // Settings form
  const [durationMinutes, setDurationMinutes] = createSignal(90)
  const [shuffleQuestions, setShuffleQuestions] = createSignal(false)
  const [shuffleOptions, setShuffleOptions] = createSignal(false)
  const [instructions, setInstructions] = createSignal('')
  const [savingSettings, setSavingSettings] = createSignal(false)

  // New question form
  const [showNewQuestion, setShowNewQuestion] = createSignal(false)
  const [newQuestion, setNewQuestion] = createSignal({
    number: 1,
    type: 'SINGLE' as QuestionType,
    content: '',
    maxScore: 1,
  })
  const [creatingQuestion, setCreatingQuestion] = createSignal(false)

  const saveSettings = async () => {
    setSavingSettings(true)
    try {
      await onlineTestsApi.createOrUpdateSettings(roundId(), {
        durationMinutes: durationMinutes(),
        shuffleQuestions: shuffleQuestions(),
        shuffleOptions: shuffleOptions(),
        instructions: instructions() || undefined,
      })
      await refetchSettings()
      alert('Settings saved!')
    } catch (e) {
      alert('Failed to save settings: ' + (e as Error).message)
    } finally {
      setSavingSettings(false)
    }
  }

  const createQuestion = async () => {
    if (!newQuestion().content) {
      alert('Question content is required')
      return
    }
    setCreatingQuestion(true)
    try {
      await onlineTestsApi.createQuestion(roundId(), newQuestion())
      setNewQuestion({ number: (questions()?.length || 0) + 2, type: 'SINGLE', content: '', maxScore: 1 })
      setShowNewQuestion(false)
      await refetch()
    } catch (e) {
      alert('Failed to create question: ' + (e as Error).message)
    } finally {
      setCreatingQuestion(false)
    }
  }

  const deleteQuestion = async (questionId: string) => {
    if (!confirm('Delete this question? This cannot be undone.')) return
    try {
      await onlineTestsApi.deleteQuestion(questionId)
      await refetch()
    } catch (e) {
      alert('Failed to delete question: ' + (e as Error).message)
    }
  }

  const publishResults = async () => {
    if (!confirm('Publish results to all participants?')) return
    try {
      await onlineTestsApi.publishResults(roundId())
      await refetchSettings()
      alert('Results published!')
    } catch (e) {
      alert('Failed to publish: ' + (e as Error).message)
    }
  }

  return (
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-4xl mx-auto py-8 px-4">
        <div class="flex justify-between items-center mb-6">
          <div>
            <A href="/olympiads" class="text-blue-600 hover:underline text-sm mb-2 inline-block">
              &larr; Back to Olympiads
            </A>
            <h1 class="text-2xl font-bold text-gray-800">Online Test Editor</h1>
            <p class="text-gray-500 text-sm">Round: {roundId()}</p>
          </div>
          <Show when={settings()?.showResults}>
            <span class="bg-green-100 text-green-800 px-3 py-1 rounded">Results Published</span>
          </Show>
        </div>

        {/* Settings Section */}
        <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 class="text-lg font-semibold mb-4">Test Settings</h2>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
              <input
                type="number"
                value={durationMinutes()}
                onInput={(e) => setDurationMinutes(parseInt(e.currentTarget.value) || 90)}
                class="w-full border rounded px-3 py-2"
                min="1"
              />
            </div>
            <div class="flex items-end gap-4">
              <label class="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={shuffleQuestions()}
                  onChange={(e) => setShuffleQuestions(e.currentTarget.checked)}
                />
                <span class="text-sm">Shuffle questions</span>
              </label>
              <label class="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={shuffleOptions()}
                  onChange={(e) => setShuffleOptions(e.currentTarget.checked)}
                />
                <span class="text-sm">Shuffle options</span>
              </label>
            </div>
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
              <textarea
                value={instructions()}
                onInput={(e) => setInstructions(e.currentTarget.value)}
                class="w-full border rounded px-3 py-2"
                rows="3"
                placeholder="Instructions shown to participants before starting the test"
              />
            </div>
          </div>
          <div class="flex gap-3 mt-4">
            <button
              onClick={saveSettings}
              disabled={savingSettings()}
              class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {savingSettings() ? 'Saving...' : 'Save Settings'}
            </button>
            <Show when={!settings()?.showResults}>
              <button
                onClick={publishResults}
                class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Publish Results
              </button>
            </Show>
          </div>
        </div>

        {/* Questions Section */}
        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-semibold">
              Questions ({questions()?.length || 0})
            </h2>
            <button
              onClick={() => {
                setNewQuestion({
                  number: (questions()?.length || 0) + 1,
                  type: 'SINGLE',
                  content: '',
                  maxScore: 1,
                })
                setShowNewQuestion(true)
              }}
              class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              + Add Question
            </button>
          </div>

          {/* New Question Form */}
          <Show when={showNewQuestion()}>
            <div class="border-2 border-blue-200 rounded-lg p-4 mb-4 bg-blue-50">
              <h3 class="font-medium mb-3">New Question</h3>
              <div class="space-y-3">
                <div class="flex gap-4">
                  <div class="w-20">
                    <label class="block text-sm font-medium text-gray-700 mb-1">Number</label>
                    <input
                      type="number"
                      value={newQuestion().number}
                      onInput={(e) => setNewQuestion({ ...newQuestion(), number: parseInt(e.currentTarget.value) || 1 })}
                      class="w-full border rounded px-3 py-2"
                      min="1"
                    />
                  </div>
                  <div class="flex-1">
                    <label class="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={newQuestion().type}
                      onChange={(e) => setNewQuestion({ ...newQuestion(), type: e.currentTarget.value as QuestionType })}
                      class="w-full border rounded px-3 py-2"
                    >
                      <For each={QUESTION_TYPES}>
                        {(t) => <option value={t.value}>{t.label}</option>}
                      </For>
                    </select>
                  </div>
                  <div class="w-24">
                    <label class="block text-sm font-medium text-gray-700 mb-1">Score</label>
                    <input
                      type="number"
                      value={newQuestion().maxScore}
                      onInput={(e) => setNewQuestion({ ...newQuestion(), maxScore: parseInt(e.currentTarget.value) || 1 })}
                      class="w-full border rounded px-3 py-2"
                      min="1"
                    />
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Content</label>
                  <textarea
                    value={newQuestion().content}
                    onInput={(e) => setNewQuestion({ ...newQuestion(), content: e.currentTarget.value })}
                    class="w-full border rounded px-3 py-2 min-h-[100px]"
                    placeholder="Question text (LaTeX supported: $formula$)"
                  />
                </div>
                <div class="flex gap-2">
                  <button
                    onClick={createQuestion}
                    disabled={creatingQuestion()}
                    class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    {creatingQuestion() ? 'Creating...' : 'Create Question'}
                  </button>
                  <button
                    onClick={() => setShowNewQuestion(false)}
                    class="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </Show>

          {/* Questions List */}
          <Show when={questions.loading}>
            <p class="text-gray-500">Loading questions...</p>
          </Show>

          <Show when={questions()}>
            <Show when={questions()!.length === 0}>
              <p class="text-gray-500 text-center py-8">No questions yet. Click "Add Question" to create one.</p>
            </Show>
            <For each={questions()}>
              {(question) => (
                <QuestionEditor
                  question={question}
                  onUpdate={() => refetch()}
                  onDelete={deleteQuestion}
                />
              )}
            </For>
          </Show>
        </div>

        {/* Results Preview Link */}
        <div class="mt-6 text-center">
          <A
            href={`/online-tests/${roundId()}/results`}
            class="text-blue-600 hover:underline"
          >
            View All Results &rarr;
          </A>
        </div>
      </div>
    </div>
  )
}

export default OnlineTestEditor
