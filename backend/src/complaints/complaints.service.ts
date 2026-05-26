import { BadRequestException, Body, ForbiddenException, Injectable } from '@nestjs/common';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { PrismaService } from '../config/prisma/prisma.service';
import { handleErrors } from '../utils';
import { UpdateComplaintDto } from './dto/update-complaint.dto';
import type { JwtPayload } from '../auth/interfaces/jwt-payload-interface';
import { Complaints, Prisma } from '@prisma/client';
import { calculatePagination } from '../utils/pagination.util';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { AddComplaintActivityNoteDto } from './dto/add-complaint-activity-note.dto';
import { ComplaintsRealTimeService } from './complaints.realtime.service';

@Injectable()
export class ComplaintsService {

    constructor(
        private readonly prisma: PrismaService,
        private readonly complaintsRealTimeService: ComplaintsRealTimeService
    ) { }

    async createComplaint(
        complaintData: CreateComplaintDto,
        userId: number,
        imageUrls: string[]
    ): Promise<ApiResponse> {
        try {
            const newComplaint = await this.prisma.complaints.create({
                data: {
                    description: complaintData.description,
                    location: complaintData.location,
                    priority: complaintData.priority,

                    category: { connect: { id: complaintData.category_id } },
                    images: imageUrls,
                    user: { connect: { id: userId } }
                },

            });

            this.complaintsRealTimeService.handleComplaintsChanged(
                newComplaint as unknown as Record<string, unknown>,
            );

            return {
                success: true,
                message: "New Complaint Created Successfully",
                data: newComplaint
            };

        } catch (error) {
            return handleErrors(error);
        }
    }

    async getComplaint(
        complaintId: number,
        currentUser: JwtPayload
    ): Promise<ApiResponse> {
        try {
            const complaint = await this.prisma.complaints.findFirst({ where: { id: complaintId, deleted_at: null } });
            if (!complaint) {
                throw new BadRequestException("The complaint you are trying to fetch doesn't exist")
            }
            if (currentUser.role === "USER") {
                if (currentUser.sub !== complaint.user_id) {
                    throw new ForbiddenException("You cannot fetch other user complaints details");
                }
            }

            if (currentUser.role === "STAFF") {
                const isAssigned = await this.prisma.assignments.findFirst({ where: { complaint_id: complaintId, staff_id: currentUser.sub } });

                if (!isAssigned) {
                    throw new ForbiddenException("You can only access the complaint details of which you are assignment.")
                }
            }


            return {
                success: true,
                message: "Complaint detail fetched Successfully",
                data: complaint
            }


        } catch (error) {
            return handleErrors(error)
        }
    }

    async updateComplaint(
        complaintId: number,
        updateData: UpdateComplaintDto,
        currentUser: JwtPayload,
        existingComplaint: Complaints
    ): Promise<ApiResponse> {
        try {

            const complaint = await this.prisma.complaints.findMany({ where: { id: complaintId, deleted_at: null } });

            if (!complaint) {
                throw new BadRequestException("The complaint you are trying to update doesn't exists.")
            }

            // A. USER restrictions
            if (currentUser.role === "USER") {
                if (currentUser.sub !== existingComplaint.user_id) {
                    throw new ForbiddenException("You can only update your own complaints");
                }
                delete updateData.status;
                delete updateData.priority;
            }

            // B. STAFF / ADMIN restrictions
            if (currentUser.role === "STAFF" || currentUser.role === "ADMIN") {
                const allowedFields: (keyof UpdateComplaintDto)[] = ["status", "priority"];

                Object.keys(updateData).forEach((key) => {
                    if (!allowedFields.includes(key as keyof UpdateComplaintDto)) {
                        delete updateData[key as keyof UpdateComplaintDto];
                    }
                });
            }

            const oldStatus = existingComplaint.status;
            const oldPriority = existingComplaint.priority;

            const newStatus = updateData.status;
            const newPriority = updateData.priority;

            const hasStatusChanged =
                newStatus !== undefined && oldStatus !== newStatus;

            const hasPriorityChanged =
                newPriority !== undefined && oldPriority !== newPriority;

            const updates: any = {};
            const activities: any[] = [];

            if (hasStatusChanged) {
                updates.status = newStatus;
                activities.push({
                    complaint_id: complaintId,
                    type: "STATUS_CHANGE",
                    from_status: oldStatus,
                    to_status: newStatus,
                    changed_by_id: currentUser.sub,
                });
            }

            if (hasPriorityChanged) {
                updates.priority = newPriority;
                activities.push({
                    complaint_id: complaintId,
                    type: "PRIORITY_CHANGE",
                    from_priority: oldPriority,
                    to_priority: newPriority,
                    changed_by_id: currentUser.sub,
                });
            }

            if (
                currentUser.role !== "USER" &&
                Object.keys(updates).length === 0
            ) {
                throw new BadRequestException("Field Status or Priority hasn't changed.");
            }

            let updatedComplaint;

            if (currentUser.role !== "USER") {
                const [complaint] = await this.prisma.$transaction([
                    this.prisma.complaints.update({
                        where: { id: complaintId },
                        data: updates,
                    }),
                    ...activities.map((activity) =>
                        this.prisma.complaintActivity.create({ data: activity }),
                    ),
                ]);
                updatedComplaint = complaint;
            } else {
                updatedComplaint = await this.prisma.complaints.update({
                    where: { id: complaintId },
                    data: updateData,
                });
            }

            this.complaintsRealTimeService.handleComplaintsChanged(
                updatedComplaint as unknown as Record<string, unknown>,
            );

            return {
                success: true,
                message: "Complaint updated successfully",
                data: updatedComplaint,
            };
        } catch (error) {
            return handleErrors(error);
        }
    }

