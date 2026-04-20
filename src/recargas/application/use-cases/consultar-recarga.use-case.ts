import { Cache, CACHE_MANAGER } from "@nestjs/cache-manager";
import { Inject, Injectable } from "@nestjs/common";
import { Recarga } from "src/recargas/domain/entities/recarga.entity";
import { RECARGA_REPOSITORY } from "src/recargas/domain/ports/recarga.repository.port";
import type { IRecargaRepository } from "src/recargas/domain/ports/recarga.repository.port";
import { AppError } from "src/shared/infrastructure/errors/app.error";

@Injectable()
export class ConsultarRecargaUseCase {
    constructor(
        @Inject(RECARGA_REPOSITORY)
        private readonly recargaRepo: IRecargaRepository,

        @Inject(CACHE_MANAGER)
        private readonly cache: Cache,
    ) { }

    async execute(id: string): Promise<Recarga> {
        const clave = `recarga:${id}`;
        const cached = await this.cache.get<Recarga>(clave);
        if (cached) return cached;

        const recarga = await this.recargaRepo.findById(id);
        if (!recarga) {
            throw AppError.noEncontrado('Recarga', id)
        }

        await this.cache.set(clave, recarga, 60);
        return recarga;
    }
}