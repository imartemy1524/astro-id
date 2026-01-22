import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common'
import { ReviewService } from './review.service'
import { CreateReviewDto } from './dto'
import { JwtAuthGuard, RolesGuard, Roles, CurrentUser } from '../auth'
import { UserRole } from '@prisma/client'

@Controller('reviews')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReviewController {
  constructor(private reviewService: ReviewService) {}

  @Post()
  @Roles(UserRole.JURY)
  create(@Body() dto: CreateReviewDto, @CurrentUser('id') juryId: string) {
    return this.reviewService.create(dto, juryId)
  }

  @Get('submission/:submissionId')
  findBySubmission(@Param('submissionId') submissionId: string) {
    return this.reviewService.findBySubmission(submissionId)
  }

  @Get('my')
  @Roles(UserRole.JURY)
  findMy(
    @CurrentUser('id') juryId: string,
    @Query('roundId') roundId?: string,
  ) {
    return this.reviewService.findByJury(juryId, roundId)
  }

  @Get('my/stats')
  @Roles(UserRole.JURY)
  getMyStats(
    @CurrentUser('id') juryId: string,
    @Query('olympiadId') olympiadId?: string,
  ) {
    return this.reviewService.getJuryStats(juryId, olympiadId)
  }

  @Put(':id')
  @Roles(UserRole.JURY, UserRole.ADMIN)
  update(
    @Param('id') id: string,
    @Body() body: { score: number; comment?: string },
  ) {
    return this.reviewService.update(id, body.score, body.comment)
  }
}
