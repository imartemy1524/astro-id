import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { PrismaService } from '../../prisma'
import { RegisterDto, LoginDto, ParticipantLoginDto } from './dto'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    })

    if (existing) {
      throw new ConflictException('Email already registered')
    }

    const passwordHash = await bcrypt.hash(dto.password, 10)

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
      },
    })

    return this.generateTokens(user.id, user.email, user.role)
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    })

    if (!user) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash)

    if (!valid) {
      throw new UnauthorizedException('Invalid credentials')
    }

    return this.generateTokens(user.id, user.email, user.role)
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    })

    if (!user) {
      throw new UnauthorizedException('User not found')
    }

    return user
  }

  private generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role }

    return {
      accessToken: this.jwtService.sign(payload),
      user: { id: userId, email, role },
    }
  }

  async participantLogin(dto: ParticipantLoginDto) {
    const participant = await this.prisma.participant.findUnique({
      where: { login: dto.login },
      include: {
        venue: {
          select: {
            id: true,
            name: true,
            olympiadId: true,
            olympiad: { select: { id: true, name: true } },
          },
        },
      },
    })

    if (!participant) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const valid = await bcrypt.compare(dto.password, participant.passwordHash)

    if (!valid) {
      throw new UnauthorizedException('Invalid credentials')
    }

    return this.generateParticipantTokens(participant)
  }

  async getParticipantProfile(participantId: string) {
    const participant = await this.prisma.participant.findUnique({
      where: { id: participantId },
      select: {
        id: true,
        login: true,
        firstName: true,
        lastName: true,
        middleName: true,
        grade: true,
        school: true,
        venue: {
          select: {
            id: true,
            name: true,
            olympiad: { select: { id: true, name: true } },
          },
        },
      },
    })

    if (!participant) {
      throw new UnauthorizedException('Participant not found')
    }

    return participant
  }

  private generateParticipantTokens(participant: {
    id: string
    login: string
    firstName: string
    lastName: string
    venue: { id: string; name: string; olympiadId: string }
  }) {
    const payload = {
      sub: participant.id,
      login: participant.login,
      type: 'participant' as const,
    }

    return {
      accessToken: this.jwtService.sign(payload),
      participant: {
        id: participant.id,
        login: participant.login,
        firstName: participant.firstName,
        lastName: participant.lastName,
        venue: participant.venue,
      },
    }
  }
}
