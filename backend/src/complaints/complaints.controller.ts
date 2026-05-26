import { BadRequestException, Body, Controller, Param, Post, Put, UploadedFiles, UseGuards, UseInterceptors, Delete, Get, Query } from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { RolesGuard } from '../auth/guards/roles-guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { CloudinaryService } from '../uploads/services/cloudinary.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { extractPublicIdsOfCloudinary, handleErrors } from '../utils';
import { UpdateComplaintDto } from './dto/update-complaint.dto';
import { type JwtPayload } from '../auth/interfaces/jwt-payload-interface';
import { MAX_FILE_UPLOAD_LIMIT } from '../config/constants';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { AddComplaintActivityNoteDto } from './dto/add-complaint-activity-note.dto';
import { ApiOperation, ApiProperty } from '@nestjs/swagger';

@Controller('complaints')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ComplaintsController {
  constructor(
    private readonly complaintsService: ComplaintsService,
    private readonly cloudinaryService: CloudinaryService
  ) { }


  @ApiOperation({
    summary: "Get complaints",
    description:
      "Fetches the complaints " +
      "Users can view only their own complaint history, staff can view only assigned complaints, " +
      "and admins can view all complaint activities.",
  })
  @Roles(Role.USER, Role.ADMIN, Role.STAFF)
  @Get()
  getComplaints(
    @Query()
    paginationDto: PaginationDto,
    @GetUser() currentUser: JwtPayload
  ) {
    return this.complaintsService.getComplaints(paginationDto, currentUser)
  }

  @Roles(Role.USER)
  @UseInterceptors(FilesInterceptor("files", MAX_FILE_UPLOAD_LIMIT))
  @Post()
  async createComplaint(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() createComplaintsDto: CreateComplaintDto, @GetUser("sub") userId: number) {
    let uploadedPublicIds: string[] = [];
    let imageUrls: string[] = [];

    try {
      if (files && files.length > 0) {
        const uploadResults = await this.cloudinaryService.uploadMultiple(files);
        //keep track of public_ids in case we need to delete them (rollback)
        uploadedPublicIds = uploadResults.map(res => res.public_id);
        imageUrls = uploadResults.map(res => res.secure_url);
      }

      console.log(imageUrls);

      return await this.complaintsService.createComplaint(createComplaintsDto, userId, imageUrls)
    } catch (error) {
      if (uploadedPublicIds.length > 0) {
        await this.cloudinaryService.deleteFiles(uploadedPublicIds);
      }
      return handleErrors(error);
    }

  }


  @Roles(Role.STAFF, Role.ADMIN, Role.USER)
  @Put(":id")
  @UseInterceptors(FilesInterceptor("files", MAX_FILE_UPLOAD_LIMIT))
  async updateComplaint(
    @Param("id") id: string,
    @UploadedFiles() newFiles: Express.Multer.File[],
    @Body() updateComplaintData: UpdateComplaintDto,
    @GetUser() user: JwtPayload,

  ) {
    //1. Fetch existing complaint from db
    const existing = await this.complaintsService.findComplaintById(+id);

    // Calculate potential total
    const existingCount = updateComplaintData.images?.length || 0;
    const newFilesCount = newFiles?.length || 0;

    if (existingCount + newFilesCount > 5) {
      throw new BadRequestException('Total images for a complaint cannot exceed 5');
    }

    // 2. Upload new files to Cloudinary (if any)
    let newUrls: string[] = [];
    if (newFiles && newFiles.length > 0) {
      const uploadResults = await this.cloudinaryService.uploadMultiple(newFiles);
      newUrls = uploadResults.map(res => res.secure_url);
    }

    //3. Merge Logic
    // if 'updateData.images' is provided, we keep those + add new ones.
    //if 'updateData.images' is missing, we might assume they want to delete all old ones
    let finalImages = existing.images;

    // If the user explicitly sent an array of images to KEEP 
    // OR if they uploaded NEW files, then we recalculate.
    if (updateComplaintData.images !== undefined || newFilesCount > 0) {
      const imagesToKeep = updateComplaintData.images || [];
      finalImages = [...imagesToKeep, ...newUrls];
    }

    //4. Cleanup Cloudinary (Delete images that are no longer in finalImages)
    const imagesToDelete = existing.images.filter(url => !finalImages.includes(url));


    if (imagesToDelete.length > 0) {
      const public_ids = imagesToDelete.map(url => extractPublicIdsOfCloudinary(url));
      await this.cloudinaryService.deleteFiles(public_ids)
    }

    console.log(updateComplaintData, user);
    return this.complaintsService.
      updateComplaint(+id,
        { ...updateComplaintData, images: finalImages }, user,
        existing
      )
  }

  @Roles(Role.ADMIN, Role.STAFF, Role.USER)
  @Get(":id")
  getComplaint(
    @Param("id") id: string,
    @GetUser() currentUser: JwtPayload
  ) {
    return this.complaintsService.getComplaint(+id, currentUser);
  }

  @Roles(Role.ADMIN)
  @Delete(":id")
  deleteComplaint(
    @Param("id") id: string,
  ) {
    return this.complaintsService.softDeleteComplaint(+id);
  }

  @Roles(Role.STAFF, Role.USER)
  @Post(":complaintId/comments")
  addComment(
    @Param("complaintId") complaintId: string,
    @GetUser("sub") userId: number,
    @Body() complaintCommentData: CreateCommentDto
  ) {
    return this.complaintsService.createComment(
      +complaintId,
      userId,
      complaintCommentData
    )
  }

  @Roles(Role.STAFF, Role.USER)
  @Delete(":complaintId/comments/:commentId")
  deleteComment(
    @Param("complaintId") complaintId: string,
    @Param("commentId") commentId: string,
    @GetUser("sub") userId: number,
  ) {
    return this.complaintsService.deleteComment(+complaintId, userId, +commentId)
  }

  @Roles(Role.STAFF, Role.USER, Role.ADMIN)
  @Get(":complaintId/comments")
  getComments(
    @Param("complaintId") complaintId: string,
    @Query() paginationDto: PaginationDto
  ) {
    return this.complaintsService.getComments(+complaintId, paginationDto)
  }


  @Roles(Role.STAFF, Role.USER)
  @Put(":complaintId/comments/:commentId")
  updateComment(
    @Param("complaintId") complaintId: string,
    @Param("commentId") commentId: string,
    @GetUser("sub") userId: number,
    @Body() updateCommentDto: UpdateCommentDto
  ) {
    return this.complaintsService.updateComment(+complaintId, userId, +commentId, updateCommentDto)
  }


  @ApiOperation({
    summary: "Get complaint activity",
    description:
      "Fetches the status and priority change history of a complaint. " +
      "Users can view only their own complaint history, staff can view only assigned complaints, " +
      "and admins can view all complaint activities.",
  })
  @Roles(Role.STAFF, Role.USER, Role.ADMIN)
  @Get(":complaintId/complaint-activity")
  getComplaintActivity(
    @Param("complaintId") complaintId: string,
    @GetUser() currentUser: JwtPayload
  ) {
    return this.complaintsService.getComplaintActivity(+complaintId, currentUser)
  }

  @ApiOperation({
    summary: "Add Note for Status or Priority Update",
    description:
      "Add Note for the Status or Priority Change Activity. " +
      "Staff can only add note to the complaint activities they are assigned for " +
      "and admins can add note to all of the complaint activities.",
  })
  @Roles(Role.STAFF, Role.ADMIN)
  @Put(":complaintId/complaint-activity/add-note/:complaintActivityId")
  addComplaintActivityNote(
    @Param("complaintId") complaintId: string,
    @Param("complaintActivityId") complaintActivityId: string,
    @GetUser() currentUser: JwtPayload,
    @Body() complaintActivityNote: AddComplaintActivityNoteDto
  ) {
    return this.complaintsService.addComplaintActivityNote(+complaintId, +complaintActivityId, currentUser, complaintActivityNote)
  }
}
