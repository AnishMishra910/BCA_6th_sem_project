


import { Injectable } from "@nestjs/common";
import {
    ADMINS_DASHBOARD_ROOM,
    COMPLAINTS_CHANGED_EVENT,
} from "../shared/constants";
import { ComplaintsGateway } from "./complaints.gateway";

@Injectable()
export class ComplaintsRealTimeService {
    constructor(private readonly gateway: ComplaintsGateway) { }

    /**
     * Notify the filing user, assigned staff (when `staff_id` is set), previous staff
     * on reassignment (`previous_staff_id`), and all admins (dashboards).
     * De-duplicates rooms so the same user is not notified twice.
     */
    handleComplaintsChanged(payload: Record<string, unknown>) {
        const rooms = new Set<string>();

        const userId = payload.user_id;
        if (typeof userId === "number") {
            rooms.add(`user:${userId}`);
        }

        const staffId = payload.staff_id;
        if (typeof staffId === "number") {
            rooms.add(`user:${staffId}`);
        }

        const previousStaffId = payload.previous_staff_id;
        if (
            typeof previousStaffId === "number" &&
            previousStaffId !== staffId
        ) {
            rooms.add(`user:${previousStaffId}`);
        }

        for (const room of rooms) {
            this.gateway.server
                .to(room)
                .emit(COMPLAINTS_CHANGED_EVENT, payload);
        }

        this.gateway.server
            .to(ADMINS_DASHBOARD_ROOM)
            .emit(COMPLAINTS_CHANGED_EVENT, payload);
    }
}
