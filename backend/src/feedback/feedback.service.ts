import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../config/prisma/prisma.service';
import { JwtPayload } from '../auth/interfaces/jwt-payload-interface';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { handleErrors } from '../utils';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';

@Injectable()
export class FeedbackService {

    constructor(private readonly prisma: PrismaService) { }


    async getFeedbacks(
        complaintId: number,
        currentUser: JwtPayload): Promise<ApiResponse> {
        try {


            const feedbacks = await this.prisma.feedbacks.findMany({
                where: { complaint_id: complaintId },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
                orderBy: { created_at: 'desc' },
            });

            return {
                success: true,
                message: "Feedback data fetched Successfully",
                data: {
                    feedbacks
                }
            }

        } catch (error) {
            return handleErrors(error)
        }
    }

    async postFeedback(
        complaintId: number,
        currentUser: JwtPayload,
        feedbackData: CreateFeedbackDto
    ): Promise<ApiResponse> {
        try {

            //only checks if the complaint exists and belongs to him/her.
            await this.checkRoleBasedPermission(complaintId, currentUser);

            const newFeedback = await this.prisma.feedbacks.create({
                data: {
                    ...feedbackData,
                    complaint_id: complaintId,
                    user_id: currentUser.sub
                }
            })

            return {
                success: true,
                message: "Feedback for the post created successfully",
                data: {
                    feedback: newFeedback
                }
            }

        } catch (error) {
            return handleErrors(error)
        }
    }

    async editFeedback(
        complaintId: number,
        feedbackId: number,
        currentUser: JwtPayload,
        feedbackData: UpdateFeedbackDto
    ): Promise<ApiResponse> {
        try {
            await this.checkRoleBasedPermission(complaintId, currentUser);


            //check whether user is allowed to edit feedback
            const feedback = await this.prisma.feedbacks.findFirst({ where: { id: feedbackId } });

            if (!feedback) {
                throw new BadRequestException("The feedback you are trying to edit doesn't exists");
            }

            if (feedback.user_id !== currentUser.sub) {
                throw new ForbiddenException("You are not allowed to edit the feedback created by someone else.");
            }


            const newFeedbackData = await this.prisma.feedbacks.update({
                data: feedbackData,
                where: { id: feedbackId }
            });


            return {
                success: true,
                message: "Feedback edited successfully",
                data: {
                    feedback: newFeedbackData
                }
            }
        } catch (error) {
            return handleErrors(error);
        }
    }


    async deleteFeedback(
        complaintId: number,
        feedbackId: number,
        currentUser: JwtPayload,
    ): Promise<ApiResponse> {
        try {
            await this.checkRoleBasedPermission(complaintId, currentUser);

            const deletedFeedback = await this.prisma.feedbacks.delete({ where: { id: feedbackId } });

            return {
                success: true,
                message: "Deleted feedback Successfully",
                data: {
                    feedback: deletedFeedback
                }
            }


        } catch (error) {
            return handleErrors(error)
        }
    }




    async checkRoleBasedPermission(complaintId: number, currentUser: JwtPayload) {
        try {
            const existingComplaint = await this.prisma.complaints.findFirst({ where: { id: complaintId, deleted_at: null } });

            if (!existingComplaint) {
                throw new BadRequestException("The complaint you are trying to fetch doesn't exist")
            }

            if (existingComplaint.status !== "RESOLVED") {
                throw new BadRequestException("The complaint must be resolved for feedback operations")
            }

            if (currentUser.role === "USER") {
                if (currentUser.sub !== existingComplaint.user_id) {
                    throw new ForbiddenException("You are not allowed to access feedback of someone else");
                }
            }

            if (currentUser.role === "STAFF") {
                const assignedComplaint = await this.prisma.assignments.findFirst({ where: { complaint_id: existingComplaint.id, staff_id: currentUser.sub } })

                if (!assignedComplaint) {
                    throw new ForbiddenException("You are not assigned this complaint");
                }
            }
        } catch (error) {
            return handleErrors(error)
        }
    }
}
