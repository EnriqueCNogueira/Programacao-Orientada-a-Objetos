// --- Definição de Tipos ---
type StatusExemplar =
    | 'Disponível'
    | 'Emprestado'
    | 'Danificado'

type StatusEmprestimo =
    | 'Ativo'
    | 'Concluído'

// --- CLASSE 1: O MODELO DO LIVRO ---
class Livro {
    constructor(
        public titulo: string,
        public autor: string,
        public editora: string,
        public genero: string,
        public ano: number
    ) {}
}

// --- CLASSE 2: O MODELO DOS EXEMPLARES ---
class Exemplar {
    constructor(
        public readonly exemplarID: number,
        public readonly livro: Livro,
        public status: StatusExemplar
    ) {}
}

// --- CLASSE 3: O MODELO DO USUÁRIO ---
class Usuario {
    public emprestimosAtivos: Emprestimo[] = []

    constructor(
        public readonly usuarioID: number,
        public readonly nome: string
    ) {}
}

// --- CLASSE 4: O MODELO DO EMPRÉSTIMO ---
class Emprestimo {
    constructor(
        public readonly emprestimoID: number,
        public readonly usuario: Usuario,
        public readonly exemplar: Exemplar,
        public readonly dataEmprestimo: Date,
        public readonly dataMaxima: Date,
        public status: StatusEmprestimo
    ) {}

    diasAtraso(hoje: Date): number {
        const dataDevolucao = new Date(hoje)
        dataDevolucao.setHours(0, 0, 0, 0)

        const dataLimite = new Date(this.dataMaxima)
        dataLimite.setHours(0, 0, 0, 0)

        if (dataDevolucao <= dataLimite) {
            return 0
        }

        const diferencaEmMs = dataDevolucao.getTime() - dataLimite.getTime()
        const dias = Math.ceil(diferencaEmMs / (1000 * 60 * 60 * 24))
        return dias
    }
}

// --- CLASSE 5: O GERENCIADOR ---
class Biblioteca {
    private livros: Livro[] = []
    private exemplares: Exemplar[] = []
    private usuarios: Usuario[] = []
    private emprestimos: Emprestimo[] = []

    private idExemplar: number = 1
    private idUsuario: number = 1
    private idEmprestimo: number = 1

    adicionaLivro(titulo: string, autor: string, editora:string, genero: string, ano: number): Livro {
        const novoLivro = new Livro(titulo, autor, editora, genero, ano)
        this.livros.push(novoLivro)
        return novoLivro
    }

    adicionaExemplar(livro: Livro, quantidade: number): Exemplar[] {
        const novosExemplares: Exemplar[] = []
        for (let i = 0; i < quantidade; i++) {
            const novoExemplar = new Exemplar(this.idExemplar, livro, "Disponível")
            this.exemplares.push(novoExemplar)
            novosExemplares.push(novoExemplar)
            this.idExemplar++
        }
        return novosExemplares
    }

    adicionaUsuario(nome: string): Usuario {
        const novoUsuario = new Usuario(this.idUsuario, nome)
        this.usuarios.push(novoUsuario)
        this.idUsuario++
        return novoUsuario
    }

    emprestar(usuario: Usuario, exemplar: Exemplar, data: Date): Emprestimo {
        if (usuario.emprestimosAtivos.length >= 3) {
            throw new Error("Usuário já possui 3 empréstimos ativos.")
        }

        if (exemplar.status !== "Disponível") {
            throw new Error("Exemplar não está disponível.")
        }

        const dataMaxima = new Date(data)
        dataMaxima.setDate(dataMaxima.getDate() + 14)

        const novoEmprestimo = new Emprestimo(this.idEmprestimo, usuario, exemplar, data, dataMaxima, "Ativo")
        this.emprestimos.push(novoEmprestimo)
        usuario.emprestimosAtivos.push(novoEmprestimo)
        exemplar.status = "Emprestado"
        this.idEmprestimo++
        return novoEmprestimo
    }

    devolver(exemplar: Exemplar, data: Date): void {
        const emprestimoAtivo = this.emprestimos.find(e =>
            e.exemplar.exemplarID === exemplar.exemplarID && e.status === 'Ativo'
        )

        if (!emprestimoAtivo) {
            throw new Error("Este exemplar não está emprestado.")
        }

        const atraso = emprestimoAtivo.diasAtraso(data)
        if (atraso > 0) {
            console.log(`Devolução realizada com ${atraso} dia(s) de atraso.`)
        }

        exemplar.status = "Disponível"
        emprestimoAtivo.status = "Concluído"

        const usuario = emprestimoAtivo.usuario
        usuario.emprestimosAtivos = usuario.emprestimosAtivos.filter(
            e => e.emprestimoID !== emprestimoAtivo.emprestimoID
        )
    }

    public verEstado() {
        console.log('\n--- ESTADO ATUAL DA BIBLIOTECA ---')
        console.log('Usuários:', this.usuarios)
        console.log('Exemplares:', this.exemplares)
        console.log('Empréstimos:', this.emprestimos)
        console.log('-------------------------------------\n')
    }
}

// --- TESTES DE USO ---
// Cria a biblioteca
const biblioteca = new Biblioteca()

// Adiciona um livro
const primeiroLivro = biblioteca.adicionaLivro("Livro A", "Autor A", "Editora A", "Gênero A", 2025)
console.log('Livro adicionado:', primeiroLivro)

// Adiciona 5 exemplares do livro
const novosExemplares = biblioteca.adicionaExemplar(primeiroLivro, 5)
console.log('5 Exemplares individuais adicionados:', novosExemplares)

// Adiciona um usuário
const usuario = biblioteca.adicionaUsuario("Usuário A")
console.log('Usuário adicionado:', usuario)


