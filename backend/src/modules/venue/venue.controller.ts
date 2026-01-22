import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common'
import { VenueService } from './venue.service'
import { CreateVenueDto, UpdateVenueDto } from './dto'
import { JwtAuthGuard, RolesGuard, Roles, CurrentUser } from '../auth'
import { UserRole } from '@prisma/client'

@Controller('venues')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VenueController {
  constructor(private venueService: VenueService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateVenueDto, @CurrentUser('id') userId: string) {
    return this.venueService.create({ ...dto, organizerId: dto.organizerId || userId })
  }

  @Get()
  findAll(@Query('olympiadId') olympiadId?: string) {
    return this.venueService.findAll(olympiadId)
  }

  @Get('my')
  @Roles(UserRole.ORGANIZER)
  findMy(@CurrentUser('id') userId: string) {
    return this.venueService.findByOrganizer(userId)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.venueService.findOne(id)
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateVenueDto) {
    return this.venueService.update(id, dto)
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.venueService.remove(id)
  }
}
