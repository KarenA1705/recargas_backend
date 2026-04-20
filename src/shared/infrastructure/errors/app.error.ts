import { HttpException, HttpStatus } from "@nestjs/common";
import { ErrorCode } from "./error-codes";

interface ErrorBody {
    errorCode: ErrorCode;
    mensaje: string;
}

export class AppError extends HttpException {

    readonly errorCode: ErrorCode;
    constructor(errorCode: ErrorCode, mensaje: string, status: HttpStatus) {
        super({ errorCode, mensaje } as ErrorBody, status);
        this.errorCode = errorCode;
    }

    static tokenInvalido(): AppError {
        return new AppError(
            ErrorCode.TOKEN_INVALIDO,
            'Token inválido o expirado',
            HttpStatus.UNAUTHORIZED,
        );
    }

    static limiteRecargasPendientes(telefono: string): AppError {
        return new AppError(
            ErrorCode.LIMITE_RECARGAS_PENDIENTES,
            `El teléfono ${telefono} ya tiene 3 recargas pendientes`,
            HttpStatus.CONFLICT,
        )
    }

    static operadorInvalido(operador: string): AppError {
        return new AppError(
            ErrorCode.OPERADOR_INVALIDO,
            `El operador ${operador} no es válido. Use: CLARO, MOVISTAR, TIGO, WOM`,
            HttpStatus.BAD_REQUEST,
        )
    }

    static estadoInvalido(accion: string, estadoActual: string): AppError {
        return new AppError(
            ErrorCode.ESTADO_INVALIDO,
            `No se puede ${accion} una recarga en estado ${estadoActual}`,
            HttpStatus.CONFLICT,
        )
    }

    static recargaNoCancelable(id: string): AppError {
        return new AppError(
            ErrorCode.RECARGA_NO_CANCELABLE,
            `La recarga ${id} no se puede cancelar porque no está pendiente`,
            HttpStatus.CONFLICT,
        )
    }

    static noEncontrado(recurso: string, id: string): AppError {
        return new AppError(
            ErrorCode.RECURSO_NO_ENCONTRADO,
            `${recurso} con id ${id} no encontrado`,
            HttpStatus.NOT_FOUND,
        )
    }

    static noEncontradoTelefono(recurso: string, telefono: string): AppError {
        return new AppError(
            ErrorCode.RECURSO_NO_ENCONTRADO,
            `${recurso} con telefono ${telefono} no encontrado`,
            HttpStatus.NOT_FOUND,
        )
    }

    static errorServicioExterno(servicio: string, detalle: string): AppError {
        return new AppError(
            ErrorCode.ERROR_SERVICIO_EXTERNO,
            `Error al llamar ${servicio}: ${detalle}`,
            HttpStatus.BAD_GATEWAY,
        )
    }

    static usuarioNoAutorizado(usuarioId: string): AppError {
        return new AppError(
            ErrorCode.USUARIO_NO_AUTORIZADO,
            `El usuario ${usuarioId} no está autorizado para esta operación`,
            HttpStatus.FORBIDDEN,
        )
    }
}