// --- TESTE DE USO 1: Emprestar 1 exemplar e devolver dentro do prazo ---
console.log('\n--- TESTE DE USO 1: Emprestar 1 exemplar e devolver dentro do prazo ---')
// Realiza um empréstimo do primeiro exemplar disponível
const exemplar1 = novosExemplares[0]
if (!exemplar1) {
    throw new Error("Exemplar já emprestado.")
}
const dataEmprestimo1 = new Date()
const emprestimo1 = biblioteca.emprestar(usuario, exemplar1, dataEmprestimo1)
console.log('Empréstimo realizado:', emprestimo1)

// Ver estado atual da biblioteca
biblioteca.verEstado()

// Devolve o exemplar
const Devolucao1 = new Date(dataEmprestimo1)
Devolucao1.setDate(Devolucao1.getDate() + 10) 
biblioteca.devolver(exemplar1, Devolucao1)
console.log('Devolução concluída.')

// Ver estado final da biblioteca
biblioteca.verEstado()


// --- TESTE DE USO 2: Tentar emprestar exemplar já emprestado → lançar erro. ---
console.log('\n--- TESTE DE USO 2: Tentar emprestar exemplar já emprestado → lançar erro. ---')
// Realiza um empréstimo do primeiro exemplar disponível
const exemplar2 = novosExemplares[0]
if (!exemplar2) {
    throw new Error("Exemplar já emprestado.")
}
const dataEmprestimo2 = new Date()
const emprestimo2 = biblioteca.emprestar(usuario, exemplar2, dataEmprestimo2)
console.log('Empréstimo realizado:', emprestimo2)

// Ver estado atual da biblioteca
biblioteca.verEstado()

// Tenta emprestar o primeiro exemplar novamente
try {
    const exemplar3 = novosExemplares[0]
    if (!exemplar3) {
        throw new Error("Exemplar já emprestado.")
    }
    const dataEmprestimo3 = new Date()
    const emprestimo3 = biblioteca.emprestar(usuario, exemplar3, dataEmprestimo3)
    console.log('Empréstimo realizado:', emprestimo3)
} catch (error) {
    console.error('Erro esperado capturado:', (error as Error).message)
}

// Ver estado atual da biblioteca (não deve ter mudado)
biblioteca.verEstado()

// Devolve o exemplar
const Devolucao2 = new Date(dataEmprestimo2)
biblioteca.devolver(exemplar2, Devolucao2)
console.log('Devolução concluída.')

// Ver estado final da biblioteca
biblioteca.verEstado()


// --- TESTE DE USO 3: Tentar emprestar 4º livro para o mesmo usuário → lançar erro. ---
console.log('\n--- TESTE DE USO 3: Tentar emprestar 4º livro para o mesmo usuário → lançar erro. ---')
// Empresta 3 exemplares diferentes
// Exemplar 1 
const exemplar4 = novosExemplares[0]
if (!exemplar4) {
    throw new Error("Exemplar já emprestado.")
}
const dataEmprestimo4 = new Date()
const emprestimo4 = biblioteca.emprestar(usuario, exemplar4, dataEmprestimo4)
console.log('Empréstimo realizado:', emprestimo4)

// Exemplar 2
const exemplar5 = novosExemplares[1]
if (!exemplar5) {
    throw new Error("Exemplar já emprestado.")
}
const dataEmprestimo5 = new Date()
const emprestimo5 = biblioteca.emprestar(usuario, exemplar5, dataEmprestimo5)
console.log('Empréstimo realizado:', emprestimo4)

// Exemplar 3
const exemplar6 = novosExemplares[2]
if (!exemplar6) {
    throw new Error("Exemplar já emprestado.")
}
const dataEmprestimo6 = new Date()
const emprestimo6 = biblioteca.emprestar(usuario, exemplar6, dataEmprestimo6)
console.log('Empréstimo realizado:', emprestimo6)


// Tenta emprestar o 4º exemplar - deve lançar erro
try {
    const exemplar7 = novosExemplares[3]
    if (!exemplar7) {
        throw new Error("Exemplar já emprestado.")
    }
    const dataEmprestimo7 = new Date()
    const emprestimo7 = biblioteca.emprestar(usuario, exemplar7, dataEmprestimo7)
    console.log('Empréstimo 4 realizado:', emprestimo7)
} catch (error) {
    console.error('Erro esperado capturado:', (error as Error).message)
}


// Ver estado atual da biblioteca
biblioteca.verEstado()

// Devolve os exemplares
biblioteca.devolver(exemplar4, new Date())
biblioteca.devolver(exemplar5, new Date())
biblioteca.devolver(exemplar6, new Date())
console.log('Devoluções concluídas.')

// Ver estado final da biblioteca
biblioteca.verEstado()

// --- TESTE DE USO 4: Devolver após 20 dias → diasAtraso deve ser 6. ---
console.log('\n--- TESTE DE USO 4: Devolver após 20 dias → diasAtraso deve ser 6. ---')
// Realiza um empréstimo do primeiro exemplar disponível
const exemplar8 = novosExemplares[0]
if (!exemplar8) {
    throw new Error("Exemplar já emprestado.")
}
const dataEmprestimo8 = new Date()
const emprestimo8 = biblioteca.emprestar(usuario, exemplar8, dataEmprestimo8)
console.log('Empréstimo realizado:', emprestimo8)

// Ver estado atual da biblioteca
biblioteca.verEstado()

// Devolve o exemplar após 20 dias
const Devolucao6 = new Date(dataEmprestimo8)
Devolucao6.setDate(Devolucao6.getDate() + 20) 
biblioteca.devolver(exemplar8, Devolucao6)
console.log('Devolução concluída.')

// Ver estado final da biblioteca
biblioteca.verEstado()