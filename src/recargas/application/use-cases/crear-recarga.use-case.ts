import { Inject, Injectable } from "@nestjs/common";
import { RECARGA_REPOSITORY } from "src/recargas/domain/ports/recarga.repository.port";
import type { IRecargaRepository } from "src/recargas/domain/ports/recarga.repository.port";
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import type { Cache } from 'cache-manager'
import { Recarga } from "src/recargas/domain/entities/recarga.entity";
import { CrearRecargaDto } from "../dtos/crear-recarga.dto";
import { AuthGrpcClient } from "src/recargas/infrastructure/grpc/auth-grpc.client";
import { KafkaProducer } from "src/recargas/infrastructure/kafka/kafka.producer";
import { AppError } from "src/shared/infrastructure/errors/app.error";
import { Telefono } from "src/recargas/domain/value-objects/telefono.vo";
import { MontoRecarga } from "src/recargas/domain/value-objects/monto-recarga.vo";
import { Operador } from "src/recargas/domain/value-objects/operador.vo";

@Injectable()
export class CrearRecargaUseCase {

    constructor(
        @Inject(RECARGA_REPOSITORY)
        private readonly recargaRepository: IRecargaRepository,

        @Inject(CACHE_MANAGER)
        private readonly cache: Cache,

        private readonly authGrpc: AuthGrpcClient,
        private readonly kafkaProducer: KafkaProducer,
    ) { }

    async execute(dto: CrearRecargaDto, usuarioId: string): Promise<Recarga> {
        await this.authGrpc.validarUsuario(usuarioId);

        const pendientes = await this.recargaRepository.findPendientesByTelefono(dto.telefono);
        if (pendientes.length >= 3) {
            throw AppError.limiteRecargasPendientes(dto.telefono);
        }

        const telefono = new Telefono(dto.telefono);
        const monto = new MontoRecarga(dto.monto);
        const operador = new Operador(dto.operador);

        const recarga = new Recarga({
            id: crypto.randomUUID(),
            telefono,
            monto,
            operador,
            estado: 'PENDIENTE',
            usuarioId,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });

        const guardada = await this.recargaRepository.save(recarga);
        await this.cache.del(`recargas:tel:${dto.telefono}`)

        await this.kafkaProducer.publicar('recarga.creada', {
            recargaId: guardada.id,
            telefono: guardada.telefono,
            monto: guardada.monto,
            operador: guardada.operador,
            usuarioId: guardada.usuarioId,
            timestamp: new Date().toISOString(),
        })

        return guardada;

    }
}