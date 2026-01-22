import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common'
import { SubmissionService } from './submission.service'
import { CreateSubmissionDto } from './dto'
import { JwtAuthGuard, RolesGuard, Roles, CurrentUser } from '../auth'
import { UserRole, SubmissionStatus } from '@prisma/client'

@Controller('submissions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubmissionController {
  constructor(private submissionService: SubmissionService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  create(@Body() dto: CreateSubmissionDto) {
    return this.submissionService.create(dto)
  }

  @Get()
  findAll(
    @Query('roundId') roundId?: string,
    @Query('taskId') taskId?: string,
    @Query('status') status?: SubmissionStatus,
  ) {
    return this.submissionService.findAll(roundId, taskId, status)
  }

  @Get('for-grading/:roundId')
  @Roles(UserRole.JURY)
  getForGrading(
    @Param('roundId') roundId: string,
    @CurrentUser('id') juryId: string,
  ) {
    return this.submissionService.getForGrading(roundId, juryId)
  }

  @Get('reconciliation/:roundId')
  @Roles(UserRole.ADMIN, UserRole.JURY)
  getNeedingReconciliation(@Param('roundId') roundId: string) {
    return this.submissionService.getNeedingReconciliation(roundId)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.submissionService.findOne(id)
  }

  @Put(':id/status')
  @Roles(UserRole.ADMIN)
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: SubmissionStatus,
  ) {
    return this.submissionService.updateStatus(id, status)
  }

  @Put(':id/file')
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  updateFile(
    @Param('id') id: string,
    @Body() body: { fileUrl: string; pageCount?: number },
  ) {
    return this.submissionService.updateFileUrl(id, body.fileUrl, body.pageCount)
  }

  @Put(':id/finalize')
  @Roles(UserRole.ADMIN)
  setFinalScore(
    @Param('id') id: string,
    @Body('finalScore') finalScore: number,
  ) {
    return this.submissionService.setFinalScore(id, finalScore)
  }
}
