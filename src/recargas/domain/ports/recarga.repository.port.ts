import { Recarga } from "../entities/recarga.entity"

export interface IRecargaRepository {
    save(recarga: Recarga): Promise<Recarga>
    findById(id: string): Promise<Recarga | null>
    findByTelefono(telefono: string): Promise<Recarga[]>
    findPendientesByTelefono(telefono: string): Promise<Recarga[]>
    update(recarga: Recarga): Promise<Recarga>
    findAll(filtros: { estado?: string }): Promise<Recarga[]>
    contarPorOperador(): Promise<Record<string, number>>
    contarPorEstado(): Promise<Record<string, number>>
}

export const RECARGA_REPOSITORY = 'RECARGA_REPOSITORY'