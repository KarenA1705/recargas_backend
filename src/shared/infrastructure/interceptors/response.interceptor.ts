import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { map, Observable } from "rxjs";

interface SuccessResponse<T> {
    statusCode: number;
    data: T;
    timestamp: string
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, SuccessResponse<T>> {

    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<SuccessResponse<T>> {
        const statusCode = context
            .switchToHttp()
            .getResponse<{ statusCode: number }>()
            .statusCode

        return next.handle().pipe(
            map(data => ({
                statusCode,
                data,
                timestamp: new Date().toISOString(),
            }))
        )
    }

}