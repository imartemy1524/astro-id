import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, ForbiddenException } from '@nestjs/common'
import { AppealService } from './appeal.service'
import { CreateAppealDto, ResolveAppealDto } from './dto'
import { JwtAuthGuard, JwtParticipantGuard, RolesGuard, Roles, CurrentUser } from '../auth'
import { UserRole, AppealStatus } from '@prisma/client'

@Controller('appeals')
export class AppealController {
  constructor(private appealService: AppealService) {}

  @Post()
  @UseGuards(JwtParticipantGuard)
  async createByParticipant(
    @Body() dto: CreateAppealDto,
    @CurrentUser('id') participantId: string,
  ) {
    // Verify submission belongs to participant
    const isOwner = await this.appealService.verifySubmissionOwnership(
      dto.submissionId,
      participantId,
    )
    if (!isOwner) {
      throw new ForbiddenException('You can only appeal your own submissions')
    }
    return this.appealService.create(dto, participantId)
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.JURY)
  findAll(
    @Query('olympiadId') olympiadId?: string,
    @Query('status') status?: AppealStatus,
  ) {
    return this.appealService.findAll(olympiadId, status)
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.appealService.findOne(id)
  }

  @Put(':id/resolve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.JURY)
  resolve(@Param('id') id: string, @Body() dto: ResolveAppealDto) {
    return this.appealService.resolve(id, dto)
  }
}
