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
