import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../../prisma'
import { CreateParticipantDto, BulkImportDto } from './dto'
import * as bcrypt from 'bcrypt'
import { randomBytes } from 'crypto'

@Injectable()
export class ParticipantService {
  constructor(private prisma: PrismaService) {}

  private generateCredentials() {
    const login = `p${Date.now().toString(36)}${randomBytes(3).toString('hex')}`
    const password = randomBytes(4).toString('hex')
    return { login, password }
  }

  async create(dto: CreateParticipantDto) {
    const { login, password } = this.generateCredentials()
    const passwordHash = await bcrypt.hash(password, 10)

    const participant = await this.prisma.participant.create({
      data: {
        venueId: dto.venueId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        middleName: dto.middleName,
        grade: dto.grade,
        school: dto.school,
        login,
        passwordHash,
      },
      select: {
        id: true,
        venueId: true,
        firstName: true,
        lastName: true,
        middleName: true,
        grade: true,
        school: true,
        login: true,
        createdAt: true,
        updatedAt: true,
        venue: { select: { id: true, name: true } },
      },
    })

    return { ...participant, generatedPassword: password }
  }

  async bulkImport(dto: BulkImportDto) {
    const results = await Promise.all(
      dto.participants.map(async (p) => {
        const { login, password } = this.generateCredentials()
        const passwordHash = await bcrypt.hash(password, 10)

        const participant = await this.prisma.participant.create({
          data: {
            venueId: dto.venueId,
            firstName: p.firstName,
            lastName: p.lastName,
            middleName: p.middleName,
            grade: p.grade,
            school: p.school,
            login,
            passwordHash,
          },
        })

        return {
          id: participant.id,
          firstName: participant.firstName,
          lastName: participant.lastName,
          grade: participant.grade,
          login,
          password,
        }
      }),
    )

    return { imported: results.length, credentials: results }
  }

  async findAll(venueId?: string, olympiadId?: string) {
    return this.prisma.participant.findMany({
      where: {
        ...(venueId && { venueId }),
        ...(olympiadId && { venue: { olympiadId } }),
      },
      select: {
        id: true,
        venueId: true,
        firstName: true,
        lastName: true,
        middleName: true,
        grade: true,
        school: true,
        login: true,
        createdAt: true,
        updatedAt: true,
        venue: { select: { id: true, name: true, olympiadId: true } },
        _count: { select: { submissions: true } },
      },
      orderBy: [{ grade: 'asc' }, { lastName: 'asc' }],
    })
  }

  async findOne(id: string) {
    const participant = await this.prisma.participant.findUnique({
      where: { id },
      select: {
        id: true,
        venueId: true,
        firstName: true,
        lastName: true,
        middleName: true,
        grade: true,
        school: true,
        login: true,
        createdAt: true,
        updatedAt: true,
        venue: {
          include: {
            olympiad: { select: { id: true, name: true } },
          },
        },
        submissions: {
          include: {
            task: true,
            reviews: {
              include: {
                jury: { select: { id: true, firstName: true, lastName: true } },
              },
            },
          },
        },
      },
    })

    if (!participant) {
      throw new NotFoundException('Participant not found')
    }

    return participant
  }

  async remove(id: string) {
    await this.findOne(id)
    return this.prisma.participant.delete({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        login: true,
      },
    })
  }

  async resetPassword(id: string) {
    await this.findOne(id)
    const password = randomBytes(4).toString('hex')
    const passwordHash = await bcrypt.hash(password, 10)

    await this.prisma.participant.update({
      where: { id },
      data: { passwordHash },
    })

    return { password }
  }

  async getCredentialsSheet(venueId: string) {
    const participants = await this.prisma.participant.findMany({
      where: { venueId },
      select: {
        firstName: true,
        lastName: true,
        grade: true,
        login: true,
      },
      orderBy: [{ grade: 'asc' }, { lastName: 'asc' }],
    })

    return participants
  }

  async getResults(participantId: string) {
    const submissions = await this.prisma.submission.findMany({
      where: { participantId },
      include: {
        task: {
          select: {
            id: true,
            number: true,
            title: true,
            maxScore: true,
          },
        },
        round: {
          select: {
            id: true,
            name: true,
            type: true,
            olympiad: { select: { id: true, name: true } },
          },
        },
        reviews: {
          select: {
            id: true,
            score: true,
            comment: true,
            isArbitration: true,
            createdAt: true,
          },
        },
      },
      orderBy: [
        { round: { startTime: 'asc' } },
        { task: { number: 'asc' } },
      ],
    })

    return submissions.map((sub) => ({
      id: sub.id,
      task: sub.task,
      round: sub.round,
      status: sub.status,
      finalScore: sub.finalScore,
      reviewCount: sub.reviews.length,
      averageScore:
        sub.reviews.length > 0
          ? sub.reviews.reduce((sum, r) => sum + r.score, 0) / sub.reviews.length
          : null,
    }))
  }

  async getAppeals(participantId: string) {
    return this.prisma.appeal.findMany({
      where: {
        submission: { participantId },
      },
      include: {
        submission: {
          select: {
            id: true,
            task: { select: { id: true, number: true, title: true } },
            round: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async getOnlineRounds(participantId: string) {
    // Get participant's olympiad through venue
    const participant = await this.prisma.participant.findUnique({
      where: { id: participantId },
      include: {
        venue: {
          include: {
            olympiad: true,
          },
        },
      },
    })

    if (!participant) {
      throw new NotFoundException('Participant not found')
    }

    // Get all online rounds for the olympiad
    const rounds = await this.prisma.round.findMany({
      where: {
        olympiadId: participant.venue.olympiadId,
        type: 'ONLINE',
      },
      include: {
        onlineSettings: true,
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { startTime: 'asc' },
    })

    // Check for existing attempts
    const attempts = await this.prisma.onlineAttempt.findMany({
      where: {
        participantId,
        roundId: { in: rounds.map((r) => r.id) },
      },
    })

    const attemptsByRound = new Map(attempts.map((a) => [a.roundId, a]))

    // Return rounds with attempt status
    return rounds.map((round) => {
      const attempt = attemptsByRound.get(round.id)
      const now = new Date()
      const isActive = now >= round.startTime && (!round.endTime || now <= round.endTime)

      return {
        id: round.id,
        name: round.name,
        startTime: round.startTime,
        endTime: round.endTime,
        questionCount: round._count.questions,
        durationMinutes: round.onlineSettings?.durationMinutes,
        isActive,
        attempt: attempt
          ? {
              id: attempt.id,
              status: attempt.status,
              startedAt: attempt.startedAt,
              submittedAt: attempt.submittedAt,
              totalScore: attempt.totalScore,
              maxPossibleScore: attempt.maxPossibleScore,
            }
          : null,
      }
    })
  }
}
