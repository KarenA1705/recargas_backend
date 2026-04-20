export type OperadorValido = 'CLARO' | 'MOVISTAR' | 'TIGO' | 'WOM'

const OPERADORES_VALIDOS: OperadorValido[] = ['CLARO', 'MOVISTAR', 'TIGO', 'WOM']

export class Operador {
    readonly valor: OperadorValido;
    constructor(valor: string) {
        if (!valor?.trim()) {
            throw new Error('El operador no puede estar vacío')
        }

        const upper = valor.toUpperCase();
        if (!OPERADORES_VALIDOS.includes(upper as OperadorValido)) {
            throw new Error(
                `Operador inválido: ${valor}. Válidos: ${OPERADORES_VALIDOS.join(', ')}`
            )
        }
        this.valor = upper as OperadorValido
    }

    equals(otro: Operador): boolean {
        return this.valor === otro.valor
    }

    toString(): string {
        return this.valor
    }

    toJSON(): string {
        return this.valor
    }
}