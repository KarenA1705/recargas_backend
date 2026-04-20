import { config } from 'process';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Consumer, EachMessagePayload, Kafka } from "kafkajs";
import { ConfigService } from '@nestjs/config';

@Injectable()
export class KafkaConsumer implements OnModuleInit, OnModuleDestroy {

    private readonly logger = new Logger(KafkaConsumer.name)
    private readonly kafka: Kafka;
    private readonly consumer: Consumer;

    constructor(private readonly config: ConfigService) {
        this.kafka = new Kafka({
            clientId: 'puntored-recargas-consumer',
            brokers: [this.config.get<string>('KAFKA_BROKER') ?? 'localhost:9092'],
        })

        this.consumer = this.kafka.consumer({
            groupId: 'recargas-auditoria-group',
        })
    }

    async onModuleInit() {
        await this.consumer.connect();
        this.logger.log('Kafka consumer conectado')

        await this.consumer.subscribe({
            topics: ['recarga.creada', 'recarga.completada', 'recarga.cancelada'],
            fromBeginning: false,
        })

        await this.consumer.run({
            eachMessage: async (payload: EachMessagePayload) => {
                this.procesarMensaje(payload)
            },
        })
    }

    async onModuleDestroy() {
        await this.consumer.disconnect();
        this.logger.log('Kafka consumer desconectado')
    }

    private async procesarMensaje(payload: EachMessagePayload): Promise<void> {
        const topic = payload.topic;
        const partition = payload.partition;
        const message = payload.message;

        if (!message.value) {
            this.logger.warn(`Mensaje vacío en topic ${topic}`)
            return
        }

        try {
            const datos = JSON.parse(message.value.toString()) as Record<string, unknown>
            this.logger.log(`Evento recibido | topic: ${topic} | partition: ${partition} | offset: ${message.offset}`)

            switch (topic) {
                case 'recarga.creada':
                    this.handleRecargaCreada(datos)
                    break;
                case 'recarga.completada':
                    this.handleRecargaCompletada(datos)
                    break;
                case 'recarga.cancelada':
                    this.handleRecargaCancelada(datos)
                    break;
                default:
                    this.logger.log(`Topic desconocido: ${topic}`)
            }
        } catch (error) {
            this.logger.error(`Error procesando mensaje del topic ${topic}:`, error)
        }
    }

    private async handleRecargaCreada(datos: Record<string, unknown>): Promise<void> {
        this.logger.log(
            `Recarga creada | ` +
            `id: ${[datos['recargaId']]} | ` +
            `teléfono: ${datos['telefono']} | ` +
            `monto: $${datos['monto']} | ` +
            `operador: ${datos['operador']}`
        )
    }

    private async handleRecargaCompletada(datos: Record<string, unknown>): Promise<void> {
        this.logger.log(
            `Recarga completada | ` +
            `id: ${[datos['recargaId']]} | ` +
            `teléfono: ${datos['telefono']} | ` +
            `monto: $${datos['monto']} | ` +
            `operador: ${datos['operador']}`
        )
    }

    private async handleRecargaCancelada(datos: Record<string, unknown>): Promise<void> {
        this.logger.log(
            `Recarga cancelada | ` +
            `id: ${[datos['recargaId']]} | ` +
            `teléfono: ${datos['telefono']} | ` +
            `monto: $${datos['monto']} | ` +
            `operador: ${datos['operador']}`
        )
    }


}