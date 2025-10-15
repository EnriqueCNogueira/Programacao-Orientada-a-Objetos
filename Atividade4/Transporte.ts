abstract class Transporte {
    abstract move(): void
}

class Aviao extends Transporte {
    move(): void {
        console.log("O avião está voando pelos céus.")
    }
}

class Navio extends Transporte {
    move(): void {
        console.log("O navio está navegando no oceano.")
    }
}

class Carro extends Transporte {
    move(): void {
        console.log("O carro está rodando na estrada.")
    }
}

console.log("--- Sistema de Meios de Transporte ---")
const meuAviao = new Aviao()
const meuNavio = new Navio()
const meuCarro = new Carro()

meuAviao.move()
meuNavio.move()
meuCarro.move()