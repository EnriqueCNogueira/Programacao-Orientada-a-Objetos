interface GatewayPagamento {
    processarPagamento(valor: number): void
}

class StripeGateway implements GatewayPagamento {
    processarPagamento(valor: number): void {
        console.log(`Processando R$${valor.toFixed(2)} com Stripe.`)
    }
}

class PayPalGateway implements GatewayPagamento {
    processarPagamento(valor: number): void {
        console.log(`Processando R$${valor.toFixed(2)} com PayPal.`)
    }
}

class PixGateway implements GatewayPagamento {
    processarPagamento(valor: number): void {
        console.log(`Processando R$${valor.toFixed(2)} com Pix.`)
    }
}

class ServicoPagamento {
    private gateway: GatewayPagamento

    constructor(gateway: GatewayPagamento) {
        this.gateway = gateway
    }

    public realizarPagamento(valor: number): void {
        this.gateway.processarPagamento(valor)
    }
}

console.log("\n--- Serviço de Pagamentos ---")

const servicoStripe = new ServicoPagamento(new StripeGateway())
servicoStripe.realizarPagamento(50.00)

const servicoPayPal = new ServicoPagamento(new PayPalGateway())
servicoPayPal.realizarPagamento(100.00)

const servicoPix = new ServicoPagamento(new PixGateway())
servicoPix.realizarPagamento(150.00)