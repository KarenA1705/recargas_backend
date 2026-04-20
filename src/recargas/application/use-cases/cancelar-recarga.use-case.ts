import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Inject, Injectable } from "@nestjs/common";
import { Kafka } from "@nestjs/microservices/external/kafka.interface";
import { Recarga } from "src/recargas/domain/entities/recarga.entity";
import { RECARGA_REPOSITORY } from "src/recargas/domain/ports/recarga.repository.port";
import type { IRecargaRepository } from "src/recargas/domain/ports/recarga.repository.port";
import { AppError } from "src/shared/infrastructure/errors/app.error";
import type { Cache } from 'cache-manager'
import { KafkaProducer } from "src/recargas/infrastructure/kafka/kafka.producer";

@Injectable()
export class CancelarRecargaUseCase {
    constructor(
        @Inject(RECARGA_REPOSITORY)
        private readonly recargRepositorio: IRecargaRepository,

        @Inject(CACHE_MANAGER)
        private readonly cache: Cache,

        private readonly kafkaProducer: KafkaProducer,
    ) { }

    async execute(id: string): Promise<Recarga> {
        const recarga = await this.recargRepositorio.findById(id);
        if (!recarga) {
            throw AppError.noEncontrado('recarga', id)
        }

        let recargaCancelada: Recarga
        try {
            recargaCancelada = recarga.cancelar();
        } catch (error) {
            throw AppError.recargaNoCancelable(id)
        }

        const actualizada = await this.recargRepositorio.update(recargaCancelada);

        await this.cache.del(`recarga:${id}`)
        await this.cache.del(`recargas:tel:${recarga.telefono.valor}`)
        await this.cache.del('recargas:estadisticas')

        await this.kafkaProducer.publicar('recarga.cancelada', {
            recargaId: actualizada.id,
            telefono: actualizada.telefono.valor,
            monto: actualizada.monto.valor,
            operador: actualizada.operador.valor,
            usuarioId: actualizada.usuarioId,
            timestamp: new Date().toISOString(),
        })
        
        return actualizada
    }


}