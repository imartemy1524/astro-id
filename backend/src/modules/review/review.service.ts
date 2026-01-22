import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../../prisma'
import { CreateReviewDto } from './dto'
import { SubmissionStatus } from '@prisma/client'

@Injectable()
export class ReviewService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateReviewDto, juryId: string) {
    // Check if jury already reviewed this submission
    const existing = await this.prisma.review.findUnique({
      where: {
        submissionId_juryId: {
          submissionId: dto.submissionId,
          juryId,
        },
      },
    })

    if (existing && !dto.isArbitration) {
      throw new ConflictException('You have already reviewed this submission')
    }

    const review = await this.prisma.review.create({
      data: {
        submissionId: dto.submissionId,
        juryId,
        score: dto.score,
        comment: dto.comment,
        isArbitration: dto.isArbitration || false,
      },
      include: {
        jury: { select: { id: true, firstName: true, lastName: true } },
        submission: {
          include: {
            task: { select: { maxScore: true } },
            reviews: true,
          },
        },
      },
    })

    // Update submission status based on review count
    const reviewCount = review.submission.reviews.length
    if (reviewCount >= 2) {
      await this.prisma.submission.update({
        where: { id: dto.submissionId },
        data: { status: SubmissionStatus.REVIEWED },
      })
    } else {
      await this.prisma.submission.update({
        where: { id: dto.submissionId },
        data: { status: SubmissionStatus.UNDER_REVIEW },
      })
    }

    return review
  }

  async findBySubmission(submissionId: string) {
    return this.prisma.review.findMany({
      where: { submissionId },
      include: {
        jury: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'asc' },
    })
  }

  async findByJury(juryId: string, roundId?: string) {
    return this.prisma.review.findMany({
      where: {
        juryId,
        ...(roundId && { submission: { roundId } }),
      },
      include: {
        submission: {
          include: {
            participant: { select: { id: true, firstName: true, lastName: true, grade: true } },
            task: { select: { id: true, number: true, title: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async update(id: string, score: number, comment?: string) {
    const review = await this.prisma.review.findUnique({ where: { id } })

    if (!review) {
      throw new NotFoundException('Review not found')
    }

    return this.prisma.review.update({
      where: { id },
      data: { score, comment },
      include: {
        jury: { select: { id: true, firstName: true, lastName: true } },
      },
    })
  }

  async getJuryStats(juryId: string, olympiadId?: string) {
    const where = {
      juryId,
      ...(olympiadId && { submission: { round: { olympiadId } } }),
    }

    const [total, today] = await Promise.all([
      this.prisma.review.count({ where }),
      this.prisma.review.count({
        where: {
          ...where,
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ])

    return { total, today }
  }
}
