import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { Response } from "express";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();


    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = "Internal server error";

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      console.log("Global Error Response for debugging ", res)

      if (typeof res === "string") {
        message = res;
      } else if (typeof res === "object" && res !== null) {
        const msg = (res as any).message;
        if (Array.isArray(msg)) {
          message = msg; // ✅ normalize
        } else if (typeof msg === "string") {
          message = msg;
        }
      }
    } else {
      // log unexpected errors
      console.error(exception);
    }

    response.status(status).json({
      success: false,
      message,
    });
  }
}

