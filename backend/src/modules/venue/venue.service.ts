import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../../prisma'
import { CreateVenueDto, UpdateVenueDto } from './dto'

@Injectable()
export class VenueService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateVenueDto & { organizerId: string }) {
    return this.prisma.venue.create({
      data: {
        olympiadId: dto.olympiadId,
        name: dto.name,
        address: dto.address,
        timezone: dto.timezone || 'Europe/Kiev',
        organizerId: dto.organizerId,
      },
      include: {
        organizer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    })
  }

  async findAll(olympiadId?: string) {
    return this.prisma.venue.findMany({
      where: olympiadId ? { olympiadId } : undefined,
      include: {
        olympiad: { select: { id: true, name: true } },
        organizer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        _count: { select: { participants: true } },
      },
      orderBy: { name: 'asc' },
    })
  }

  async findOne(id: string) {
    const venue = await this.prisma.venue.findUnique({
      where: { id },
      include: {
        olympiad: true,
        organizer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        participants: {
          orderBy: [{ grade: 'asc' }, { lastName: 'asc' }],
        },
      },
    })

    if (!venue) {
      throw new NotFoundException('Venue not found')
    }

    return venue
  }

  async findByOrganizer(organizerId: string) {
    return this.prisma.venue.findMany({
      where: { organizerId },
      include: {
        olympiad: { select: { id: true, name: true, startDate: true, endDate: true } },
        _count: { select: { participants: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async update(id: string, dto: UpdateVenueDto) {
    await this.findOne(id)

    return this.prisma.venue.update({
      where: { id },
      data: dto,
      include: {
        organizer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    })
  }

  async remove(id: string) {
    await this.findOne(id)
    return this.prisma.venue.delete({ where: { id } })
  }
}
