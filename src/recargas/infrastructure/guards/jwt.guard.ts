import { Injectable } from "@nestjs/common";
import { AuthGuard } from '@nestjs/passport'
import { AppError } from "src/shared/infrastructure/errors/app.error";

@Injectable()
export class JwtGuard extends AuthGuard('jwt') {
    handleRequest<T>(err: Error | null, user: T | false): T {
        if (err || !user) {
            throw AppError.tokenInvalido()
        }
        return user
    }
}