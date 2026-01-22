import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../../prisma'
import { CreateOlympiadDto, UpdateOlympiadDto, CreateRoundDto, CreateTaskDto } from './dto'

@Injectable()
export class OlympiadService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateOlympiadDto) {
    return this.prisma.olympiad.create({
      data: {
        name: dto.name,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
      },
    })
  }

  async findAll() {
    return this.prisma.olympiad.findMany({
      include: {
        _count: {
          select: {
            rounds: true,
            venues: true,
          },
        },
      },
      orderBy: { startDate: 'desc' },
    })
  }

  async findOne(id: string) {
    const olympiad = await this.prisma.olympiad.findUnique({
      where: { id },
      include: {
        rounds: {
          include: {
            _count: {
              select: { tasks: true, submissions: true },
            },
          },
          orderBy: { startTime: 'asc' },
        },
        venues: {
          include: {
            organizer: {
              select: { id: true, firstName: true, lastName: true, email: true },
            },
            _count: {
              select: { participants: true },
            },
          },
        },
      },
    })

    if (!olympiad) {
      throw new NotFoundException('Olympiad not found')
    }

    return olympiad
  }

  async update(id: string, dto: UpdateOlympiadDto) {
    await this.findOne(id)

    return this.prisma.olympiad.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.startDate && { startDate: new Date(dto.startDate) }),
        ...(dto.endDate && { endDate: new Date(dto.endDate) }),
      },
    })
  }

  async remove(id: string) {
    await this.findOne(id)
    return this.prisma.olympiad.delete({ where: { id } })
  }

  async createRound(olympiadId: string, dto: CreateRoundDto) {
    await this.findOne(olympiadId)

    return this.prisma.round.create({
      data: {
        olympiadId,
        name: dto.name,
        type: dto.type,
        startTime: new Date(dto.startTime),
        endTime: dto.endTime ? new Date(dto.endTime) : null,
      },
    })
  }

  async getRounds(olympiadId: string) {
    return this.prisma.round.findMany({
      where: { olympiadId },
      include: {
        tasks: { orderBy: { number: 'asc' } },
        _count: { select: { submissions: true } },
      },
      orderBy: { startTime: 'asc' },
    })
  }

  async getStats(olympiadId: string) {
    const [venues, participants, submissions, reviews] = await Promise.all([
      this.prisma.venue.count({ where: { olympiadId } }),
      this.prisma.participant.count({
        where: { venue: { olympiadId } },
      }),
      this.prisma.submission.count({
        where: { round: { olympiadId } },
      }),
      this.prisma.review.count({
        where: { submission: { round: { olympiadId } } },
      }),
    ])

    return { venues, participants, submissions, reviews }
  }

  async createTask(roundId: string, dto: CreateTaskDto) {
    const round = await this.prisma.round.findUnique({ where: { id: roundId } })
    if (!round) {
      throw new NotFoundException('Round not found')
    }

    return this.prisma.task.create({
      data: {
        roundId,
        number: dto.number,
        title: dto.title,
        maxScore: dto.maxScore,
        criteria: dto.criteria,
      },
    })
  }

  async getTasks(roundId: string) {
    return this.prisma.task.findMany({
      where: { roundId },
      orderBy: { number: 'asc' },
    })
  }

  async deleteTask(taskId: string) {
    return this.prisma.task.delete({ where: { id: taskId } })
  }

  async getRound(roundId: string) {
    const round = await this.prisma.round.findUnique({
      where: { id: roundId },
      include: {
        olympiad: { select: { id: true, name: true } },
        tasks: { orderBy: { number: 'asc' } },
        _count: { select: { submissions: true } },
      },
    })

    if (!round) {
      throw new NotFoundException('Round not found')
    }

    return round
  }

  async deleteRound(roundId: string) {
    await this.getRound(roundId)
    return this.prisma.round.delete({ where: { id: roundId } })
  }
}
