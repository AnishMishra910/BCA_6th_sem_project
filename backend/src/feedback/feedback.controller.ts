import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { RolesGuard } from '../auth/guards/roles-guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiOperation } from '@nestjs/swagger';
import { GetUser } from '../auth/decorators/get-user.decorator';
import type { JwtPayload } from '../auth/interfaces/jwt-payload-interface';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';

@Controller('feedback')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) { }



  @ApiOperation({
    summary: "fetch all feedbacks",
    description: "Users can fetch all of the feedback of the complaints related to them. Staffs can only fetch the feedbacks assigned to them. Admin can fetch all of the feedbacks"
  })
  @Roles(Role.ADMIN, Role.STAFF, Role.USER)
  @Get(":complaintId")
  getFeedbacks(
    @Param("complaintId") complaintId: string,
    @GetUser() user: JwtPayload
  ) {
    return this.feedbackService.getFeedbacks(+complaintId, user);
  }

  @Roles(Role.USER, Role.ADMIN)
  @Post(":complaintId")
  postFeedback(
    @Param("complaintId") complaintId: string,
    @GetUser() user: JwtPayload,
    @Body() feedbackData: CreateFeedbackDto
  ) {
    return this.feedbackService.postFeedback(+complaintId, user, feedbackData)
  }

  @Roles(Role.USER, Role.ADMIN)
  @Put(":complaintId/:feedbackId")
  editFeedback(
    @Param("complaintId") complaintId: string,
    @Param("feedbackId") feedbackId: string,
    @GetUser() user: JwtPayload,
    @Body() feedbackData: UpdateFeedbackDto
  ) {
    return this.feedbackService.editFeedback(+complaintId, +feedbackId, user, feedbackData);
  }

  @Roles(Role.USER, Role.ADMIN)
  @Delete(":complaintId/:feedbackId")
  deleteFeedback(
    @Param("complaintId") complaintId: string,
    @Param("feedbackId") feedbackId: string,
    @GetUser() user: JwtPayload,
  ) {
    return this.feedbackService.deleteFeedback(+complaintId, +feedbackId, user);
  }
}
