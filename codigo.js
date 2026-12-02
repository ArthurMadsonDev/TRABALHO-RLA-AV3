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

function emprestar() {
    if (usuCodigo.length == 0 || livCodigo.length == 0) return "Cadastre usuario e livro primeiro.";
    console.log(listarUsuarios());
    let codigoUsuario = numero("Codigo do usuario:", 1, 9999);
    let pu = buscar(usuCodigo, codigoUsuario);
    if (pu == -1) return "Usuario nao encontrado.";
    console.log(listarLivros());
    let codigoLivro = numero("Codigo do livro:", 1, 9999);
    let pl = buscar(livCodigo, codigoLivro);
    if (pl == -1) return "Livro nao encontrado.";

    let quantidade = ativos(codigoUsuario, empUsuario, empDevolvido);
    if (usuBloqueado[pu] == true) return "Usuario bloqueado.";
    if (livDisponivel[pl] == false) return "Livro ja esta emprestado.";
    if (usuTipo[pu] == "visitante" && livGenero[pl] == "Tecnico")
        return "Visitante nao pode pegar livro tecnico.";
    if ((usuTipo[pu] == "professor" && quantidade >= 5) ||
        (usuTipo[pu] != "professor" && quantidade >= 3)) return "Limite de emprestimos atingido.";

    let p = empUsuario.length;
    empUsuario[p] = codigoUsuario; empLivro[p] = codigoLivro;
    empDias[p] = 0; empMulta[p] = 0; empDevolvido[p] = false;
    livDisponivel[pl] = false; livVezes[pl]++;
    return "Emprestimo realizado. Prazo: " + prazo(usuTipo[pu]) + " dias.";
}

function devolver() {
    if (contar(empDevolvido, false) == 0) return "Nao ha emprestimos pendentes.";
    console.log("EMPRESTIMOS PENDENTES");
    for (let i = 0; i < empUsuario.length; i++)
        if (empDevolvido[i] == false) console.log((i + 1) + " - Usuario: " + empUsuario[i] + " | Livro: " + empLivro[i]);

    let numeroEmprestimo = numero("Numero do emprestimo:", 1, empUsuario.length);
    let p = numeroEmprestimo - 1;
    if (empDevolvido[p] == true) return "Esse emprestimo ja foi devolvido.";
    let dias = numero("Quantos dias ficou com o livro?", 1, 365);
    let pu = buscar(usuCodigo, empUsuario[p]);
    let pl = buscar(livCodigo, empLivro[p]);
    let valor = multa(dias, prazo(usuTipo[pu]));
    empDias[p] = dias; empMulta[p] = valor; empDevolvido[p] = true;
    livDisponivel[pl] = true; usuMulta[pu] += valor;
    if (dias > prazo(usuTipo[pu])) usuAtrasos[pu]++;

    let resposta = "Livro devolvido. Multa: R$ " + valor;
    if (usuMulta[pu] > 30 || usuAtrasos[pu] >= 3) {
        usuBloqueado[pu] = true;
        resposta += "\nUsuario bloqueado por multas ou atrasos.";
    }
    return resposta;
}

function relatorio() {
    let devolvidos = contar(empDevolvido, true);
    let totalMultas = somar(empMulta), totalDias = somar(empDias);
    let s = "RELATORIO\n\nLIVROS POR GENERO\n";
    s += "Romance: " + contar(livGenero, "Romance") + "\n";
    s += "Tecnico: " + contar(livGenero, "Tecnico") + "\n";
    s += "Infantil: " + contar(livGenero, "Infantil") + "\n";
    s += "Outros: " + contar(livGenero, "Outros") + "\n\nUSUARIOS POR TIPO\n";
    s += "Alunos: " + contar(usuTipo, "aluno") + "\n";
    s += "Professores: " + contar(usuTipo, "professor") + "\n";
    s += "Visitantes: " + contar(usuTipo, "visitante") + "\n";
    s += "Bloqueados: " + contar(usuBloqueado, true) + "\n\n";
    s += "Emprestimos: " + empUsuario.length + "\nDevolvidos: " + devolvidos + "\nTotal de multas: R$ " + totalMultas + "\n";
    if (devolvidos > 0) {
        s += "Media de multas: R$ " + (totalMultas / devolvidos) + "\n";
        s += "Media de dias com o livro: " + (totalDias / devolvidos) + "\n";
    }
    if (livCodigo.length > 0) {
        let p = maior(livVezes);
        if (livVezes[p] > 0)
            s += "Livro mais emprestado: " + livTitulo[p] + " (" + livVezes[p] + " vezes)\n";
        else s += "Nenhum livro foi emprestado ainda.\n";
    }
    if (usuCodigo.length > 0) {
        let pMaior = maior(usuMulta), pMenor = menor(usuMulta);
        if (usuMulta[pMaior] > 0) {
            s += "Maior multa: " + usuNome[pMaior] + " - R$ " + usuMulta[pMaior] + "\n";
            s += "Menor multa positiva: " + usuNome[pMenor] + " - R$ " + usuMulta[pMenor] + "\n";
        } else s += "Nenhum usuario possui multa.\n";
    }
    return s;
}

let opcao = -1;
while (opcao != 0) {
    opcao = numero("BIBLIOTECA\n1 - Cadastrar usuario\n2 - Listar usuarios\n3 - Alterar usuario\n" +
        "4 - Remover usuario\n5 - Cadastrar livro\n6 - Listar livros\n7 - Remover livro\n" +
        "8 - Emprestar livro\n9 - Devolver livro\n10 - Relatorio\n0 - Sair", 0, 10);
    let resposta = "";
    switch (opcao) {
        case 1: resposta = cadastrarUsuario(); break;
        case 2: resposta = listarUsuarios(); break;
        case 3: resposta = alterarUsuario(); break;
        case 4: resposta = removerUsuario(); break;
        case 5: resposta = cadastrarLivro(); break;
        case 6: resposta = listarLivros(); break;
        case 7: resposta = removerLivro(); break;
        case 8: resposta = emprestar(); break;
        case 9: resposta = devolver(); break;
        case 10: resposta = relatorio(); break;
        case 0: resposta = "Saindo do sistema..."; break;
    }
    console.log(resposta);
}
