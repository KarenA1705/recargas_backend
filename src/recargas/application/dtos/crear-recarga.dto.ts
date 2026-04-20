import {
    IsString,
    IsNumber,
    IsNotEmpty,
    Min,
    Max,
    Length,
    Matches,
    IsEnum,
} from 'class-validator'

export enum OperadorDto {
    CLARO = 'CLARO',
    MOVISTAR = 'MOVISTAR',
    TIGO = 'TIGO',
    WOM = 'WOM',
}

export class CrearRecargaDto {

    @IsNotEmpty({ message: 'El teléfono no puede estar vacío' })
    @IsString()
    @Length(10, 10, { message: 'El teléfono debe tener exactamente 10 dígitos' })
    @Matches(/^3\d{9}$/, { message: 'El teléfono debe iniciar en 3 y tener 10 dígitos' })
    telefono!: string

    @IsNotEmpty({ message: 'El monto no puede estar vacío' })
    @IsNumber({}, { message: 'El monto debe ser un número' })
    @Min(1000, { message: 'El monto mínimo es $1.000' })
    @Max(100000, { message: 'El monto máximo es $100.000' })
    monto!: number

    @IsNotEmpty({ message: 'El Operador no puede estar vacío' })
    @IsEnum(OperadorDto, { message: 'Operador inválido. Use: CLARO, MOVISTAR, TIGO, WOM' })
    operador!: OperadorDto
}