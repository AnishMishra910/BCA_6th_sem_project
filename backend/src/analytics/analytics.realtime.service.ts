


import { Injectable } from "@nestjs/common";
import { AnalyticsGateway } from "./analytics.gateway";
import { ANALYTICS_CHANGED_EVENT } from "@/src/shared/constants";


@Injectable()
export class AnalyticsRealTimeService {
    constructor(private readonly gateway: AnalyticsGateway) { }

    async handleAnalyticsChanged(payload: any) {
        const { user_id } = payload;
        const room = `user:${user_id}`;
        this.gateway.server.to(room).emit(ANALYTICS_CHANGED_EVENT, payload);
    }

}
