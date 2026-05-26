import { Injectable } from '@nestjs/common';
import { handleErrors } from '../utils';
import { PrismaService } from '../config/prisma/prisma.service';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { Priority } from '@prisma/client';
import { Range, TrendsParams } from './dto/trends-param.dto';

type StaffStats = {
    name: string;
    totalMs: number;
    resolvedComplaints: number;
};

type DateFilters = { gte: Date; lte: Date };

@Injectable()
export class AnalyticsService {

    constructor(private readonly prisma: PrismaService) { }

    async getOverview(): Promise<ApiResponse> {
        try {

            const [totalComplaints, openComplaints, closedComplaints, urgentPendingComplaints, resolvedActivities] = await Promise.all([
                this.prisma.complaints.count({ where: { deleted_at: null } }),

                this.prisma.complaints.count({
                    where: { deleted_at: null, status: { in: ["PENDING", "IN_PROGRESS"] } },
                }),
                this.prisma.complaints.count({
                    where: { deleted_at: null, status: { in: ["CLOSED"] } },
                }),

                this.prisma.complaints.count({
                    where: { deleted_at: null, status: { notIn: ["RESOLVED", "CLOSED", "REJECTED"] } }
                }),


                this.prisma.complaintActivity.findMany({
                    where: {
                        from_status: { in: ["PENDING", "IN_PROGRESS"] },
                        to_status: { in: ["CLOSED", "RESOLVED"] },
                    },
                    include: {
                        complaint: {
                            select: { created_at: true },
                        },
                    },
                }),

            ])

            const averageResolutionTimeMs =
                resolvedActivities.length > 0
                    ? resolvedActivities.reduce((sum, a) => {
                        return sum + (a.created_at.getTime() - a.complaint.created_at.getTime());
                    }, 0) / resolvedActivities.length
                    : 0;

            const averageResolutionTimeDays = averageResolutionTimeMs / (1000 * 60 * 60 * 24);

            let averageResolutionTimeHrs: number = 0;

            if (averageResolutionTimeDays < 1) {
                averageResolutionTimeHrs = averageResolutionTimeMs / (1000 * 60 * 60)
            }


            return {
                success: true,
                message: "Overview fetched successfully",
                data: {
                    totalComplaints,
                    openComplaints,
                    closedComplaints,
                    urgentPendingComplaints,
                    averageResolutionTime: averageResolutionTimeDays < 1 ? `${averageResolutionTimeHrs.toFixed(2)} hours` : `${averageResolutionTimeDays.toFixed(0)} days`
                }
            }

        } catch (error) {
            return handleErrors(error)
        }
    }

    async getStatusMetrics(): Promise<ApiResponse> {
        try {
            const [statusMetrics, pendingToProgress, progressToResolved] = await Promise.all([
                this.prisma.complaints.groupBy({
                    by: "status",
                    _count: {
                        _all: true
                    },
                    where: { deleted_at: null }
                }),
                this.prisma.complaintActivity.count({
                    where: { from_status: "PENDING", to_status: "IN_PROGRESS" }
                }),
                this.prisma.complaintActivity.count({
                    where: { from_status: "IN_PROGRESS", to_status: "RESOLVED" }
                })

            ]);

            const statusCounts = {
                PENDING: 0,
                IN_PROGRESS: 0,
                CLOSED: 0,
                REJECTED: 0,
                RESOLVED: 0,
            }

            for (const item of statusMetrics) {
                statusCounts[item.status] = item._count._all;
            }

            return {
                success: true,
                message: "Status Metrics fetched Successfully",
                data: {
                    status_counts: statusCounts,
                    status_transitions: [
                        { from: "PENDING", to: "IN_PROGRESS", count: pendingToProgress },
                        { from: "IN_PROGRESS", to: "RESOLVED", count: progressToResolved }
                    ]
                }
            }

        } catch (error) {
            return handleErrors(error)
        }
    }

