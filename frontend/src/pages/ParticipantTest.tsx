import { type Component, createSignal, createResource, createEffect, For, Show, onCleanup } from 'solid-js'
import { useParams, A } from '@solidjs/router'
import { participantTestApi, type Question } from '../api'

const QuestionView: Component<{
  question: Question
  answers: Map<string, { value?: string; selectedOptions?: string[] }>
  subAnswers: Map<string, { value?: string; selectedOptions?: string[] }>
  onAnswer: (questionId: string, value?: string, selectedOptions?: string[]) => void
  onSubAnswer: (subquestionId: string, value?: string, selectedOptions?: string[]) => void
  questionNumber: number
}> = (props) => {
  const currentAnswer = () => props.answers.get(props.question.id)

  const handleOptionToggle = (optionId: string) => {
    const current = currentAnswer()?.selectedOptions || []
    if (props.question.type === 'SINGLE') {
      props.onAnswer(props.question.id, undefined, [optionId])
    } else if (props.question.type === 'MULTIPLE') {
      const newSelection = current.includes(optionId)
        ? current.filter(id => id !== optionId)
        : [...current, optionId]
      props.onAnswer(props.question.id, undefined, newSelection)
    }
  }

  const handleTextInput = (value: string) => {
    props.onAnswer(props.question.id, value, undefined)
  }

  const handleSubOptionToggle = (subId: string, optionId: string, subType: string) => {
    const currentSub = props.subAnswers.get(subId)
    const current = currentSub?.selectedOptions || []
    if (subType === 'SINGLE') {
      props.onSubAnswer(subId, undefined, [optionId])
    } else if (subType === 'MULTIPLE') {
      const newSelection = current.includes(optionId)
        ? current.filter(id => id !== optionId)
        : [...current, optionId]
      props.onSubAnswer(subId, undefined, newSelection)
    }
  }

  const handleSubTextInput = (subId: string, value: string) => {
    props.onSubAnswer(subId, value, undefined)
  }

  return (
    <div class="bg-white rounded-lg shadow-sm p-6 mb-4">
      <div class="flex items-start gap-4 mb-4">
        <span class="bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-semibold flex-shrink-0">
          {props.questionNumber}
        </span>
        <div class="flex-1">
          <p class="text-gray-800 text-lg whitespace-pre-wrap">{props.question.content}</p>
          <Show when={props.question.imageUrl}>
            <img src={props.question.imageUrl!} alt="Question image" class="mt-3 max-w-full rounded" />
          </Show>
        </div>
        <span class="text-gray-400 text-sm">{props.question.maxScore} pts</span>
      </div>

      {/* Options for SINGLE/MULTIPLE */}
      <Show when={['SINGLE', 'MULTIPLE'].includes(props.question.type)}>
        <div class="space-y-2 ml-12">
          <For each={props.question.options}>
            {(option) => {
              const isSelected = () => (currentAnswer()?.selectedOptions || []).includes(option.id)
              return (
                <label
                  class={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    isSelected()
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type={props.question.type === 'SINGLE' ? 'radio' : 'checkbox'}
                    name={`q-${props.question.id}`}
                    checked={isSelected()}
                    onChange={() => handleOptionToggle(option.id)}
                    class="w-4 h-4 text-indigo-600"
                  />
                  <span class="font-medium text-gray-600">{option.label}.</span>
                  <span class="text-gray-800">{option.content}</span>
                  <Show when={option.imageUrl}>
                    <img src={option.imageUrl!} alt="" class="h-16 ml-auto" />
                  </Show>
                </label>
              )
            }}
          </For>
        </div>
      </Show>

      {/* Input for TEXT/NUMBER */}
      <Show when={['TEXT', 'NUMBER'].includes(props.question.type) && props.question.subquestions.length === 0}>
        <div class="ml-12">
          <input
            type={props.question.type === 'NUMBER' ? 'number' : 'text'}
            value={currentAnswer()?.value || ''}
            onInput={(e) => handleTextInput(e.currentTarget.value)}
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder={props.question.type === 'NUMBER' ? 'Enter a number' : 'Enter your answer'}
          />
        </div>
      </Show>

      {/* Subquestions */}
      <Show when={props.question.subquestions.length > 0}>
        <div class="ml-12 mt-4 space-y-4">
          <For each={props.question.subquestions}>
            {(sub) => {
              const subAnswer = () => props.subAnswers.get(sub.id)
              return (
                <div class="p-4 bg-gray-50 rounded-lg">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="font-medium text-gray-600">{sub.label})</span>
                    <span class="text-gray-800">{sub.content}</span>
                    <span class="text-gray-400 text-sm ml-auto">{sub.maxScore} pts</span>
                  </div>

                  {/* Subquestion options */}
                  <Show when={['SINGLE', 'MULTIPLE'].includes(sub.type)}>
                    <div class="space-y-1 mt-2">
                      <For each={sub.options}>
                        {(opt) => {
                          const isSelected = () => (subAnswer()?.selectedOptions || []).includes(opt.id)
                          return (
                            <label
                              class={`flex items-center gap-2 p-2 rounded border cursor-pointer text-sm ${
                                isSelected()
                                  ? 'border-indigo-500 bg-indigo-50'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <input
                                type={sub.type === 'SINGLE' ? 'radio' : 'checkbox'}
                                name={`sub-${sub.id}`}
                                checked={isSelected()}
                                onChange={() => handleSubOptionToggle(sub.id, opt.id, sub.type)}
                                class="w-4 h-4 text-indigo-600"
                              />
                              <span class="font-medium text-gray-500">{opt.label}.</span>
                              <span>{opt.content}</span>
                            </label>
                          )
                        }}
                      </For>
                    </div>
                  </Show>

                  {/* Subquestion text/number input */}
                  <Show when={['TEXT', 'NUMBER'].includes(sub.type)}>
                    <input
                      type={sub.type === 'NUMBER' ? 'number' : 'text'}
                      value={subAnswer()?.value || ''}
                      onInput={(e) => handleSubTextInput(sub.id, e.currentTarget.value)}
                      class="w-full border border-gray-300 rounded px-3 py-2 mt-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder={sub.type === 'NUMBER' ? 'Enter a number' : 'Enter your answer'}
                    />
                  </Show>
                </div>
              )
            }}
          </For>
        </div>
      </Show>
    </div>
  )
}

const ParticipantTest: Component = () => {
  const params = useParams()
  const roundId = () => params.roundId || ''

  const [attempt, { refetch: refetchAttempt }] = createResource(roundId, async (id) => {
    if (!id) return null
    try {
      return await participantTestApi.getAttempt(id)
    } catch {
      // No attempt yet, start one
      return await participantTestApi.startAttempt(id)
    }
  })

  const [questions] = createResource(
    () => attempt()?.status === 'IN_PROGRESS',
    async (hasAttempt) => {
      const id = roundId()
      if (!hasAttempt || !id) return []
      return participantTestApi.getQuestions(id)
    }
  )

  const [settings] = createResource(roundId, (id) => id ? participantTestApi.getSettings(id) : Promise.resolve(null))

  // Local state for answers
  const [answers, setAnswers] = createSignal(new Map<string, { value?: string; selectedOptions?: string[] }>())
  const [subAnswers, setSubAnswers] = createSignal(new Map<string, { value?: string; selectedOptions?: string[] }>())
  const [submitting, setSubmitting] = createSignal(false)
  const [timeLeft, setTimeLeft] = createSignal<number | null>(null)
  const [saving, setSaving] = createSignal(false)

  // Load existing answers when attempt loads
  createEffect(() => {
    const att = attempt() as { answers?: Array<{ questionId: string; value: string | null; selectedOptions: string[] }>; subquestionAnswers?: Array<{ subquestionId: string; value: string | null; selectedOptions: string[] }> } | null | undefined
    if (att && 'answers' in att && att.answers) {
      const newAnswers = new Map<string, { value?: string; selectedOptions?: string[] }>()
      for (const ans of att.answers) {
        newAnswers.set(ans.questionId, {
          value: ans.value || undefined,
          selectedOptions: ans.selectedOptions,
        })
      }
      setAnswers(newAnswers)
    }
    if (att && 'subquestionAnswers' in att && att.subquestionAnswers) {
      const newSubAnswers = new Map<string, { value?: string; selectedOptions?: string[] }>()
      for (const ans of att.subquestionAnswers) {
        newSubAnswers.set(ans.subquestionId, {
          value: ans.value || undefined,
          selectedOptions: ans.selectedOptions,
        })
      }
      setSubAnswers(newSubAnswers)
    }
  })

  // Timer logic
  createEffect(() => {
    const att = attempt()
    const s = settings()
    if (att?.status === 'IN_PROGRESS' && att?.startedAt && s?.durationMinutes) {
      const startTime = new Date(att.startedAt).getTime()
      const endTime = startTime + s.durationMinutes * 60 * 1000

      const updateTimer = () => {
        const now = Date.now()
        const remaining = Math.max(0, Math.floor((endTime - now) / 1000))
        setTimeLeft(remaining)

        // Auto-submit when time is up
        if (remaining === 0 && att.status === 'IN_PROGRESS') {
          handleSubmit()
        }
      }

      updateTimer()
      const interval = setInterval(updateTimer, 1000)
      onCleanup(() => clearInterval(interval))
    }
  })

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswer = async (questionId: string, value?: string, selectedOptions?: string[]) => {
    setAnswers(prev => {
      const newMap = new Map(prev)
      newMap.set(questionId, { value, selectedOptions })
      return newMap
    })

    // Auto-save to server
    setSaving(true)
    try {
      await participantTestApi.saveAnswer(roundId(), { questionId, value, selectedOptions })
    } catch (e) {
      console.error('Failed to save answer:', e)
    } finally {
      setSaving(false)
    }
  }

  const handleSubAnswer = async (subquestionId: string, value?: string, selectedOptions?: string[]) => {
    setSubAnswers(prev => {
      const newMap = new Map(prev)
      newMap.set(subquestionId, { value, selectedOptions })
      return newMap
    })

    // Auto-save to server
    setSaving(true)
    try {
      await participantTestApi.saveSubquestionAnswer(roundId(), { subquestionId, value, selectedOptions })
    } catch (e) {
      console.error('Failed to save subquestion answer:', e)
    } finally {
      setSaving(false)
    }
  }

  const handleSubmit = async () => {
    if (submitting()) return

    const confirmed = confirm('Are you sure you want to submit? You cannot change your answers after submission.')
    if (!confirmed) return

    setSubmitting(true)
    try {
      await participantTestApi.submitAttempt(roundId())
      await refetchAttempt()
    } catch (e) {
      alert('Failed to submit: ' + (e as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  // Calculate progress
  const progress = () => {
    const qs = questions() || []
    const answered = qs.filter(q => {
      if (q.subquestions.length > 0) {
        return q.subquestions.some(s => {
          const ans = subAnswers().get(s.id)
          return ans?.value || (ans?.selectedOptions && ans.selectedOptions.length > 0)
        })
      }
      const ans = answers().get(q.id)
      return ans?.value || (ans?.selectedOptions && ans.selectedOptions.length > 0)
    }).length
    return { answered, total: qs.length }
  }

  return (
    <div class="min-h-screen bg-gray-100">
      {/* Header with timer */}
      <div class="bg-white shadow-sm sticky top-0 z-10">
        <div class="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
          <div>
            <A href="/participant" class="text-indigo-600 hover:underline text-sm">
              &larr; Back to Dashboard
            </A>
          </div>

          <div class="flex items-center gap-4">
            <Show when={saving()}>
              <span class="text-gray-400 text-sm">Saving...</span>
            </Show>

            <Show when={timeLeft() !== null && attempt()?.status === 'IN_PROGRESS'}>
              <div class={`font-mono text-lg font-semibold ${timeLeft()! < 300 ? 'text-red-600' : 'text-gray-700'}`}>
                {formatTime(timeLeft()!)}
              </div>
            </Show>

            <Show when={attempt()?.status === 'IN_PROGRESS'}>
              <div class="text-sm text-gray-500">
                {progress().answered}/{progress().total} answered
              </div>
              <button
                onClick={handleSubmit}
                disabled={submitting()}
                class="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2 rounded-lg"
              >
                {submitting() ? 'Submitting...' : 'Submit Test'}
              </button>
            </Show>
          </div>
        </div>
      </div>

      <div class="max-w-4xl mx-auto py-6 px-4">
        {/* Instructions */}
        <Show when={settings()?.instructions && attempt()?.status === 'IN_PROGRESS'}>
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 class="font-semibold text-blue-800 mb-2">Instructions</h3>
            <p class="text-blue-700 whitespace-pre-wrap">{settings()!.instructions}</p>
          </div>
        </Show>

        {/* Already submitted */}
        <Show when={attempt()?.status === 'SUBMITTED' || attempt()?.status === 'GRADED'}>
          <div class="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
            <div class="text-green-600 text-5xl mb-4">&#10003;</div>
            <h2 class="text-2xl font-bold text-green-800 mb-2">Test Submitted</h2>
            <p class="text-green-700 mb-4">
              Your test has been submitted successfully.
              {settings()?.showResults
                ? ' Results are available below.'
                : ' Results will be published later.'}
            </p>
            <Show when={attempt()?.totalScore !== null}>
              <div class="inline-block bg-white rounded-lg p-4 shadow-sm">
                <p class="text-3xl font-bold text-green-600">
                  {attempt()!.totalScore} / {attempt()!.maxPossibleScore}
                </p>
                <p class="text-gray-500 text-sm">Your Score</p>
              </div>
            </Show>
            <div class="mt-6">
              <A href="/participant" class="text-indigo-600 hover:underline">
                Return to Dashboard
              </A>
            </div>
          </div>
        </Show>

        {/* Loading */}
        <Show when={attempt.loading || questions.loading}>
          <div class="text-center py-12 text-gray-500">Loading test...</div>
        </Show>

        {/* Questions */}
        <Show when={attempt()?.status === 'IN_PROGRESS' && questions()}>
          <For each={questions()}>
            {(question, index) => (
              <QuestionView
                question={question as unknown as Question}
                answers={answers()}
                subAnswers={subAnswers()}
                onAnswer={handleAnswer}
                onSubAnswer={handleSubAnswer}
                questionNumber={index() + 1}
              />
            )}
          </For>

          {/* Bottom submit button */}
          <div class="text-center mt-8">
            <button
              onClick={handleSubmit}
              disabled={submitting()}
              class="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-8 py-3 rounded-lg text-lg font-semibold"
            >
              {submitting() ? 'Submitting...' : 'Submit Test'}
            </button>
          </div>
        </Show>
      </div>
    </div>
  )
}

export default ParticipantTest
