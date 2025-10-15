// --- Definição de Tipos ---
type StatusExemplar =
    | 'Disponível'
    | 'Emprestado'
    | 'Danificado'

type StatusEmprestimo =
    | 'Ativo'
    | 'Concluído'

type Penalidade = {
    usuario: Usuario
    dataInicio: Date
    dataFim: Date
}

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
    private historicoPenalidades: Penalidade[] = []
    private historicoDanificados: Exemplar[] = []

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
        if (this.estaBloqueado(usuario, data)) {
            throw new Error("Usuário está bloqueado e não pode realizar novos empréstimos.");
        }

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
            const dataFimPenalidade = new Date(data)
            dataFimPenalidade.setDate(dataFimPenalidade.getDate() + atraso);
            const novaPenalidade: Penalidade = {
                usuario: emprestimoAtivo.usuario,
                dataInicio: data,
                dataFim: dataFimPenalidade
            }
            this.historicoPenalidades.push(novaPenalidade)
        }

        exemplar.status = "Disponível"
        emprestimoAtivo.status = "Concluído"

        const usuario = emprestimoAtivo.usuario
        usuario.emprestimosAtivos = usuario.emprestimosAtivos.filter(
            e => e.emprestimoID !== emprestimoAtivo.emprestimoID
        )
    }

    public estaBloqueado(usuario: Usuario, hoje: Date): boolean {
        return this.historicoPenalidades.some(penalidade => {
            if (penalidade.usuario.usuarioID !== usuario.usuarioID) {
                return false
            }
            return hoje >= penalidade.dataInicio && hoje <= penalidade.dataFim
        })
    }

    public registrarDevolucaoDanificada(usuario: Usuario, exemplar: Exemplar, data: Date): void {
        const emprestimoAtivo = this.emprestimos.find(e =>
            e.exemplar.exemplarID === exemplar.exemplarID &&
            e.usuario.usuarioID === usuario.usuarioID &&
            e.status === 'Ativo'
        )

        if (!emprestimoAtivo) {
            throw new Error("Empréstimo ativo não encontrado para este exemplar e usuário.")
        }

        exemplar.status = 'Danificado'
        this.historicoDanificados.push(exemplar)

        const atraso = emprestimoAtivo.diasAtraso(data)
        if (atraso > 0) {
            const dataFimPenalidade = new Date(data)
            dataFimPenalidade.setDate(dataFimPenalidade.getDate() + atraso)
            const novaPenalidade: Penalidade = {
                usuario: usuario,
                dataInicio: data,
                dataFim: dataFimPenalidade
            }
            this.historicoPenalidades.push(novaPenalidade)
        }
        
        emprestimoAtivo.status = "Concluído"
        usuario.emprestimosAtivos = usuario.emprestimosAtivos.filter(
            e => e.emprestimoID !== emprestimoAtivo.emprestimoID
        )
    }

    public verEstado() {
        console.log('\n--- ESTADO ATUAL DA BIBLIOTECA ---')
        console.log('Usuários:', this.usuarios)
        console.log('Exemplares:', this.exemplares)
        console.log('Empréstimos:', this.emprestimos)
        console.log('Histórico de Penalidades:', this.historicoPenalidades)
        console.log('Histórico de Danificados:', this.historicoDanificados)
        console.log('-------------------------------------\n')
    }
}