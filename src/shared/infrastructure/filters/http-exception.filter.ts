import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { AppError } from "../errors/app.error";
import { Request, Response } from 'express'

interface ErrorResponse {
    statusCode: number;
    timestamp: string;
    path: string;
    error: string;
    errorCode?: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(HttpExceptionFilter.name);

    catch(exception: any, host: ArgumentsHost): void {

        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>()

        let statusCode: number;
        let error: string;
        let errorCode: string | undefined;

        if (exception instanceof AppError) {
            statusCode = exception.getStatus();
            const body = exception.getResponse() as { errorCode: string, mensaje: string };
            error = body.mensaje
            errorCode = body.errorCode
        } else if (exception instanceof HttpException) {
            statusCode = exception.getStatus();
            const body = exception.getResponse();

            if (typeof body === 'string') {
                error = body
            } else if (typeof body === 'object' && body !== null) {
                const b = body as Record<string, unknown>
                if (Array.isArray(b['message'])) {
                    error = (b['message'] as string[]).join(', ')
                } else {
                    error = (b['message'] as string) ?? (b['error'] as string) ?? 'Error desconocido'
                }
            } else {
                error = 'Error desconocido'
            }

        } else if (exception instanceof Error) {
            statusCode = HttpStatus.INTERNAL_SERVER_ERROR
            error = 'Error interno del servidor'
            this.logger.error(
                `[${request.method}] ${request.url} — ${exception.message}`,
                exception.stack,
            )

        } else {
            statusCode = HttpStatus.INTERNAL_SERVER_ERROR
            error = 'Error interno del servidor'
        }

        if (statusCode >= 500) {
            this.logger.error(`${request.method} ${request.url} → ${statusCode}: ${error}`)
        } else if (statusCode >= 400) {
            this.logger.warn(`${request.method} ${request.url} → ${statusCode}: ${error}`)
        }

        const respuesta: ErrorResponse = {
            statusCode,
            timestamp: new Date().toISOString(),
            path: request.url,
            error,
        }

        if(errorCode) respuesta.errorCode = errorCode;
        
        response.status(statusCode).json(respuesta);

    }
}