    async getComplaintActivity(
        complaintId: number,
        currentUser: JwtPayload
    ): Promise<ApiResponse> {
        try {
            const existingComplaint = await this.prisma.complaints.findFirst({ where: { id: complaintId } });

            if (!existingComplaint) {
                throw new BadRequestException("The complaint you are trying to fetch doesn't exists.")
            }

            /* -------------------- ACCESS CONTROL -------------------- */

            // USER → only their own complaint
            if (currentUser.role === "USER") {
                if (existingComplaint.user_id !== currentUser.sub) {
                    throw new ForbiddenException(
                        "You are not allowed to view this complaint history"
                    );
                }
            }

            // STAFF → only assigned complaints
            if (currentUser.role === "STAFF") {
                const isAssigned = await this.prisma.assignments.findFirst({
                    where: {
                        complaint_id: complaintId,
                        staff_id: currentUser.sub,
                    },
                    select: { id: true },
                });

                if (!isAssigned) {
                    throw new ForbiddenException(
                        "You are not assigned to this complaint"
                    );
                }
            }



            const [statusChangedActivity, priorityChangedActivity] = await Promise.all([
                this.prisma.complaintActivity.findMany({
                    where: { complaint_id: complaintId, type: "STATUS_CHANGE" },
                    orderBy: { created_at: "asc" },
                    select: {
                        id: true,
                        from_status: true,
                        to_status: true,
                        created_at: true,
                        note: true,
                        changed_by: {
                            select: { name: true },
                        },
                    },
                }),
                this.prisma.complaintActivity.findMany({
                    where: { complaint_id: complaintId, type: "PRIORITY_CHANGE" },
                    orderBy: { created_at: "asc" },
                    select: {
                        id: true,
                        from_priority: true,
                        to_priority: true,
                        created_at: true,
                        note: true,
                        changed_by: {
                            select: { name: true },
                        },
                    },
                }),
            ]);



            return {
                success: true,
                message: "Status and Complaints Activity Fetched Successfully",
                data: {
                    status_activity: statusChangedActivity,
                    priority_activity: priorityChangedActivity
                }
            }




        } catch (error) {
            return handleErrors(error)
        }
    }

    async addComplaintActivityNote(
        complaintId: number,
        complaintActivityId: number,
        currentUser: JwtPayload,
        @Body() complaintActivityNote: AddComplaintActivityNoteDto,

    ): Promise<ApiResponse> {
        try {
            const existingComplaint = await this.prisma.complaintActivity.findFirst({ where: { complaint_id: complaintId } });

            if (!existingComplaint) {
                throw new BadRequestException("The complaint you are trying to add note doesn't exists.")
            }


            const complaintActivity = await this.prisma.complaintActivity.findFirst({ where: { id: complaintActivityId } });

            if (!complaintActivity) {
                throw new BadRequestException("The complaint activity you are trying to add note to doesn't exists.")
            }


            if (currentUser.role === "STAFF") {
                // can only add note to the assigned complaint
                const isAssigned = await this.prisma.assignments.findFirst({ where: { complaint_id: complaintId, staff_id: currentUser.sub } });

                if (!isAssigned) {
                    throw new ForbiddenException("You can only add note to the complaint activity you are assigned for")
                }
            }


            const addedComplaintNote = await this.prisma.complaintActivity.update({ where: { id: complaintActivityId }, data: complaintActivityNote });

            return {
                success: true,
                message: "Added note to the complaint Successfully",
                data: addedComplaintNote
            }


        } catch (error) {
            return handleErrors(error)
        }
    }



    async softDeleteComplaint(
        complaintId: number,
    ): Promise<ApiResponse> {
        try {
            const existing = await this.prisma.complaints.findFirst({
                where: { id: complaintId, deleted_at: null },
                select: { user_id: true },
            });

            if (!existing) {
                throw new BadRequestException(
                    "The complaint you are trying to archive doesn't exist",
                );
            }

            await this.prisma.complaints.update({
                where: {
                    id: complaintId,
                },
                data: { deleted_at: new Date() },
            });

            this.complaintsRealTimeService.handleComplaintsChanged({
                user_id: existing.user_id,
                id: complaintId,
                deleted: true,
            });

            return {
                success: true,
                message: "Complaint archived Successfully",
            };
        } catch (error) {
            return handleErrors(error);
        }
    }