    async getPriorityMetrics(): Promise<ApiResponse> {
        try {
            const [priorityMetrics, priorityTransitions] = await Promise.all([
                this.prisma.complaints.groupBy({
                    by: "priority",
                    _count: {
                        _all: true
                    },
                    where: { deleted_at: null }
                }),
                this.prisma.complaintActivity.findMany({
                    where: {
                        from_priority: { not: null },
                        to_priority: { not: null },
                        NOT: {
                            from_priority: undefined,
                            to_priority: undefined,
                        },
                    },
                    select: {
                        from_priority: true,
                        to_priority: true,
                    },
                })

            ]);

            const PRIORITY_RANK: Record<Priority, number> = {
                LOW: 1,
                MEDIUM: 2,
                HIGH: 3,
                URGENT: 4,
            };

            let escalationCounts = 0;
            let downgradeCounts = 0;

            for (const t of priorityTransitions) {
                if (!t.from_priority || !t.to_priority) continue;

                if (PRIORITY_RANK[t.to_priority] > PRIORITY_RANK[t.from_priority]) {
                    escalationCounts++;
                } else if (PRIORITY_RANK[t.to_priority] < PRIORITY_RANK[t.from_priority]) {
                    downgradeCounts++;
                }
            }



            const priorityCounts = {
                URGENT: 0,
                HIGH: 0,
                MEDIUM: 0,
                LOW: 0
            }

            for (const item of priorityMetrics) {
                priorityCounts[item.priority] = item._count._all;
            }

            return {
                success: true,
                message: "Status Metrics fetched Successfully",
                data: {
                    priority_counts: priorityCounts,
                    escalations: escalationCounts,
                    downgrades: downgradeCounts
                }
            }

        } catch (error) {
            return handleErrors(error)
        }
    }


    async getStaffPerformanceMetrics(): Promise<ApiResponse> {
        try {
            const [
                assignedComplaints,
                activeComplaints,
                resolvedActivities,
                feedbacks
            ] = await Promise.all([

                // 1️⃣ Total assigned complaints per staff
                this.prisma.assignments.groupBy({
                    by: ['staff_id'],
                    _count: { _all: true }
                }),

                // 2️⃣ Active complaints per staff
                this.prisma.assignments.groupBy({
                    by: ['staff_id'],
                    _count: { _all: true },
                    where: {
                        complaint: {
                            status: {
                                notIn: ['RESOLVED', 'CLOSED', 'REJECTED']
                            }
                        }
                    }
                }),

                // 3️⃣ Resolution activities
                this.prisma.complaintActivity.findMany({
                    where: {
                        to_status: 'RESOLVED',
                        changed_by_id: { not: null },
                        complaint: {
                            deleted_at: null
                        }
                    },
                    select: {
                        created_at: true,
                        changed_by_id: true,
                        complaint: {
                            select: {
                                user: { select: { name: true } },
                                assignments: {
                                    select: {
                                        staff_id: true,
                                        assigned_at: true
                                    }
                                }
                            }
                        }
                    }
                }),

                // 4️⃣ Feedbacks
                this.prisma.feedbacks.findMany({
                    select: {
                        rating: true,
                        complaint: {
                            select: {
                                assignments: {
                                    select: {
                                        staff_id: true
                                    }
                                }
                            }
                        }
                    }
                })
            ]);

            // ---------------- MAPS ----------------

            const assignedMap = new Map<number, number>();
            assignedComplaints.forEach(a =>
                assignedMap.set(a.staff_id, a._count._all)
            );

            const activeMap = new Map<number, number>();
            activeComplaints.forEach(a =>
                activeMap.set(a.staff_id, a._count._all)
            );

            const feedbackMap = new Map<number, { total: number; count: number }>();
            feedbacks.forEach(f => {
                const staffId = f.complaint.assignments[0]?.staff_id;
                if (!staffId) return;

                if (!feedbackMap.has(staffId)) {
                    feedbackMap.set(staffId, { total: 0, count: 0 });
                }

                const stats = feedbackMap.get(staffId)!;
                stats.total += f.rating;
                stats.count += 1;
            });

            // ---------------- RESOLUTION STATS ----------------

            const staffStats = new Map<number, StaffStats>();

            for (const r of resolvedActivities) {
                const staffId = r.changed_by_id!;
                const assignment = r.complaint.assignments.find(
                    a => a.staff_id === staffId
                );

                if (!assignment) continue;

                const resolutionMs =
                    r.created_at.getTime() - assignment.assigned_at.getTime();

                if (!staffStats.has(staffId)) {
                    staffStats.set(staffId, {
                        name: r.complaint.user.name,
                        totalMs: 0,
                        resolvedComplaints: 0
                    });
                }

                const stats = staffStats.get(staffId)!;
                stats.totalMs += resolutionMs;
                stats.resolvedComplaints += 1;
            }

            // ---------------- FINAL RESPONSE ----------------

            const data = Array.from(staffStats.entries()).map(([staff_id, stats]) => {
                const avgHours =
                    stats.resolvedComplaints > 0
                        ? stats.totalMs /
                        stats.resolvedComplaints /
                        (1000 * 60 * 60)
                        : 0;

                const feedback = feedbackMap.get(staff_id);

                return {
                    staff_id,
                    name: stats.name,
                    assigned: assignedMap.get(staff_id) ?? 0,
                    resolved: stats.resolvedComplaints,
                    avg_resolution_hours: Math.round(avgHours),
                    active: activeMap.get(staff_id) ?? 0,
                    avg_rating: feedback
                        ? Number((feedback.total / feedback.count).toFixed(1))
                        : 0
                };
            });


            return {
                success: true,
                message: "Staff performance data fetched successfully",
                data
            }


        } catch (error) {
            return handleErrors(error)
        }
    }

