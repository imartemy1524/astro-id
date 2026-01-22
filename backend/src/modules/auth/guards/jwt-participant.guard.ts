import { Injectable } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'

@Injectable()
export class JwtParticipantGuard extends AuthGuard('jwt-participant') {}
