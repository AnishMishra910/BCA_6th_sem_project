import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { AssignmentsService } from './assignments.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { AssignComplaintDto } from './dto/assign-complaint.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { RolesGuard } from '../auth/guards/roles-guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UpdateAssignmentDto } from './dto/update-assign.dto';
import { CacheTags, TagCacheInterceptor } from '../config/caching/tag-cache.interceptor';


@ApiBearerAuth("Authorization")
@UseInterceptors(TagCacheInterceptor)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('assignments')
export class AssignmentsController {
  constructor(private readonly assignmentsService: AssignmentsService) { }

  @Roles(Role.ADMIN)
  @Post()
  assignComplaints(
    @Body() assignComplaint: AssignComplaintDto

  ) {
    return this.assignmentsService.assignComplaints(assignComplaint)
  }

  @Roles(Role.ADMIN)
  @Delete(":assignmentId")
  removeComplaintAssignment(
    @Param("assignmentId") assignmentId: string
  ) {
    return this.assignmentsService.removeComplaintAssignment(+assignmentId)
  }

  @Roles(Role.ADMIN)
  @CacheTags("assignments")
  @Get()
  getComplaintAssignments(
    @Query() paginationDto: PaginationDto
  ) {
    return this.assignmentsService.getComplaintAssignments(paginationDto)
  }

  @Roles(Role.ADMIN)
  @CacheTags("assignments")
  @Get(":assignmentId")
  getComplaintAssignment(
    @Param("assignmentId") assignmentId: string
  ) {
    return this.assignmentsService.getComplaintAssignment(+assignmentId)
  }


  @Roles(Role.ADMIN)
  @Put(":assignmentId")
  updateComplaintsAssignment(
    @Param("assignmentId") assignmentId: string,
    @Body() updateAssignmentDto: UpdateAssignmentDto
  ) {
    return this.assignmentsService.updateComplaintsAssignment(+assignmentId, updateAssignmentDto)
  }


}