    async getTimeBasedCharts(trendParams: TrendsParams): Promise<ApiResponse> {
        try {
            const { range } = trendParams;


            const now = new Date();
            const today = new Date(now.setHours(0, 0, 0, 0));
            const daysBefore = range === Range.SevenDays ? 7 : range === Range.ThirtyDays ? 30 : 90;

            const beforeDate = new Date(today);
            beforeDate.setDate(today.getDate() - daysBefore);

            let dateFilters = {
                gte: beforeDate,
                lte: today
            }


            const [createdPerDay, resolvedPerDay, avgResolutionTime, priorityTrends] = await Promise.all([
                this._getPerDayCreatedCount(dateFilters),
                this._getPerDayResolvedCount(dateFilters),
                this._getPerDayAverageResolutionCount(dateFilters),
                this._getPerDayPriorityTrends(dateFilters)
            ]);


            return {
                success: true,
                message: "Trends fetched successfully",
                data: {
                    created: createdPerDay,
                    resolved: resolvedPerDay,
                    avg_resolution_time: avgResolutionTime,
                    priority_trends: priorityTrends
                }
            }



        } catch (error) {
            console.log(error)
            return handleErrors(error)
        }


    }

    async getComplaintsByCategory(): Promise<ApiResponse> {
        try {

            const complaints = await this.prisma.complaints.findMany({
                include: {
                    category: true,
                    complaintActivities: {
                        where: {
                            to_status: "RESOLVED"
                        },
                        orderBy: {
                            created_at: "desc"
                        },
                        take: 1
                    },
                }
            });

            console.log(complaints.length)

            const statsMap = new Map<
                string,
                { count: number; totalResolutionTimeMs: number; resolvedCount: number }>();

            for (const complaint of complaints) {
                const categoryName = complaint.category.name;
                if (!statsMap.has(categoryName)) {
                    statsMap.set(categoryName, {
                        count: 0,
                        totalResolutionTimeMs: 0,
                        resolvedCount: 0
                    })
                }

                const stat = statsMap.get(categoryName)!;
                stat.count += 1;

                const resolvedActivity = complaint.complaintActivities[0];
                if (resolvedActivity) {
                    const resolutionMs = resolvedActivity.created_at.getTime() - complaint.created_at.getTime();

                    stat.totalResolutionTimeMs += resolutionMs;
                    stat.resolvedCount += 1;
                }
            }

            const result = Array.from(statsMap.entries()).map(
                ([category, { count, resolvedCount, totalResolutionTimeMs }]) => ({
                    count,
                    category,
                    avg_resolution_hours:
                        resolvedCount === 0
                            ? null
                            : Math.round(
                                (totalResolutionTimeMs / resolvedCount / (1000 * 60 * 60)) * 100
                            ) / 100,
                })
            )


            return {
                success: true,
                message: "Complaints by category fetched successfully",
                data: result
            }
        } catch (error) {
            return handleErrors(error)
        }
    }

