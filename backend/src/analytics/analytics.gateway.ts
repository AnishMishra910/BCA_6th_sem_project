import { Logger } from "@nestjs/common";
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { ANALYTICS_CHANGED_EVENT, GET_ANALYTICS_EVENT } from "@/src/shared/constants";
import { JwtService } from "@nestjs/jwt";
import { JwtPayload } from "../auth/interfaces/jwt-payload-interface";

@WebSocketGateway({
    cors: {
        origin: "*",
        credentials: true,
        methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
})
export class AnalyticsGateway {
    @WebSocketServer()
    server: Server;
    private logger = new Logger("AnalyticsGateway");

    constructor(private readonly jwtService: JwtService) { }

    afterInit(server: Server) {
        this.logger.log("WebSocket server initialized");
    }

    handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }


    @SubscribeMessage(ANALYTICS_CHANGED_EVENT)
    handleAnalyticsChanged(client: Socket, payload: any) {
        this.logger.log(`Client requested analytics: ${client.id}`);
    }


}