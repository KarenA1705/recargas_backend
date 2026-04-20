import { Inject, Injectable, OnModuleInit } from "@nestjs/common"
import type { ClientGrpc } from '@nestjs/microservices'
import { firstValueFrom } from "rxjs"
import { AppError } from "src/shared/infrastructure/errors/app.error"

interface AuthGrpcService {
    validarUsuario(data: { usuarioId: string }): any
}

interface ValidarUsuarioResponse {
    existe: boolean
    activo: boolean
    mensaje: string
}

export const AUTH_GRPC_CLIENT = 'AUTH_GRPC_CLIENT'

@Injectable()
export class AuthGrpcClient implements OnModuleInit {
    private authService!: AuthGrpcService
    constructor(
        @Inject(AUTH_GRPC_CLIENT)
        private readonly client: ClientGrpc,
    ) { }

    onModuleInit() {
        this.authService = this.client.getService<AuthGrpcService>('AuthService')
    }

    async validarUsuario(usuarioId: string): Promise<void> {
        console.log('Iniciando llamada gRPC con usuarioId:', usuarioId)
        console.log('authService:', this.authService)
        console.log('métodos disponibles:', Object.keys(this.authService ?? {}))
        try {
            const observable = this.authService.validarUsuario({ usuarioId: usuarioId })
            console.log('observable creado:', observable)

            const respuesta = await firstValueFrom<ValidarUsuarioResponse>(observable)
            console.log('respuesta recibida:', respuesta)

            if (!respuesta.existe) {
                throw AppError.noEncontrado('Usuario', usuarioId)
            }

            if (!respuesta.activo) {
                throw AppError.usuarioNoAutorizado(usuarioId)
            }

        } catch (error) {
            if (error instanceof AppError) throw error
            throw AppError.errorServicioExterno('auth-service', 'No se pudo validar el usuario')
        }
    }
}