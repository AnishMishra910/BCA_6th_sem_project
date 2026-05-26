import { ExecutionContext, Injectable } from "@nestjs/common";
import { ThrottlerException, ThrottlerGuard, ThrottlerLimitDetail } from "@nestjs/throttler";


@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {



    protected async getTracker(req: Record<string, any>): Promise<string> {
        const email = req.body.email || "anonymous";
        return `login-${email}`;
    }

    protected async getLimit(): Promise<number> {
        return Promise.resolve(10)
    }

    protected getTTL(): Promise<number> {
        return Promise.resolve(60 * 1000);
    }

    protected async throwThrottlingException(context: ExecutionContext, throttlerLimitDetail: ThrottlerLimitDetail): Promise<void> {
        throw new ThrottlerException("Too many login attempts. Please try again in a minute.");
    }
}