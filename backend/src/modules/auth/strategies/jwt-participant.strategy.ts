import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../../../prisma'

interface ParticipantJwtPayload {
  sub: string
  login: string
  type: 'participant'
}

@Injectable()
export class JwtParticipantStrategy extends PassportStrategy(Strategy, 'jwt-participant') {
  constructor(
    config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get('JWT_SECRET') || 'dev-secret',
    })
  }

  async validate(payload: ParticipantJwtPayload) {
    if (payload.type !== 'participant') {
      throw new UnauthorizedException('Invalid token type')
    }

    const participant = await this.prisma.participant.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        login: true,
        firstName: true,
        lastName: true,
        grade: true,
        venueId: true,
        venue: {
          select: {
            id: true,
            name: true,
            olympiadId: true,
          },
        },
      },
    })

    if (!participant) {
      throw new UnauthorizedException()
    }

    return { ...participant, type: 'participant' as const }
  }
}
