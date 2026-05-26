import { BadRequestException, ForbiddenException, Injectable, UseGuards } from '@nestjs/common';
import { PrismaService } from '../config/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { RolesGuard } from '../auth/guards/roles-guard';
import { AssignComplaintDto } from './dto/assign-complaint.dto';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { handleErrors } from '../utils';
import { PaginationDto } from '../common/dto/pagination.dto';
import { calculatePagination } from '../utils/pagination.util';
import { UpdateAssignmentDto } from './dto/update-assign.dto';
import { Prisma } from '@prisma/client';
import { ComplaintsRealTimeService } from '../complaints/complaints.realtime.service';

const staffPublicSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    created_at: true,
} satisfies Prisma.UserSelect;

const complaintSummarySelect = {
    id: true,
    description: true,
    location: true,
    status: true,
    priority: true,
    created_at: true,
} satisfies Prisma.ComplaintsSelect;

/** e.g. "42", "#42", "complaint 42", "complaint#42" → 42 */
function parseAssignmentSearchAsId(search: string): number | undefined {
    const t = search.trim();
    let m = t.match(/^#?(\d+)$/);
    if (m) return parseInt(m[1], 10);
    m = t.match(/^complaint\s*#?\s*(\d+)$/i);
    if (m) return parseInt(m[1], 10);
    return undefined;
}

@Injectable()
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssignmentsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly complaintsRealTimeService: ComplaintsRealTimeService,
    ) { }

    async assignComplaints(
        assignmentDto: AssignComplaintDto,
    ): Promise<ApiResponse> {
        try {
            const { complaint_id, staff_id } = assignmentDto;

            const complaint = await this.prisma.complaints.findFirst({
                where: {
                    id: complaint_id,
                    deleted_at: null
                }
            });

            if (!complaint) {
                throw new BadRequestException("The Complaint you are trying to assign doesn't exists.")
            }


            //check if a given complaint is assigned to multiple staffs
            const existingComplaintAssignment = await this.prisma.assignments.findFirst({
                where: {
                    complaint_id,

                },
            });

            if (existingComplaintAssignment) {
                throw new BadRequestException("This complaint has already been assigned")
            }

            const staff = await this.prisma.user.findFirst({
                where: {
                    id: staff_id,
                    role: "STAFF"
                }
            });

            if (!staff) {
                throw new BadRequestException("The staff you are trying to assign doesn't exists.")
            }


            const assignment = await this.prisma.assignments.create({
                data: assignmentDto,
                include: {
                    complaint: true,
                    staff: {
                        omit: {
                            password: true
                        }
                    }
                }
            });

            this.complaintsRealTimeService.handleComplaintsChanged({
                user_id: assignment.complaint.user_id,
                complaint_id: assignment.complaint_id,
                assignment_id: assignment.id,
                staff_id: assignment.staff_id,
            });

            return {
                success: true,
                message: "Complaint Assigned Successfully",
                data: assignment
            }
        } catch (error) {
            return handleErrors(error)
        }
    }

    async removeComplaintAssignment(assignmentId: number): Promise<ApiResponse> {
        try {
            const assignment = await this.prisma.assignments.findFirst({
                where: { id: assignmentId },
                include: {
                    complaint: { select: { user_id: true } },
                },
            });
            if (!assignment) {
                throw new BadRequestException("The assignment you are trying to delete doesn't exists");
            };

            const deletedAssignment = await this.prisma.assignments.delete({ where: { id: assignmentId } });

            this.complaintsRealTimeService.handleComplaintsChanged({
                user_id: assignment.complaint.user_id,
                complaint_id: assignment.complaint_id,
                assignment_id: assignmentId,
                staff_id: assignment.staff_id,
                assignment_removed: true,
            });

            return {
                success: true,
                message: "Assignment Deleted Successfully",
                data: deletedAssignment
            }
        } catch (error) {
            return handleErrors(error)
        }



    }

    async getComplaintAssignment(assignmentId: number): Promise<ApiResponse> {
        try {
            const assignment = await this.prisma.assignments.findFirst({
                where: { id: assignmentId },
                select: {
                    id: true,
                    complaint_id: true,
                    staff_id: true,
                    assigned_at: true,
                    complaint: { select: complaintSummarySelect },
                    staff: { select: staffPublicSelect },
                },
            });
            if (!assignment) {
                throw new BadRequestException("The assignment you are trying to fetch doesn't exists");
            }

            return {
                success: true,
                message: "Assignment fetched successfully",
                data: assignment
            }
        } catch (error) {
            return handleErrors(error)
        }

    }
    async getComplaintAssignments(paginationDto: PaginationDto): Promise<ApiResponse> {
        try {
            const { limit, page, order_by, search } = paginationDto;
            const skip = (page - 1) * limit;

            let where: Prisma.AssignmentsWhereInput = {};

            if (search) {
                const orConditions: Prisma.AssignmentsWhereInput[] = [
                    { staff: { name: { contains: search, mode: "insensitive" } } },
                    { staff: { email: { contains: search, mode: "insensitive" } } },
                    {
                        complaint: {
                            deleted_at: null,
                            description: { contains: search, mode: "insensitive" },
                        },
                    },
                    {
                        complaint: {
                            deleted_at: null,
                            location: { contains: search, mode: "insensitive" },
                        },
                    },
                    {
                        complaint: {
                            deleted_at: null,
                            category: { name: { contains: search, mode: "insensitive" } },
                        },
                    },
                ];
                const idFromQuery = parseAssignmentSearchAsId(search);
                if (idFromQuery !== undefined) {
                    const n = idFromQuery;
                    orConditions.push({ id: n });
                    orConditions.push({ complaint_id: n });
                    orConditions.push({ staff_id: n });
                    orConditions.push({
                        complaint: { id: n, deleted_at: null },
                    });
                }
                where = { OR: orConditions };
            }

            const [assignments, total] = await Promise.all([
                this.prisma.assignments.findMany({
                    where,
                    select: {
                        id: true,
                        complaint_id: true,
                        staff_id: true,
                        assigned_at: true,
                        complaint: { select: complaintSummarySelect },
                        staff: { select: staffPublicSelect },
                    },
                    skip,
                    take: limit,
                    orderBy: {
                        assigned_at: order_by
                    }
                }),
                this.prisma.assignments.count({ where })
            ]);


            return {
                success: true,
                message: "Assignments Fetched Successfully",
                data: assignments,
                meta: calculatePagination(total, page, limit)
            }
        } catch (error) {
            return handleErrors(error)
        }

    }

    async updateComplaintsAssignment(assignmentId: number, updateAssignmentDto: UpdateAssignmentDto): Promise<ApiResponse> {
        try {
            const { complaint_id, staff_id } = updateAssignmentDto;

            const assignment = await this.prisma.assignments.findFirst({ where: { id: assignmentId } })
            if (!assignment) {
                throw new BadRequestException("The assignment you are trying to update doesn't exists")
            }

            if (complaint_id) {
                const complaint = await this.prisma.complaints.findFirst({
                    where: {
                        id: complaint_id,
                        deleted_at: null
                    }
                });

                if (!complaint) {
                    throw new BadRequestException("The Complaint you are trying to assign doesn't exists.")
                }

                //check if a given complaint is assigned to multiple staffs
                const existingComplaintAssignment = await this.prisma.assignments.findFirst({
                    where: {
                        complaint_id,
                    },
                });

                if (existingComplaintAssignment) {
                    throw new BadRequestException("This complaint has already been assigned")
                }
            }

            if (staff_id) {
                const staff = await this.prisma.user.findFirst({
                    where: {
                        id: staff_id,
                        role: "STAFF"
                    }
                });

                if (!staff) {
                    throw new BadRequestException("The staff you are trying to assign doesn't exists.")
                }
            }

            const previousStaffId = assignment.staff_id;

            const updatedAssignment = await this.prisma.assignments.update({
                where: {
                    id: assignmentId,
                },
                data: updateAssignmentDto
            });

            const complaint = await this.prisma.complaints.findFirst({
                where: { id: updatedAssignment.complaint_id, deleted_at: null },
                select: { user_id: true },
            });
            if (complaint) {
                this.complaintsRealTimeService.handleComplaintsChanged({
                    user_id: complaint.user_id,
                    complaint_id: updatedAssignment.complaint_id,
                    assignment_id: assignmentId,
                    staff_id: updatedAssignment.staff_id,
                    ...(previousStaffId !== updatedAssignment.staff_id
                        ? { previous_staff_id: previousStaffId }
                        : {}),
                });
            }

            return {
                success: true,
                message: "Assignment Updated Successfully",
                data: updatedAssignment
            }

        } catch (error) {
            return handleErrors(error)
        }
    }


}
