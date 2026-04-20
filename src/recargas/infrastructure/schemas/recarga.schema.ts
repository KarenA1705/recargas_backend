import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type RecargaDocument = HydratedDocument<RecargaSchemaClass>

@Schema({ collection: 'recargas', timestamps: true })
export class RecargaSchemaClass {

    @Prop({ required: true })
    telefono!: string

    @Prop({ required: true, type: Number })
    monto!: number

    @Prop({ required: true, enum: ['CLARO', 'MOVISTAR', 'TIGO', 'WOM'] })
    operador!: string

    @Prop({
        required: true,
        enum: ['PENDIENTE', 'COMPLETADA', 'CANCELADA'],
        default: 'PENDIENTE',
    })
    estado!: string

    @Prop({ required: true })
    usuarioId!: string
}

export const RecargaSchema = SchemaFactory.createForClass(RecargaSchemaClass)

RecargaSchema.index({ telefono: 1 })
RecargaSchema.index({ usuarioId: 1 })
RecargaSchema.index({ estado: 1 })
RecargaSchema.index({ telefono: 1, estado: 1 })