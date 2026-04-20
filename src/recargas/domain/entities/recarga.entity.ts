import { MontoRecarga } from "../value-objects/monto-recarga.vo"
import { Operador } from "../value-objects/operador.vo"
import { Telefono } from "../value-objects/telefono.vo"

export type EstadoRecarga = 'PENDIENTE' | 'COMPLETADA' | 'CANCELADA'

interface RecargaProps {
    id: string
    telefono: Telefono
    monto: MontoRecarga
    operador: Operador
    estado: EstadoRecarga
    usuarioId: string
    creadoEn: Date
    actualizadoEn: Date
}

export class Recarga {
    readonly id: string
    readonly telefono: Telefono
    readonly monto: MontoRecarga
    readonly operador: Operador
    readonly estado: EstadoRecarga
    readonly usuarioId: string
    readonly creadoEn: Date
    readonly actualizadoEn: Date

    constructor(props: RecargaProps) {
        this.id = props.id
        this.telefono = props.telefono
        this.monto = props.monto
        this.operador = props.operador
        this.estado = props.estado
        this.usuarioId = props.usuarioId
        this.creadoEn = props.creadoEn
        this.actualizadoEn = props.actualizadoEn
    }

    esPendiente(): boolean {
        return this.estado === 'PENDIENTE'
    }

    estaFinalizada(): boolean {
        return this.estado === 'COMPLETADA' || this.estado === 'CANCELADA'
    }

    completar(): Recarga {
        if (!this.esPendiente()) {
            throw new Error(`No se puede completar una recarga en estado ${this.estado}`)
        }

        return new Recarga({
            ...this,
            estado: 'COMPLETADA',
            actualizadoEn: new Date(),
        })
    }

    cancelar(): Recarga {
        if (!this.esPendiente()) {
            throw new Error(
                `No se puede cancelar una recarga en estado ${this.estado}`
            )
        }
        return new Recarga({
            ...this,
            estado: 'CANCELADA',
            actualizadoEn: new Date(),
        })
    }

}