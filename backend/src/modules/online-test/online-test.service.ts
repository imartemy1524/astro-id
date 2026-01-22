import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../../prisma'
import { CreateQuestionDto, UpdateQuestionDto, CreateOnlineRoundSettingsDto, UpdateOnlineRoundSettingsDto, SubmitAnswerDto, SubmitSubquestionAnswerDto } from './dto'
import { QuestionType, AttemptStatus } from '@prisma/client'

@Injectable()
export class OnlineTestService {
  constructor(private prisma: PrismaService) {}

  // =====================
  // Round Settings
  // =====================

  async createOrUpdateSettings(roundId: string, dto: CreateOnlineRoundSettingsDto) {
    // Verify round exists and is ONLINE type
    const round = await this.prisma.round.findUnique({ where: { id: roundId } })
    if (!round) throw new NotFoundException('Round not found')
    if (round.type !== 'ONLINE') throw new BadRequestException('Round is not an online round')

    return this.prisma.onlineRoundSettings.upsert({
      where: { roundId },
      update: dto,
      create: { roundId, ...dto },
    })
  }

  async getSettings(roundId: string) {
    return this.prisma.onlineRoundSettings.findUnique({ where: { roundId } })
  }

  async publishResults(roundId: string) {
    return this.prisma.onlineRoundSettings.update({
      where: { roundId },
      data: {
        showResults: true,
        resultsPublishedAt: new Date(),
      },
    })
  }

  // =====================
  // Questions
  // =====================

  async createQuestion(roundId: string, dto: CreateQuestionDto) {
    const round = await this.prisma.round.findUnique({ where: { id: roundId } })
    if (!round) throw new NotFoundException('Round not found')
    if (round.type !== 'ONLINE') throw new BadRequestException('Round is not an online round')

    return this.prisma.question.create({
      data: {
        roundId,
        number: dto.number,
        type: dto.type,
        content: dto.content,
        imageUrl: dto.imageUrl,
        maxScore: dto.maxScore || 1,
        explanation: dto.explanation,
        options: dto.options ? {
          create: dto.options.map((opt, idx) => ({
            label: opt.label,
            content: opt.content,
            imageUrl: opt.imageUrl,
            isCorrect: opt.isCorrect,
            order: opt.order ?? idx,
          })),
        } : undefined,
        subquestions: dto.subquestions ? {
          create: dto.subquestions.map((sub) => ({
            label: sub.label,
            content: sub.content,
            type: sub.type,
            maxScore: sub.maxScore || 1,
            correctAnswer: sub.correctAnswer,
            tolerance: sub.tolerance,
            options: sub.options ? {
              create: sub.options.map((opt, idx) => ({
                label: opt.label,
                content: opt.content,
                isCorrect: opt.isCorrect,
                order: opt.order ?? idx,
              })),
            } : undefined,
          })),
        } : undefined,
      },
      include: {
        options: { orderBy: { order: 'asc' } },
        subquestions: {
          include: { options: { orderBy: { order: 'asc' } } },
        },
      },
    })
  }

  async getQuestions(roundId: string) {
    return this.prisma.question.findMany({
      where: { roundId },
      include: {
        options: { orderBy: { order: 'asc' } },
        subquestions: {
          include: { options: { orderBy: { order: 'asc' } } },
        },
      },
      orderBy: { number: 'asc' },
    })
  }

