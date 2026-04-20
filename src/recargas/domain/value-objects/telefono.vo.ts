export class Telefono {
    readonly valor: string;
    constructor(valor: string) {

        if (!valor?.trim()) {
            throw new Error('El teléfono no puede estar vacío')
        }

        const soloNumeros = /^\d+$/.test(valor);
        if (!soloNumeros) {
            throw new Error('El teléfono solo puede contener números')
        }

        if (valor.length !== 10) {
            throw new Error('El teléfono debe tener exactamente 10 dígitos')
        }

        if (!valor.startsWith('3')) {
            throw new Error('El teléfono debe iniciar en 3 (número colombiano)')
        }

        this.valor = valor;
    }

    equals(otro: Telefono): boolean {
        return this.valor === otro.valor;
    }

    toString(): string {
        return this.valor;
    }

    toJSON(): string {
        return this.valor
    }
}