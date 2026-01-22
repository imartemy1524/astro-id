import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common'
import { ParticipantService } from './participant.service'
import { CreateParticipantDto, BulkImportDto } from './dto'
import { JwtAuthGuard, RolesGuard, Roles } from '../auth'
import { UserRole } from '@prisma/client'

@Controller('participants')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ParticipantController {
  constructor(private participantService: ParticipantService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  create(@Body() dto: CreateParticipantDto) {
    return this.participantService.create(dto)
  }

  @Post('bulk-import')
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  bulkImport(@Body() dto: BulkImportDto) {
    return this.participantService.bulkImport(dto)
  }

  @Get()
  findAll(
    @Query('venueId') venueId?: string,
    @Query('olympiadId') olympiadId?: string,
  ) {
    return this.participantService.findAll(venueId, olympiadId)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.participantService.findOne(id)
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  remove(@Param('id') id: string) {
    return this.participantService.remove(id)
  }

  @Post(':id/reset-password')
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  resetPassword(@Param('id') id: string) {
    return this.participantService.resetPassword(id)
  }

  @Get('venue/:venueId/credentials')
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  getCredentialsSheet(@Param('venueId') venueId: string) {
    return this.participantService.getCredentialsSheet(venueId)
  }
}
