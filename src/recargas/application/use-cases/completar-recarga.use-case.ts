import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Inject, Injectable } from "@nestjs/common";
import type { Cache } from "cache-manager";
import { Recarga } from "src/recargas/domain/entities/recarga.entity";
import { RECARGA_REPOSITORY, type IRecargaRepository } from "src/recargas/domain/ports/recarga.repository.port";
import { KafkaProducer } from "src/recargas/infrastructure/kafka/kafka.producer";
import { AppError } from "src/shared/infrastructure/errors/app.error";

@Injectable()
export class CompletarRecargaUseCase {
    constructor(
        @Inject(RECARGA_REPOSITORY)
        private readonly recargaRepositorio: IRecargaRepository,

        @Inject(CACHE_MANAGER)
        private readonly cache: Cache,

        private readonly kafkaProducer: KafkaProducer,
    ) { }

    async execute(id: string): Promise<Recarga> {
        const recarga = await this.recargaRepositorio.findById(id);
        if (!recarga) {
            throw AppError.noEncontrado('Recarga', id);
        }

        let recargaCompletada: Recarga
        try {
            recargaCompletada = await recarga.completar()
        } catch (error) {
            throw AppError.recargaNoCancelable(id)
        }

        const completada = await this.recargaRepositorio.update(recargaCompletada)

        await this.cache.del(`recarga:${id}`)
        await this.cache.del(`recargas:tel:${recarga.telefono.valor}`)
        await this.cache.del('recargas:estadisticas')

        await this.kafkaProducer.publicar('recarga.completada', {
            recargaId: completada.id,
            telefono: completada.telefono.valor,
            monto: completada.monto.valor,
            operador: completada.operador.valor,
            usuarioId: completada.usuarioId,
            timestamp: new Date().toISOString(),
        })

        return completada
    }
}