  async getQuestion(questionId: string) {
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
      include: {
        options: { orderBy: { order: 'asc' } },
        subquestions: {
          include: { options: { orderBy: { order: 'asc' } } },
        },
      },
    })
    if (!question) throw new NotFoundException('Question not found')
    return question
  }

  async updateQuestion(questionId: string, dto: UpdateQuestionDto) {
    await this.getQuestion(questionId)
    return this.prisma.question.update({
      where: { id: questionId },
      data: dto,
      include: {
        options: { orderBy: { order: 'asc' } },
        subquestions: {
          include: { options: { orderBy: { order: 'asc' } } },
        },
      },
    })
  }

  async deleteQuestion(questionId: string) {
    await this.getQuestion(questionId)
    return this.prisma.question.delete({ where: { id: questionId } })
  }

  // =====================
  // Question Options
  // =====================

  async addOption(questionId: string, dto: { label: string; content: string; imageUrl?: string; isCorrect: boolean }) {
    await this.getQuestion(questionId)
    const maxOrder = await this.prisma.questionOption.aggregate({
      where: { questionId },
      _max: { order: true },
    })
    return this.prisma.questionOption.create({
      data: {
        questionId,
        label: dto.label,
        content: dto.content,
        imageUrl: dto.imageUrl,
        isCorrect: dto.isCorrect,
        order: (maxOrder._max.order ?? -1) + 1,
      },
    })
  }

  async updateOption(optionId: string, dto: { label?: string; content?: string; imageUrl?: string; isCorrect?: boolean }) {
    return this.prisma.questionOption.update({
      where: { id: optionId },
      data: dto,
    })
  }

  async deleteOption(optionId: string) {
    return this.prisma.questionOption.delete({ where: { id: optionId } })
  }

  // =====================
  // Participant Attempts
  // =====================

  async startAttempt(participantId: string, roundId: string) {
    // Check if round exists and is online
    const round = await this.prisma.round.findUnique({
      where: { id: roundId },
      include: { olympiad: true },
    })
    if (!round) throw new NotFoundException('Round not found')
    if (round.type !== 'ONLINE') throw new BadRequestException('Not an online round')

    // Check if round is active
    const now = new Date()
    if (now < round.startTime) throw new ForbiddenException('Round has not started yet')
    if (round.endTime && now > round.endTime) {
      const settings = await this.getSettings(roundId)
      if (!settings?.allowLateSubmit) {
        throw new ForbiddenException('Round has ended')
      }
    }

    // Check for existing attempt
    const existing = await this.prisma.onlineAttempt.findUnique({
      where: { participantId_roundId: { participantId, roundId } },
    })
    if (existing) {
      if (existing.status === 'SUBMITTED' || existing.status === 'GRADED') {
        throw new BadRequestException('You have already submitted this test')
      }
      return existing
    }

    // Calculate max possible score
    const questions = await this.prisma.question.findMany({
      where: { roundId },
      include: { subquestions: true },
    })
    const maxScore = questions.reduce((sum, q) => {
      const subScore = q.subquestions.reduce((s, sub) => s + sub.maxScore, 0)
      return sum + q.maxScore + subScore
    }, 0)

    return this.prisma.onlineAttempt.create({
      data: {
        participantId,
        roundId,
        status: 'IN_PROGRESS',
        maxPossibleScore: maxScore,
      },
    })
  }

  async getAttempt(participantId: string, roundId: string) {
    const attempt = await this.prisma.onlineAttempt.findUnique({
      where: { participantId_roundId: { participantId, roundId } },
      include: {
        answers: true,
        subquestionAnswers: true,
      },
    })
    if (!attempt) throw new NotFoundException('No attempt found')
    return attempt
  }

  async getQuestionsForParticipant(participantId: string, roundId: string) {
    // Verify attempt exists
    await this.getAttempt(participantId, roundId)

    const settings = await this.getSettings(roundId)
    let questions = await this.prisma.question.findMany({
      where: { roundId },
      include: {
        options: {
          orderBy: settings?.shuffleOptions ? undefined : { order: 'asc' },
          select: { id: true, label: true, content: true, imageUrl: true },
        },
        subquestions: {
          include: {
            options: {
              orderBy: settings?.shuffleOptions ? undefined : { order: 'asc' },
              select: { id: true, label: true, content: true },
            },
          },
        },
      },
      orderBy: settings?.shuffleQuestions ? undefined : { number: 'asc' },
    })

    // Shuffle if needed (simple Fisher-Yates)
    if (settings?.shuffleQuestions) {
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[questions[i], questions[j]] = [questions[j], questions[i]]
      }
    }

    return questions
  }

  async saveAnswer(participantId: string, roundId: string, dto: SubmitAnswerDto) {
    const attempt = await this.getAttempt(participantId, roundId)
    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Test already submitted')
    }

    return this.prisma.answer.upsert({
      where: { attemptId_questionId: { attemptId: attempt.id, questionId: dto.questionId } },
      update: {
        value: dto.value,
        selectedOptions: dto.selectedOptions || [],
      },
      create: {
        attemptId: attempt.id,
        questionId: dto.questionId,
        value: dto.value,
        selectedOptions: dto.selectedOptions || [],
      },
    })
  }

  async saveSubquestionAnswer(participantId: string, roundId: string, dto: SubmitSubquestionAnswerDto) {
    const attempt = await this.getAttempt(participantId, roundId)
    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Test already submitted')
    }

    return this.prisma.subquestionAnswer.upsert({
      where: { attemptId_subquestionId: { attemptId: attempt.id, subquestionId: dto.subquestionId } },
      update: {
        value: dto.value,
        selectedOptions: dto.selectedOptions || [],
      },
      create: {
        attemptId: attempt.id,
        subquestionId: dto.subquestionId,
        value: dto.value,
        selectedOptions: dto.selectedOptions || [],
      },
    })
  }

  async submitAttempt(participantId: string, roundId: string) {
    const attempt = await this.getAttempt(participantId, roundId)
    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Test already submitted')
    }

    // Auto-grade where possible
    await this.autoGradeAttempt(attempt.id)

    return this.prisma.onlineAttempt.update({
      where: { id: attempt.id },
      data: {
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
    })
  }

  private async autoGradeAttempt(attemptId: string) {
    // Get all answers with their questions
    const answers = await this.prisma.answer.findMany({
      where: { attemptId },
      include: {
        question: {
          include: { options: true },
        },
      },
    })

    for (const answer of answers) {
      const q = answer.question
      let score: number | null = null
      let isCorrect: boolean | null = null

      if (q.type === 'SINGLE') {
        const correctOption = q.options.find((o) => o.isCorrect)
        if (correctOption && answer.selectedOptions.length === 1) {
          isCorrect = answer.selectedOptions[0] === correctOption.id
          score = isCorrect ? q.maxScore : 0
        }
      } else if (q.type === 'MULTIPLE') {
        const correctIds = new Set(q.options.filter((o) => o.isCorrect).map((o) => o.id))
        const selectedIds = new Set(answer.selectedOptions)
        isCorrect = correctIds.size === selectedIds.size && [...correctIds].every((id) => selectedIds.has(id))
        score = isCorrect ? q.maxScore : 0
      }
      // TEXT and NUMBER require manual grading or more complex logic

      if (score !== null) {
        await this.prisma.answer.update({
          where: { id: answer.id },
          data: { score, isCorrect },
        })
      }
    }

    // Similar logic for subquestion answers...
    const subAnswers = await this.prisma.subquestionAnswer.findMany({
      where: { attemptId },
      include: {
        subquestion: {
          include: { options: true },
        },
      },
    })

    for (const answer of subAnswers) {
      const sub = answer.subquestion
      let score: number | null = null
      let isCorrect: boolean | null = null

      if (sub.type === 'SINGLE') {
        const correctOption = sub.options.find((o) => o.isCorrect)
        if (correctOption && answer.selectedOptions.length === 1) {
          isCorrect = answer.selectedOptions[0] === correctOption.id
          score = isCorrect ? sub.maxScore : 0
        }
      } else if (sub.type === 'MULTIPLE') {
        const correctIds = new Set(sub.options.filter((o) => o.isCorrect).map((o) => o.id))
        const selectedIds = new Set(answer.selectedOptions)
        isCorrect = correctIds.size === selectedIds.size && [...correctIds].every((id) => selectedIds.has(id))
        score = isCorrect ? sub.maxScore : 0
      } else if (sub.type === 'NUMBER' && sub.correctAnswer && answer.value) {
        const correct = parseFloat(sub.correctAnswer)
        const given = parseFloat(answer.value)
        const tolerance = sub.tolerance ?? 0
        isCorrect = Math.abs(correct - given) <= tolerance
        score = isCorrect ? sub.maxScore : 0
      }

      if (score !== null) {
        await this.prisma.subquestionAnswer.update({
          where: { id: answer.id },
          data: { score, isCorrect },
        })
      }
    }

    // Calculate total score
    const allAnswers = await this.prisma.answer.findMany({ where: { attemptId } })
    const allSubAnswers = await this.prisma.subquestionAnswer.findMany({ where: { attemptId } })
    const totalScore =
      allAnswers.reduce((sum, a) => sum + (a.score ?? 0), 0) +
      allSubAnswers.reduce((sum, a) => sum + (a.score ?? 0), 0)

    await this.prisma.onlineAttempt.update({
      where: { id: attemptId },
      data: { totalScore },
    })
  }

  // =====================
  // Results
  // =====================

  async getResults(participantId: string, roundId: string) {
    const settings = await this.getSettings(roundId)
    if (!settings?.showResults) {
      throw new ForbiddenException('Results are not yet published')
    }

    const attempt = await this.prisma.onlineAttempt.findUnique({
      where: { participantId_roundId: { participantId, roundId } },
      include: {
        answers: {
          include: {
            question: {
              include: { options: true },
            },
          },
        },
        subquestionAnswers: {
          include: {
            subquestion: {
              include: { options: true },
            },
          },
        },
      },
    })

    if (!attempt) throw new NotFoundException('No attempt found')
    return attempt
  }

  async getRoundResults(roundId: string) {
    return this.prisma.onlineAttempt.findMany({
      where: { roundId },
      include: {
        answers: true,
        subquestionAnswers: true,
      },
      orderBy: { totalScore: 'desc' },
    })
  }
}
