import { Logger } from "@nestjs/common";
import { WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { ADMINS_DASHBOARD_ROOM } from "@/src/shared/constants";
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
export class ComplaintsGateway {
    @WebSocketServer()
    server: Server;
    private logger = new Logger("ComplaintsGateway");

    constructor(private readonly jwtService: JwtService) { }

    afterInit(server: Server) {
        this.logger.log("WebSocket server initialized");
    }

    handleConnection(client: Socket) {
        try {
            const token = client.handshake.auth?.token;


            if (!token) {
                client.disconnect();
                return;
            }

            const user = this.jwtService.verify(token, {
                secret: process.env.JWT_SECRET
            }) as JwtPayload; // or your auth logic


            // ✅ attach user manually
            (client as any).user = user;

            const room = `user:${user.sub}`;
            client.join(room);

            if (user.role === "ADMIN") {
                client.join(ADMINS_DASHBOARD_ROOM);
            }

            this.logger.log(`Client connected: ${client.id}, joined ${room}`);
        } catch (err) {
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }



}