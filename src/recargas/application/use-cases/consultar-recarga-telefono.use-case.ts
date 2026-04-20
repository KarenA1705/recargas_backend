import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Inject, Injectable } from "@nestjs/common";
import type { Cache } from "cache-manager";
import { Recarga } from "src/recargas/domain/entities/recarga.entity";
import { RECARGA_REPOSITORY, type IRecargaRepository } from "src/recargas/domain/ports/recarga.repository.port";
import { KafkaProducer } from "src/recargas/infrastructure/kafka/kafka.producer";
import { AppError } from "src/shared/infrastructure/errors/app.error";

@Injectable()
export class ConsultarPorTelefonoUseCase {
    constructor(
        @Inject(RECARGA_REPOSITORY)
        private readonly recargaRepositorio: IRecargaRepository,

        @Inject(CACHE_MANAGER)
        private readonly cache: Cache,

        private readonly kafkaProducer: KafkaProducer,
    ) { }

    async execute(telefono: string): Promise<Recarga[]> {
        const clave = `recarga:${telefono}`;
        const cache = await this.cache.get<Recarga[]>(clave)
        if (cache) return cache;

        const result = await this.recargaRepositorio.findByTelefono(telefono);
        if (!result) {
            throw AppError.noEncontradoTelefono('Recarga', telefono)
        }

        await this.cache.set(clave, result, 60)

        return result;
    }
}