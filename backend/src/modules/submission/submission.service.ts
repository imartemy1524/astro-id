import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../../prisma'
import { CreateSubmissionDto } from './dto'
import { SubmissionStatus } from '@prisma/client'

@Injectable()
export class SubmissionService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSubmissionDto) {
    return this.prisma.submission.create({
      data: {
        participantId: dto.participantId,
        taskId: dto.taskId,
        roundId: dto.roundId,
        fileUrl: dto.fileUrl,
        pageCount: dto.pageCount,
        status: SubmissionStatus.PENDING,
      },
      include: {
        participant: { select: { id: true, firstName: true, lastName: true, grade: true } },
        task: { select: { id: true, number: true, title: true, maxScore: true } },
      },
    })
  }

  async findAll(roundId?: string, taskId?: string, status?: SubmissionStatus) {
    return this.prisma.submission.findMany({
      where: {
        ...(roundId && { roundId }),
        ...(taskId && { taskId }),
        ...(status && { status }),
      },
      include: {
        participant: {
          select: { id: true, firstName: true, lastName: true, grade: true, venue: { select: { name: true } } },
        },
        task: { select: { id: true, number: true, title: true, maxScore: true } },
        reviews: {
          include: {
            jury: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async findOne(id: string) {
    const submission = await this.prisma.submission.findUnique({
      where: { id },
      include: {
        participant: {
          include: { venue: { select: { id: true, name: true } } },
        },
        task: true,
        round: { select: { id: true, name: true, olympiadId: true } },
        reviews: {
          include: {
            jury: { select: { id: true, firstName: true, lastName: true } },
          },
        },
        appeals: true,
      },
    })

    if (!submission) {
      throw new NotFoundException('Submission not found')
    }

    return submission
  }

  async updateStatus(id: string, status: SubmissionStatus) {
    await this.findOne(id)
    return this.prisma.submission.update({
      where: { id },
      data: { status },
    })
  }

  async updateFileUrl(id: string, fileUrl: string, pageCount?: number) {
    await this.findOne(id)
    return this.prisma.submission.update({
      where: { id },
      data: { fileUrl, pageCount },
    })
  }

  async setFinalScore(id: string, finalScore: number) {
    await this.findOne(id)
    return this.prisma.submission.update({
      where: { id },
      data: { finalScore, status: SubmissionStatus.FINALIZED },
    })
  }

  async getForGrading(roundId: string, juryId: string) {
    // Get submissions that need review by this jury member
    const reviewed = await this.prisma.review.findMany({
      where: { juryId },
      select: { submissionId: true },
    })

    const reviewedIds = reviewed.map((r) => r.submissionId)

    return this.prisma.submission.findMany({
      where: {
        roundId,
        id: { notIn: reviewedIds },
        status: { in: [SubmissionStatus.PENDING, SubmissionStatus.UNDER_REVIEW] },
      },
      include: {
        participant: { select: { id: true, firstName: true, lastName: true, grade: true } },
        task: { select: { id: true, number: true, title: true, maxScore: true, criteria: true } },
      },
      orderBy: [{ task: { number: 'asc' } }, { createdAt: 'asc' }],
    })
  }

  async getNeedingReconciliation(roundId: string) {
    const submissions = await this.prisma.submission.findMany({
      where: {
        roundId,
        status: SubmissionStatus.REVIEWED,
      },
      include: {
        participant: { select: { id: true, firstName: true, lastName: true, grade: true } },
        task: { select: { id: true, number: true, title: true, maxScore: true } },
        reviews: {
          where: { isArbitration: false },
          include: {
            jury: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    })

    // Filter to those with score discrepancies
    return submissions.filter((s) => {
      if (s.reviews.length < 2) return false
      const scores = s.reviews.map((r) => r.score)
      const maxDiff = Math.max(...scores) - Math.min(...scores)
      return maxDiff > 2 // Threshold for reconciliation
    })
  }
}
