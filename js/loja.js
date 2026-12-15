const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const sacola = new Map();
const produto = porId("produto");
const pedido = porId("pedido");
const variante = porId("variante");
let selecionado;
let quantidade;

function ajustarQuantidade(valor) {
    quantidade = valor;
    porId("quantidade").value = valor;
    porId("menos").disabled = valor <= 1;
    porId("mais").disabled = valor >= 99;
    porId("subtotal").textContent = moeda.format(selecionado.preco * valor);
}

grupos.forEach(cartao => {
    cartao.querySelector("button").onclick = () => {
        selecionado = {
            nome: cartao.querySelector("h2").textContent,
            preco: Number(cartao.dataset.preco)
        };
        porId("titulo-produto").textContent = selecionado.nome;
        porId("descricao-produto").textContent = cartao.querySelector("p").textContent;
        porId("imagem-produto").replaceChildren(cartao.querySelector(".embalagem").cloneNode(true));
        variante.replaceChildren();
        variante.parentElement.hidden = !cartao.dataset.opcoes;
        if (cartao.dataset.opcoes) {
            for (const opcao of cartao.dataset.opcoes.split("|")) variante.add(new Option(opcao, opcao));
        }
        ajustarQuantidade(1);
        produto.showModal();
    };
});

porId("menos").onclick = () => ajustarQuantidade(quantidade - 1);
porId("mais").onclick = () => ajustarQuantidade(quantidade + 1);
porId("sacola").onclick = () => pedido.showModal();
porId("adicionar").onclick = () => {
    const nome = selecionado.nome + (variante.value ? " · " + variante.value : "");
    const anterior = sacola.get(nome)?.quantidade || 0;
    sacola.set(nome, { preco: selecionado.preco, quantidade: anterior + quantidade });
    atualizarSacola();
    produto.close();
    porId("sacola").classList.remove("pulou");
    void porId("sacola").offsetWidth;
    porId("sacola").classList.add("pulou");
    avisar(quantidade + " × " + nome + " adicionado à sacola.");
};

function atualizarSacola() {
    const itens = porId("itens");
    itens.replaceChildren();
    let total = 0;
    let unidades = 0;
    for (const [nome, item] of sacola) {
        const linha = document.createElement("div");
        linha.className = "linha";
        const texto = document.createElement("span");
        texto.textContent = item.quantidade + " × " + nome + " · " + moeda.format(item.preco * item.quantidade);
        const remover = document.createElement("button");
        remover.textContent = "Remover";
        remover.setAttribute("aria-label", "Remover " + nome);
        remover.onclick = () => {
            sacola.delete(nome);
            atualizarSacola();
            (itens.querySelector("button") || pedido.querySelector(".fechar")).focus();
        };
        linha.append(texto, remover);
        itens.append(linha);
        total += item.preco * item.quantidade;
        unidades += item.quantidade;
    }
    if (!unidades) itens.textContent = "Sua sacola está vazia.";
    const botaoSacola = porId("sacola");
    botaoSacola.innerHTML = 'Sacola <span class="contador"></span>';
    botaoSacola.querySelector(".contador").textContent = unidades;
    botaoSacola.setAttribute("aria-label", "Abrir sacola com " + unidades + (unidades === 1 ? " item" : " itens"));
    porId("total").textContent = moeda.format(total);
    porId("finalizar").disabled = !unidades;
}

porId("finalizar").onclick = () => {
    const conclusao = porId("conclusao");
    conclusao.querySelector("p:last-of-type").textContent =
        "Total de " + porId("total").textContent + ". Nenhum pedido foi enviado e nenhuma cobrança foi feita.";
    sacola.clear();
    atualizarSacola();
    pedido.close();
    conclusao.showModal();
};
atualizarSacola();