    _getPerDayCreatedCount(dateFilters: DateFilters) {
        const createdPerDay = this.prisma.$queryRaw`
            SELECT
           to_char(created_at, 'YYYY-MM-DD') as date,
            COUNT(*)::integer as count
            FROM "Complaints"
            WHERE created_at >= ${dateFilters.gte}
            AND created_at <= ${dateFilters.lte}
            GROUP BY to_char(created_at, 'YYYY-MM-DD')
            ORDER BY date ASC
        `;
        return createdPerDay;
    }

    _getPerDayResolvedCount(dateFilters: DateFilters) {
        const resolvedPerDay = this.prisma.$queryRaw`
            SELECT
           to_char(created_at, 'YYYY-MM-DD') as date,
            COUNT(*)::integer as count
            FROM "Complaints"
            WHERE created_at >= ${dateFilters.gte}
            AND created_at <= ${dateFilters.lte}
            AND status = 'RESOLVED'
            GROUP BY to_char(created_at, 'YYYY-MM-DD')
            ORDER BY date ASC
        `;
        return resolvedPerDay;
    }

    _getPerDayAverageResolutionCount(dateFilters: DateFilters) {
        return this.prisma.$queryRaw<Array<{
            date: string;
            avg_hours: number;
        }>>`
        SELECT 
            to_char(c.created_at, 'YYYY-MM-DD') as date,
            ROUND(
                COALESCE(
                    AVG(
                        EXTRACT(EPOCH FROM (
                            (SELECT MIN(ca.created_at) 
                             FROM "ComplaintActivity" ca 
                             WHERE ca.complaint_id = c.id 
                             AND ca.to_status = 'RESOLVED'
                            ) - c.created_at
                        )) / 3600
                    ),
                    0
                )::numeric, 
                2
            ) as avg_hours
        FROM "Complaints" c
        WHERE c.created_at >= ${dateFilters.gte}
            AND c.created_at <= ${dateFilters.lte}
            AND EXISTS (
                SELECT 1 FROM "ComplaintActivity" ca 
                WHERE ca.complaint_id = c.id 
                AND ca.to_status = 'RESOLVED'
            )
        GROUP BY to_char(c.created_at, 'YYYY-MM-DD')
        ORDER BY date ASC
    `;
    }

    _getPerDayPriorityTrends(dateFilters: DateFilters) {
        return this.prisma.$queryRaw<Array<{
            date: string;
            urgent: number;
            high: number;
            medium: number;
            low: number;
            total: number;
        }>>`
        SELECT 
            to_char(created_at, 'YYYY-MM-DD') as date,
            COALESCE(COUNT(CASE WHEN priority = 'HIGH' THEN 1 END)::integer, 0) as high,
            COALESCE(COUNT(CASE WHEN priority = 'URGENT' THEN 1 END)::integer, 0) as urgent,
            COALESCE(COUNT(CASE WHEN priority = 'MEDIUM' THEN 1 END)::integer, 0) as medium,
            COALESCE(COUNT(CASE WHEN priority = 'LOW' THEN 1 END)::integer, 0) as low,
            COALESCE(COUNT(*)::integer, 0) as total
        FROM "Complaints"
        WHERE created_at >= ${dateFilters.gte}
            AND created_at <= ${dateFilters.lte}
        GROUP BY to_char(created_at, 'YYYY-MM-DD')
        ORDER BY date ASC
    `;
    }

    _swedishLocalDateFormat(date: Date): string {
        const formatted = date.toLocaleDateString('sv-SE');
        return formatted;
    }
}
