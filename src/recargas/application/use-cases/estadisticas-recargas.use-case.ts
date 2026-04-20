import { CACHE_MANAGER } from "@nestjs/cache-manager"
import { Inject, Injectable } from "@nestjs/common"
import { RECARGA_REPOSITORY, type IRecargaRepository } from "src/recargas/domain/ports/recarga.repository.port"
import { Cache } from "@nestjs/cache-manager"

export interface EstadisticasResult {
    porOperador: Record<string, number>
    porEstado: Record<string, number>
}

@Injectable()
export class EstadisticasRecargasUseCase {

    constructor(
        @Inject(RECARGA_REPOSITORY)
        private readonly recargaRepo: IRecargaRepository,

        @Inject(CACHE_MANAGER)
        private readonly cache: Cache,
    ) { }

    async execute(): Promise<EstadisticasResult> {
        const clave = 'recargas:estadisticas';
        const cached = await this.cache.get<EstadisticasResult>(clave);
        if (cached) return cached;

        const [porOperador, porEstado] = await Promise.all([
            this.recargaRepo.contarPorOperador(),
            this.recargaRepo.contarPorEstado(),
        ])

        const resultado = { porOperador, porEstado }
        await this.cache.set(clave, resultado, 300)

        return resultado
    }
}