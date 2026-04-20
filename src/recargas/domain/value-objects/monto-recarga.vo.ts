export class MontoRecarga {

    readonly valor: number;
    constructor(valor: number) {
        if (!valor) {
            throw new Error('El monto no puede estar vacío')
        }

        if (typeof valor !== 'number' || isNaN(valor)) {
            throw new Error('El monto debe ser un número')
        }

        if (valor < 1000) {
            throw new Error('El monto mínimo de recarga es $1.000')
        }

        if (valor > 100000) {
            throw new Error('El monto máximo de recarga es $100.000')
        }

        this.valor = valor;
    }

    equals(otro: MontoRecarga): boolean {
        return this.valor === otro.valor
    }

    toString(): string {
        return `$${this.valor.toLocaleString('es-CO')}`
    }

    toJSON(): number {
        return this.valor
    }
}