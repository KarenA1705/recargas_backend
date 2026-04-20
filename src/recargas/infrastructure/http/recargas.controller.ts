import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards, Request, Get, Param, Query, Patch } from "@nestjs/common";
import { JwtGuard } from "../guards/jwt.guard";
import { CrearRecargaUseCase } from "src/recargas/application/use-cases/crear-recarga.use-case";
import { ConsultarRecargaUseCase } from "src/recargas/application/use-cases/consultar-recarga.use-case";
import { CancelarRecargaUseCase } from "src/recargas/application/use-cases/cancelar-recarga.use-case";
import { CompletarRecargaUseCase } from "src/recargas/application/use-cases/completar-recarga.use-case";
import { EstadisticasRecargasUseCase } from "src/recargas/application/use-cases/estadisticas-recargas.use-case";
import { CrearRecargaDto } from "src/recargas/application/dtos/crear-recarga.dto";
import { ConsultarPorTelefonoUseCase } from "src/recargas/application/use-cases/consultar-recarga-telefono.use-case";

interface RequestConUsuario extends Request {
    user: { id: string; email: string }
}

@Controller('recargas')
@UseGuards(JwtGuard)
export class RecargasController {
    constructor(
        private readonly crearRecarga: CrearRecargaUseCase,
        private readonly consultarRecarga: ConsultarRecargaUseCase,
        private readonly completarRecarga: CompletarRecargaUseCase,
        private readonly cancelarRecarga: CancelarRecargaUseCase,
        private readonly estadisticasRecargas: EstadisticasRecargasUseCase,
        private readonly consultarRecargaTelefono: ConsultarPorTelefonoUseCase,
    ) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async crear(@Body() dto: CrearRecargaDto, @Request() req: RequestConUsuario) {
        const resultado = await this.crearRecarga.execute(dto, req.user.id);
        return resultado;
    }

    @Get('estadisticas')
    async estadisticas() {
        return await this.estadisticasRecargas.execute()
    }

    @Get(':id')
    async consulta(@Param('id') id: string) {
        return await this.consultarRecarga.execute(id);
    }

    @Get()
    async listar(@Query('telefono') telefono?: string) {
        if(!telefono) {
            return []
        }
        return await this.consultarRecargaTelefono.execute(telefono)
    }

    @Patch(':id/completar')
    async completar(@Param('id') id: string) {
        return await this.completarRecarga.execute(id)
    }

    @Patch(':id/cancelar')
    async cancelar(@Param('id') id: string) {
        return await this.cancelarRecarga.execute(id)
    }
}