    async getComplaints(paginationDto: PaginationDto, currentUser: JwtPayload): Promise<ApiResponse> {
        try {
            const { limit, page, order_by, search } = paginationDto;

            //Calculate how many records to skip
            const skip = (page - 1) * limit;

            const baseFilters: Prisma.ComplaintsWhereInput[] = [
                { deleted_at: null },
            ];

            if (currentUser.role === "USER") {
                baseFilters.push({ user_id: currentUser.sub });
            }

            if (currentUser.role === "STAFF") {
                const assignedComplaints = await this.prisma.assignments.findMany({
                    where: { staff_id: currentUser.sub },
                    select: { complaint_id: true }
                });
                const complaintIds = assignedComplaints.map(a => a.complaint_id);

                if (complaintIds.length === 0) {
                    return {
                        success: true,
                        message: "Complaints fetched successfully",
                        data: [],
                        meta: calculatePagination(0, page, limit),
                    };
                }

                baseFilters.push({ id: { in: complaintIds } });
            }

            if (search) {
                const orConditions: Prisma.ComplaintsWhereInput[] = [
                    { description: { contains: search, mode: "insensitive" } },
                    { location: { contains: search, mode: "insensitive" } },
                    { category: { name: { contains: search, mode: "insensitive" } } },
                ];
                if (/^\d+$/.test(search)) {
                    orConditions.push({ id: parseInt(search, 10) });
                }
                baseFilters.push({ OR: orConditions });
            }

            const where: Prisma.ComplaintsWhereInput = { AND: baseFilters };

            const [complaints, total] = await Promise.all([
                this.prisma.complaints.findMany({
                    skip,
                    take: limit,
                    orderBy: { created_at: order_by },
                    where
                }),
                this.prisma.complaints.count({ where })
            ]);

            return {
                success: true,
                message: "Complaints fetched Successfully",
                data: complaints,
                meta: calculatePagination(total, page, limit)
            }
        } catch (error) {
            return handleErrors(error)
        }
    }


    async findComplaintById(id: number) {
        try {
            const complaint = await this.prisma.complaints.findFirstOrThrow({ where: { id, deleted_at: null } });
            return complaint;
        } catch (error) {
            return handleErrors(error)
        }

    }

    async createComment(
        complaintId: number,
        userId: number,
        createCommentDto: CreateCommentDto
    ): Promise<ApiResponse> {
        try {

            const existingComplaint = await this.prisma.complaints.findFirst({ where: { id: complaintId, deleted_at: null } })

            if (!existingComplaint) {
                throw new BadRequestException("The complaint you are trying to comment on doesn't exists.")
            }

            const newComment = await this.prisma.comments.create({
                data: {
                    ...createCommentDto,
                    complaint_id: complaintId,
                    user_id: userId
                }
            });


            return {
                success: true,
                message: "Comment Added Successfully",
                data: newComment
            }


        } catch (error) {
            return handleErrors(error)
        }
    }

    async deleteComment(
        complaintId: number,
        userId: number,
        commentId: number
    ): Promise<ApiResponse> {
        try {
            const existingComment = await this.prisma.comments.findFirst({
                where: { id: commentId }
            });

            if (!existingComment) {
                throw new BadRequestException("The comment you are trying to delete doesn't exists.")
            }

            if (userId !== existingComment.user_id) {
                throw new ForbiddenException("You can only delete your own comment.")
            }

            const deletedComment = await this.prisma.comments.delete({
                where: {
                    complaint_id: complaintId,
                    id: commentId,
                }
            })


            return {
                success: true,
                message: "Comment Deleted Successfully",
                data: deletedComment
            }


        } catch (error) {
            return handleErrors(error)
        }
    }

    async getComments(
        complaintId: number,
        paginationDto: PaginationDto
    ): Promise<ApiResponse> {
        try {
            const { limit, page, order_by } = paginationDto;
            const skip = (page - 1) * limit;

            const [comments, total] = await Promise.all([
                this.prisma.comments.findMany({
                    skip,
                    take: limit,
                    orderBy: { created_at: order_by },
                    where: { complaint_id: complaintId },
                    select: {
                        id: true,
                        complaint_id: true,
                        user_id: true,
                        comment: true,
                        created_at: true,
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                }),
                this.prisma.comments.count({ where: { complaint_id: complaintId } })
            ]);

            return {
                success: true,
                message: "Comments Fetched Successfully",
                data: comments,
                meta: calculatePagination(total, page, limit)
            }

        } catch (error) {
            return handleErrors(error)
        }
    }

    async updateComment(
        complaintId: number,
        userId: number,
        commentId: number,
        updateCommentDto: UpdateCommentDto
    ): Promise<ApiResponse> {
        try {

            const existingComment = await this.prisma.comments.findFirst({ where: { id: commentId } });

            if (!existingComment) {
                throw new BadRequestException("The comment you are trying to update doesn't exists")
            }

            if (existingComment.user_id !== userId) {
                throw new ForbiddenException("You can only update the comment you've created.")
            }

            const updatedComment = await this.prisma.comments.update({
                where: {
                    id: commentId,
                    complaint_id: complaintId
                },
                data: updateCommentDto

            });

            return {
                success: true,
                message: "Comment updated successfully",
                data: {
                    comment: updatedComment
                }
            }
        } catch (error) {
            return handleErrors(error)
        }
    }
}
