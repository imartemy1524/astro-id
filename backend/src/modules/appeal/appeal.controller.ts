import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common'
import { AppealService } from './appeal.service'
import { CreateAppealDto, ResolveAppealDto } from './dto'
import { JwtAuthGuard, RolesGuard, Roles, CurrentUser } from '../auth'
import { UserRole, AppealStatus } from '@prisma/client'

@Controller('appeals')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppealController {
  constructor(private appealService: AppealService) {}

  @Post()
  create(@Body() dto: CreateAppealDto, @CurrentUser('id') userId: string) {
    // Note: In production, you'd verify the participant owns this submission
    return this.appealService.create(dto, userId)
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.JURY)
  findAll(
    @Query('olympiadId') olympiadId?: string,
    @Query('status') status?: AppealStatus,
  ) {
    return this.appealService.findAll(olympiadId, status)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.appealService.findOne(id)
  }

  @Put(':id/resolve')
  @Roles(UserRole.ADMIN, UserRole.JURY)
  resolve(@Param('id') id: string, @Body() dto: ResolveAppealDto) {
    return this.appealService.resolve(id, dto)
  }
}
