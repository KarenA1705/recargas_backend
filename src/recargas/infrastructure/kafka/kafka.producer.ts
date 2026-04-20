import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Kafka, Producer } from "kafkajs"
import { ConfigService } from '@nestjs/config'

@Injectable()
export class KafkaProducer implements OnModuleInit, OnModuleDestroy {

    private readonly logger = new Logger(KafkaProducer.name);
    private readonly kafka: Kafka
    private readonly producer: Producer

    constructor(private readonly config: ConfigService) {
        this.kafka = new Kafka({
            clientId: 'puntored-recargas',
            brokers: [this.config.get<string>('KAFKA_BROKER') ?? 'localhost:9092'],
        })
        this.producer = this.kafka.producer()
    }

    async onModuleInit() {
        await this.producer.connect()
        this.logger.log('Kafka producer conectado')
    }

    async onModuleDestroy() {
        await this.producer.disconnect()
        this.logger.log('Kafka producer desconectado')
    }

    async publicar(topic: string, mensaje: object): Promise<void> {
        try {
            await this.producer.send({
                topic,
                messages: [{
                    value: JSON.stringify(mensaje),
                    timestamp: Date.now().toString(),
                }],
            })
            this.logger.log(`Evento publicado en ${topic}`)
        } catch (error) {
            this.logger.error(`Error publicando en ${topic}:`, error)
        }
    }
}