abstract class ProcessarDocumento {
    public executar(): void {
        this.abrir()
        this.processar()
        this.salvar()
        this.fechar()
    }

    protected abstract abrir(): void
    protected abstract processar(): void
    protected abstract salvar(): void
    
    protected fechar(): void {
        console.log("Documento fechado com sucesso.")
    }
}

class ProcessarPDF extends ProcessarDocumento {
    protected abrir(): void {
        console.log("Abrindo arquivo PDF...")
    }
    protected processar(): void {
        console.log("Processando dados do PDF...")
    }
    protected salvar(): void {
        console.log("Salvando o arquivo PDF.")
    }
}

class ProcessarTXT extends ProcessarDocumento {
    protected abrir(): void {
        console.log("Abrindo arquivo de texto...")
    }
    protected processar(): void {
        console.log("Lendo e processando o texto...")
    }
    protected salvar(): void {
        console.log("Salvando o arquivo txt.")
    }
}

console.log("\n--- Fluxo de Processamento de Documentos ---")

console.log("\nProcessando arquivo PDF:")
const processarPdf = new ProcessarPDF()
processarPdf.executar()

console.log("\nProcessando arquivo TXT:")
const processarTxt = new ProcessarTXT()
processarTxt.executar()