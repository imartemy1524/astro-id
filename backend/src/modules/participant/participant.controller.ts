import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common'
import { ParticipantService } from './participant.service'
import { CreateParticipantDto, BulkImportDto } from './dto'
import { JwtAuthGuard, JwtParticipantGuard, RolesGuard, Roles, CurrentUser } from '../auth'
import { UserRole } from '@prisma/client'

@Controller('participants')
export class ParticipantController {
  constructor(private participantService: ParticipantService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  create(@Body() dto: CreateParticipantDto) {
    return this.participantService.create(dto)
  }

  @Post('bulk-import')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  bulkImport(@Body() dto: BulkImportDto) {
    return this.participantService.bulkImport(dto)
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(
    @Query('venueId') venueId?: string,
    @Query('olympiadId') olympiadId?: string,
  ) {
    return this.participantService.findAll(venueId, olympiadId)
  }

  @Get('me/results')
  @UseGuards(JwtParticipantGuard)
  getMyResults(@CurrentUser('id') participantId: string) {
    return this.participantService.getResults(participantId)
  }

  @Get('me/appeals')
  @UseGuards(JwtParticipantGuard)
  getMyAppeals(@CurrentUser('id') participantId: string) {
    return this.participantService.getAppeals(participantId)
  }

  @Get('me/online-rounds')
  @UseGuards(JwtParticipantGuard)
  getMyOnlineRounds(@CurrentUser('id') participantId: string) {
    return this.participantService.getOnlineRounds(participantId)
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.participantService.findOne(id)
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  remove(@Param('id') id: string) {
    return this.participantService.remove(id)
  }

  @Post(':id/reset-password')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  resetPassword(@Param('id') id: string) {
    return this.participantService.resetPassword(id)
  }

  @Get('venue/:venueId/credentials')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  getCredentialsSheet(@Param('venueId') venueId: string) {
    return this.participantService.getCredentialsSheet(venueId)
  }
}
