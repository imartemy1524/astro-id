import { api } from './client'

// Types
export type QuestionType = 'TEXT' | 'NUMBER' | 'SINGLE' | 'MULTIPLE' | 'MATCHING'

export interface OnlineRoundSettings {
  id: string
  roundId: string
  durationMinutes: number | null
  shuffleQuestions: boolean
  shuffleOptions: boolean
  showResults: boolean
  resultsPublishedAt: string | null
  allowLateSubmit: boolean
  instructions: string | null
}

export interface QuestionOption {
  id: string
  questionId?: string
  subquestionId?: string
  label: string
  content: string
  imageUrl: string | null
  isCorrect: boolean
  order: number
}

export interface Subquestion {
  id: string
  questionId: string
  label: string
  content: string
  type: QuestionType
  maxScore: number
  correctAnswer: string | null
  tolerance: number | null
  options: QuestionOption[]
}

export interface Question {
  id: string
  roundId: string
  number: number
  type: QuestionType
  content: string
  imageUrl: string | null
  maxScore: number
  explanation: string | null
  options: QuestionOption[]
  subquestions: Subquestion[]
}

export interface OnlineAttempt {
  id: string
  participantId: string
  roundId: string
  startedAt: string
  submittedAt: string | null
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | 'PUBLISHED'
  totalScore: number | null
  maxPossibleScore: number
}

export interface Answer {
  id: string
  attemptId: string
  questionId: string
  value: string | null
  selectedOptions: string[]
  score: number | null
  isCorrect: boolean | null
}

export interface SubquestionAnswer {
  id: string
  attemptId: string
  subquestionId: string
  value: string | null
  selectedOptions: string[]
  score: number | null
  isCorrect: boolean | null
}

// Admin/Organizer API
export const onlineTestsApi = {
  // Settings
  createOrUpdateSettings: (roundId: string, data: Partial<OnlineRoundSettings>) =>
    api.post<OnlineRoundSettings>(`/online-tests/rounds/${roundId}/settings`, data),

  getSettings: (roundId: string) =>
    api.get<OnlineRoundSettings | null>(`/online-tests/rounds/${roundId}/settings`),

  publishResults: (roundId: string) =>
    api.post<OnlineRoundSettings>(`/online-tests/rounds/${roundId}/publish-results`),

  // Questions
  createQuestion: (roundId: string, data: {
    number: number
    type: QuestionType
    content: string
    imageUrl?: string
    maxScore?: number
    explanation?: string
    options?: Array<{
      label: string
      content: string
      imageUrl?: string
      isCorrect: boolean
      order?: number
    }>
    subquestions?: Array<{
      label: string
      content: string
      type: QuestionType
      maxScore?: number
      correctAnswer?: string
      tolerance?: number
      options?: Array<{
        label: string
        content: string
        isCorrect: boolean
        order?: number
      }>
    }>
  }) => api.post<Question>(`/online-tests/rounds/${roundId}/questions`, data),

  getQuestions: (roundId: string) =>
    api.get<Question[]>(`/online-tests/rounds/${roundId}/questions`),

  getQuestion: (questionId: string) =>
    api.get<Question>(`/online-tests/questions/${questionId}`),

  updateQuestion: (questionId: string, data: Partial<{
    number: number
    type: QuestionType
    content: string
    imageUrl: string
    maxScore: number
    explanation: string
  }>) => api.put<Question>(`/online-tests/questions/${questionId}`, data),

  deleteQuestion: (questionId: string) =>
    api.delete<Question>(`/online-tests/questions/${questionId}`),

  // Options
  addOption: (questionId: string, data: {
    label: string
    content: string
    imageUrl?: string
    isCorrect: boolean
  }) => api.post<QuestionOption>(`/online-tests/questions/${questionId}/options`, data),

  updateOption: (optionId: string, data: Partial<{
    label: string
    content: string
    imageUrl: string
    isCorrect: boolean
  }>) => api.put<QuestionOption>(`/online-tests/options/${optionId}`, data),

  deleteOption: (optionId: string) =>
    api.delete<QuestionOption>(`/online-tests/options/${optionId}`),

  // Admin Results
  getRoundResults: (roundId: string) =>
    api.get<Array<OnlineAttempt & { answers: Answer[]; subquestionAnswers: SubquestionAnswer[] }>>(
      `/online-tests/rounds/${roundId}/all-results`
    ),
}

// Participant API
export const participantTestApi = {
  getSettings: (roundId: string) =>
    api.participantGet<OnlineRoundSettings | null>(`/online-tests/rounds/${roundId}/my-settings`),

  startAttempt: (roundId: string) =>
    api.participantPost<OnlineAttempt>(`/online-tests/rounds/${roundId}/start`),

  getAttempt: (roundId: string) =>
    api.participantGet<OnlineAttempt & { answers: Answer[]; subquestionAnswers: SubquestionAnswer[] }>(
      `/online-tests/rounds/${roundId}/attempt`
    ),

  getQuestions: (roundId: string) =>
    api.participantGet<Array<Omit<Question, 'explanation'> & {
      options: Array<Omit<QuestionOption, 'isCorrect'>>
      subquestions: Array<Omit<Subquestion, 'correctAnswer' | 'tolerance'> & {
        options: Array<Omit<QuestionOption, 'isCorrect'>>
      }>
    }>>(`/online-tests/rounds/${roundId}/my-questions`),

  saveAnswer: (roundId: string, data: {
    questionId: string
    value?: string
    selectedOptions?: string[]
  }) => api.participantPost<Answer>(`/online-tests/rounds/${roundId}/answers`, data),

  saveSubquestionAnswer: (roundId: string, data: {
    subquestionId: string
    value?: string
    selectedOptions?: string[]
  }) => api.participantPost<SubquestionAnswer>(`/online-tests/rounds/${roundId}/subquestion-answers`, data),

  submitAttempt: (roundId: string) =>
    api.participantPost<OnlineAttempt>(`/online-tests/rounds/${roundId}/submit`),

  getResults: (roundId: string) =>
    api.participantGet<OnlineAttempt & {
      answers: Array<Answer & { question: Question }>
      subquestionAnswers: Array<SubquestionAnswer & { subquestion: Subquestion }>
    }>(`/online-tests/rounds/${roundId}/results`),
}
