import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { IRecargaRepository } from "src/recargas/domain/ports/recarga.repository.port";
import { RecargaDocument, RecargaSchemaClass } from "../schemas/recarga.schema";
import { Model } from "mongoose";
import { Recarga } from "src/recargas/domain/entities/recarga.entity";
import { Telefono } from "src/recargas/domain/value-objects/telefono.vo";
import { MontoRecarga } from "src/recargas/domain/value-objects/monto-recarga.vo";
import { Operador } from "src/recargas/domain/value-objects/operador.vo";

@Injectable()
export class RecargaMongoRepository implements IRecargaRepository {
    constructor(
        @InjectModel(RecargaSchemaClass.name)
        private readonly model: Model<RecargaDocument>,
    ) { }

    async save(recarga: Recarga): Promise<Recarga> {
        const doc = new this.model(this.toDocument(recarga));
        const saved = await doc.save();
        return this.toDomain(saved);
    }

    async findById(id: string): Promise<Recarga | null> {
        const doc = await this.model.findById(id).exec();
        return doc ? this.toDomain(doc) : null;
    }

    async findByTelefono(telefono: string): Promise<Recarga[]> {
        const docs = await this.model.find({ telefono })
            .sort({ createdAt: -1 })
            .exec();
        return docs.map(d => this.toDomain(d));
    }

    async findPendientesByTelefono(telefono: string): Promise<Recarga[]> {
        const docs = await this.model.find({ telefono, estado: 'PENDIENTE' })
            .exec();
        return docs.map(d => this.toDomain(d));
    }

    async update(recarga: Recarga): Promise<Recarga> {
        const doc = await this.model.findByIdAndUpdate(
            recarga.id,
            { estado: recarga.estado, updatedAt: recarga.actualizadoEn },
            { new: true },
        ).exec();

        if (!doc) throw new Error(`Recarga ${recarga.id} no encontrada`)
        return this.toDomain(doc);
    }

    async findAll(filtros: { estado?: string; }): Promise<Recarga[]> {
        const query = filtros.estado ? { estado: filtros.estado } : {}
        const docs = await this.model.find(query).sort({ createdAt: -1 }).exec();
        return docs.map(d => this.toDomain(d));
    }

    async contarPorOperador(): Promise<Record<string, number>> {
        const resultado = await this.model.aggregate([
            { $group: { _id: '$operador', total: { $sum: 1 } } }
        ]);

        return resultado.reduce((acc, item) => {
            acc[item._id] = item.total
            return acc
        }, {} as Record<string, number>)
    }

    async contarPorEstado(): Promise<Record<string, number>> {
        const resultado = await this.model.aggregate([
            { $group: { _id: '$estado', total: { $sum: 1 } } },
        ])
        return resultado.reduce((acc, item) => {
            acc[item._id] = item.total
            return acc
        }, {} as Record<string, number>)
    }

    private toDomain(doc: RecargaDocument): Recarga {
        const d = doc as unknown as {
            _id: { toString(): string }
            createdAt: Date
            updatedAt: Date
        }
        return new Recarga({
            id: d._id.toString(),
            telefono: new Telefono(doc.telefono),
            monto: new MontoRecarga(doc.monto),
            operador: new Operador(doc.operador),
            estado: doc.estado as 'PENDIENTE' | 'COMPLETADA' | 'CANCELADA',
            usuarioId: doc.usuarioId,
            creadoEn: d.createdAt,
            actualizadoEn: d.updatedAt,
        })
    }

    private toDocument(recarga: Recarga) {
        return {
            telefono: recarga.telefono.valor,
            monto: recarga.monto.valor,
            operador: recarga.operador.valor,
            estado: recarga.estado,
            usuarioId: recarga.usuarioId,
        }
    }

}