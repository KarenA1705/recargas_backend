import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { PassportModule } from '@nestjs/passport'
import { JwtModule } from '@nestjs/jwt'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ClientsModule, Transport } from '@nestjs/microservices'
import { join } from 'path'
import { RecargaSchema, RecargaSchemaClass } from './infrastructure/schemas/recarga.schema'
import { AUTH_GRPC_CLIENT, AuthGrpcClient } from './infrastructure/grpc/auth-grpc.client'
import { RecargasController } from './infrastructure/http/recargas.controller'
import { CrearRecargaUseCase } from './application/use-cases/crear-recarga.use-case'
import { ConsultarRecargaUseCase } from './application/use-cases/consultar-recarga.use-case'
import { CompletarRecargaUseCase } from './application/use-cases/completar-recarga.use-case'
import { CancelarRecargaUseCase } from './application/use-cases/cancelar-recarga.use-case'
import { EstadisticasRecargasUseCase } from './application/use-cases/estadisticas-recargas.use-case'
import { RECARGA_REPOSITORY } from './domain/ports/recarga.repository.port'
import { JwtGuard } from './infrastructure/guards/jwt.guard'
import { KafkaProducer } from './infrastructure/kafka/kafka.producer'
import { RecargaMongoRepository } from './infrastructure/repositories/recarga.mongo.repo'
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy'
import { ConsultarPorTelefonoUseCase } from './application/use-cases/consultar-recarga-telefono.use-case'
import { existsSync } from 'fs'
import { KafkaConsumer } from './infrastructure/kafka/kafka.consumer'

@Module({
    imports: [
        ConfigModule,
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '24h' },
            }),
        }),
        MongooseModule.forFeature([
            { name: RecargaSchemaClass.name, schema: RecargaSchema },
        ]),

        ClientsModule.registerAsync([
            {
                name: AUTH_GRPC_CLIENT,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (config: ConfigService) => {
                    const protoPath = join(process.cwd(), 'src', 'proto', 'auth.proto')
                    console.log('RECARGAS - Proto path:', protoPath)
                    console.log('RECARGAS - Proto existe:', existsSync(protoPath))

                    return {
                        transport: Transport.GRPC,
                        options: {
                            package: 'auth',
                            protoPath,
                            url: config.get<string>('AUTH_GRPC_URL') ?? 'localhost:5001',
                        },
                    }
                },
            },
        ]),
    ],
    controllers: [RecargasController],
    providers: [
        CrearRecargaUseCase,
        ConsultarRecargaUseCase,
        CompletarRecargaUseCase,
        CancelarRecargaUseCase,
        EstadisticasRecargasUseCase,
        ConsultarPorTelefonoUseCase,
        JwtStrategy,
        JwtGuard,
        AuthGrpcClient,
        KafkaProducer,
        KafkaConsumer,
        {
            provide: RECARGA_REPOSITORY,
            useClass: RecargaMongoRepository,
        },
    ],
})
export class RecargasModule { }