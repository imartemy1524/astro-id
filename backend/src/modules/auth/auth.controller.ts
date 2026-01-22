import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common'
import { AuthService } from './auth.service'
import { RegisterDto, LoginDto, ParticipantLoginDto } from './dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'
import { JwtParticipantGuard } from './guards/jwt-participant.guard'
import { CurrentUser } from './decorators/current-user.decorator'

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto)
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto)
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@CurrentUser('id') userId: string) {
    return this.authService.getProfile(userId)
  }

  @Post('participant/login')
  participantLogin(@Body() dto: ParticipantLoginDto) {
    return this.authService.participantLogin(dto)
  }

  @UseGuards(JwtParticipantGuard)
  @Get('participant/profile')
  getParticipantProfile(@CurrentUser('id') participantId: string) {
    return this.authService.getParticipantProfile(participantId)
  }
}
