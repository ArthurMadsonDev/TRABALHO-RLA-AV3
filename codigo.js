// Executar no terminal com node codigo.js
const fs = require("fs");

let usuCodigo = [], usuNome = [], usuTipo = [], usuMulta = [], usuAtrasos = [], usuBloqueado = [];
let livCodigo = [], livTitulo = [], livGenero = [], livDisponivel = [], livVezes = [];
let empUsuario = [], empLivro = [], empDias = [], empMulta = [], empDevolvido = [];
let proximoCodigo = 1;

function ler(mensagem) {
    console.log(mensagem);
    let buffer = Buffer.alloc(1024);
    let quantidade = fs.readSync(0, buffer, 0, 1024, null);
    if (quantidade == 0) process.exit(0);
    return buffer.toString("utf8", 0, quantidade).trim();
}

function texto(mensagem) {
    let valor;
    do {
        valor = ler(mensagem);
        if (valor == "") console.log("O campo nao pode ficar vazio.");
    } while (valor == "");
    return valor;
}

function numero(mensagem, minimo, maximo) {
    let entrada = ler(mensagem), valor = Number(entrada);
    while (entrada == "" || isNaN(valor) || valor % 1 != 0 || valor < minimo || valor > maximo) {
        console.log("Digite um numero entre " + minimo + " e " + maximo + ".");
        entrada = ler(mensagem);
        valor = Number(entrada);
    }
    return valor;
}

function buscar(vetor, codigo) {
    for (let i = 0; i < vetor.length; i++) if (vetor[i] == codigo) return i;
    return -1;
}

function remover(vetor, posicao) {
    for (let i = posicao; i < vetor.length - 1; i++) vetor[i] = vetor[i + 1];
    vetor.length--;
}

function contar(vetor, valor) {
    let total = 0;
    for (let i = 0; i < vetor.length; i++) if (vetor[i] == valor) total++;
    return total;
}

function somar(vetor) {
    let total = 0;
    for (let i = 0; i < vetor.length; i++) total += vetor[i];
    return total;
}

function maior(vetor) {
    let posicao = 0;
    for (let i = 1; i < vetor.length; i++) if (vetor[i] > vetor[posicao]) posicao = i;
    return posicao;
}

function menor(vetor) {
    let posicao = -1;
    for (let i = 0; i < vetor.length; i++) {
        if (vetor[i] > 0 && (posicao == -1 || vetor[i] < vetor[posicao])) posicao = i;
    }
    return posicao;
}

function ativos(codigo, usuariosEmprestimo, devolvidos) {
    let total = 0;
    for (let i = 0; i < usuariosEmprestimo.length; i++)
        if (usuariosEmprestimo[i] == codigo && devolvidos[i] == false) total++;
    return total;
}

function prazo(tipoUsuario) {
    if (tipoUsuario == "professor") return 15;
    else if (tipoUsuario == "visitante") return 3;
    else return 7;
}

function multa(dias, limite) {
    let atraso = dias - limite;
    if (atraso > 0) return atraso * 2;
    return 0;
}

function listarUsuarios() {
    if (usuCodigo.length == 0) return "Nenhum usuario cadastrado.";
    let s = "USUARIOS\n";
    for (let i = 0; i < usuCodigo.length; i++) {
        s += usuCodigo[i] + " - " + usuNome[i] + " (" + usuTipo[i] + ") - Multa: R$ " + usuMulta[i];
        if (usuBloqueado[i] == true) s += " - BLOQUEADO";
        s += "\n";
    }
    return s;
}

function listarLivros() {
    if (livCodigo.length == 0) return "Nenhum livro cadastrado.";
    let s = "LIVROS\n";
    for (let i = 0; i < livCodigo.length; i++) {
        s += livCodigo[i] + " - " + livTitulo[i] + " (" + livGenero[i] + ")";
        if (livDisponivel[i] == true) s += " - Disponivel\n";
        else s += " - Emprestado\n";
    }
    return s;
}

function cadastrarUsuario() {
    let nome = texto("Nome do usuario:");
    let opcao = numero("Tipo: 1 - Aluno | 2 - Professor | 3 - Visitante", 1, 3);
    let tipoUsuario;
    if (opcao == 1) tipoUsuario = "aluno";
    else if (opcao == 2) tipoUsuario = "professor";
    else tipoUsuario = "visitante";

    let p = usuCodigo.length;
    usuCodigo[p] = proximoCodigo;
    usuNome[p] = nome;
    usuTipo[p] = tipoUsuario;
    usuMulta[p] = 0;
    usuAtrasos[p] = 0;
    usuBloqueado[p] = false;
    proximoCodigo++;
    return "Usuario cadastrado. Codigo: " + usuCodigo[p];
}

function alterarUsuario() {
    if (usuCodigo.length == 0) return "Nenhum usuario cadastrado.";
    console.log(listarUsuarios());
    let codigo = numero("Codigo do usuario para alterar:", 1, 9999);
    let p = buscar(usuCodigo, codigo);
    if (p == -1) return "Usuario nao encontrado.";
    usuNome[p] = texto("Novo nome:");
    return "Usuario alterado.";
}

function removerUsuario() {
    if (usuCodigo.length == 0) return "Nenhum usuario cadastrado.";
    console.log(listarUsuarios());
    let codigo = numero("Codigo do usuario para remover:", 1, 9999);
    let p = buscar(usuCodigo, codigo);
    if (p == -1) return "Usuario nao encontrado.";
    if (ativos(codigo, empUsuario, empDevolvido) > 0 || usuMulta[p] > 0)
        return "Nao pode remover: usuario tem emprestimo pendente ou multa.";
    remover(usuCodigo, p); remover(usuNome, p); remover(usuTipo, p);
    remover(usuMulta, p); remover(usuAtrasos, p); remover(usuBloqueado, p);
    return "Usuario removido.";
}

function cadastrarLivro() {
    let codigo = numero("Codigo do livro:", 1, 9999);
    if (buscar(livCodigo, codigo) != -1) return "Codigo ja cadastrado.";
    let titulo = texto("Titulo do livro:");
    let opcao = numero("Genero: 1 - Romance | 2 - Tecnico | 3 - Infantil | 4 - Outros", 1, 4);
    let genero;
    if (opcao == 1) genero = "Romance";
    else if (opcao == 2) genero = "Tecnico";
    else if (opcao == 3) genero = "Infantil";
    else genero = "Outros";
    let p = livCodigo.length;
    livCodigo[p] = codigo; livTitulo[p] = titulo; livGenero[p] = genero;
    livDisponivel[p] = true; livVezes[p] = 0;
    return "Livro cadastrado.";
}

function removerLivro() {
    if (livCodigo.length == 0) return "Nenhum livro cadastrado.";
    console.log(listarLivros());
    let codigo = numero("Codigo do livro para remover:", 1, 9999);
    let p = buscar(livCodigo, codigo);
    if (p == -1) return "Livro nao encontrado.";
    if (livDisponivel[p] == false) return "Nao pode remover um livro emprestado.";
    remover(livCodigo, p); remover(livTitulo, p); remover(livGenero, p);
    remover(livDisponivel, p); remover(livVezes, p);
    return "Livro removido.";
}