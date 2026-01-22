import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../../prisma'
import { CreateAppealDto, ResolveAppealDto } from './dto'
import { AppealStatus, SubmissionStatus } from '@prisma/client'

@Injectable()
export class AppealService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAppealDto, participantId: string) {
    // Check if appeal already exists for this submission
    const existing = await this.prisma.appeal.findFirst({
      where: {
        submissionId: dto.submissionId,
        participantId,
      },
    })

    if (existing) {
      throw new ConflictException('Appeal already submitted for this submission')
    }

    const submission = await this.prisma.submission.findUnique({
      where: { id: dto.submissionId },
    })

    if (!submission) {
      throw new NotFoundException('Submission not found')
    }

    const appeal = await this.prisma.appeal.create({
      data: {
        submissionId: dto.submissionId,
        participantId,
        reason: dto.reason,
        scoreBefore: submission.finalScore,
        status: AppealStatus.PENDING,
      },
      include: {
        submission: {
          include: {
            task: { select: { id: true, number: true, title: true } },
          },
        },
      },
    })

    // Update submission status
    await this.prisma.submission.update({
      where: { id: dto.submissionId },
      data: { status: SubmissionStatus.APPEALED },
    })

    return appeal
  }

  async findAll(olympiadId?: string, status?: AppealStatus) {
    return this.prisma.appeal.findMany({
      where: {
        ...(status && { status }),
        ...(olympiadId && { submission: { round: { olympiadId } } }),
      },
      include: {
        participant: {
          select: { id: true, firstName: true, lastName: true, grade: true },
        },
        submission: {
          include: {
            task: { select: { id: true, number: true, title: true, maxScore: true } },
            round: { select: { id: true, name: true } },
            reviews: {
              include: {
                jury: { select: { id: true, firstName: true, lastName: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async findOne(id: string) {
    const appeal = await this.prisma.appeal.findUnique({
      where: { id },
      include: {
        participant: true,
        submission: {
          include: {
            task: true,
            round: { include: { olympiad: true } },
            reviews: {
              include: {
                jury: { select: { id: true, firstName: true, lastName: true } },
              },
            },
          },
        },
      },
    })

    if (!appeal) {
      throw new NotFoundException('Appeal not found')
    }

    return appeal
  }

  async resolve(id: string, dto: ResolveAppealDto) {
    const appeal = await this.findOne(id)

    const updatedAppeal = await this.prisma.appeal.update({
      where: { id },
      data: {
        status: dto.status,
        resolution: dto.resolution,
        scoreAfter: dto.newScore,
      },
    })

    // If accepted and new score provided, update submission
    if (dto.status === AppealStatus.ACCEPTED && dto.newScore !== undefined) {
      await this.prisma.submission.update({
        where: { id: appeal.submissionId },
        data: {
          finalScore: dto.newScore,
          status: SubmissionStatus.FINALIZED,
        },
      })
    } else if (dto.status === AppealStatus.REJECTED) {
      await this.prisma.submission.update({
        where: { id: appeal.submissionId },
        data: { status: SubmissionStatus.FINALIZED },
      })
    }

    return updatedAppeal
  }

  async findByParticipant(participantId: string) {
    return this.prisma.appeal.findMany({
      where: { participantId },
      include: {
        submission: {
          include: {
            task: { select: { id: true, number: true, title: true } },
            round: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async verifySubmissionOwnership(submissionId: string, participantId: string): Promise<boolean> {
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      select: { participantId: true },
    })
    return submission?.participantId === participantId
  }
}
