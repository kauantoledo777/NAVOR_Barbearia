const menu = document.querySelector(".menu");
const navegacao = document.querySelector(".navegacao");

function alternarMenu(aberto) {
    menu.setAttribute("aria-expanded", String(aberto));
    menu.textContent = aberto ? "Fechar ×" : "Menu ☰";
    navegacao.classList.toggle("aberta", aberto);
}

menu.hidden = false;
menu.addEventListener("click", () => alternarMenu(menu.getAttribute("aria-expanded") !== "true"));
navegacao.addEventListener("click", () => alternarMenu(false));
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navegacao.classList.contains("aberta")) {
        alternarMenu(false);
        menu.focus();
    }
});

const porId = id => document.getElementById(id);

document.querySelectorAll("[data-fechar]").forEach(botao => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
});

const filtros = document.querySelectorAll(".filtros button");
const grupos = document.querySelectorAll("[data-grupo]");
filtros.forEach((botao, indice) => {
    botao.addEventListener("click", () => {
        filtros.forEach(item => item.setAttribute("aria-pressed", String(item === botao)));
        grupos.forEach(item => {
            item.hidden = indice !== 0 && item.dataset.grupo !== botao.textContent;
        });
    });
});

const foto = porId("foto");
if (foto) {
    let atual;
    function exibirFoto(botao) {
        atual = botao;
        const visiveis = [...grupos].filter(item => !item.hidden);
        porId("ampliada").src = atual.querySelector("img").src;
        porId("titulo-foto").textContent = (visiveis.indexOf(atual) + 1) + " / " +
            visiveis.length + " · " + atual.querySelector("span").firstChild.textContent;
    }

    function avancar(passo) {
        const lista = [...grupos].filter(item => !item.hidden);
        exibirFoto(lista[(lista.indexOf(atual) + passo + lista.length) % lista.length]);
    }

    grupos.forEach(botao => botao.addEventListener("click", () => {
        exibirFoto(botao);
        foto.showModal();
    }));
    porId("anterior").onclick = () => avancar(-1);
    porId("proxima").onclick = () => avancar(1);
    foto.onkeydown = evento => {
        if (evento.key === "ArrowLeft") avancar(-1);
        if (evento.key === "ArrowRight") avancar(1);
    };
}

porId("copiar")?.addEventListener("click", async () => {
    const endereco = porId("endereco");
    try {
        await navigator.clipboard.writeText(endereco.innerText.replaceAll("\n", ", "));
        porId("aviso").textContent = "Endereço copiado.";
    } catch {
        window.getSelection().selectAllChildren(endereco);
        porId("aviso").textContent = "Endereço selecionado. Use a opção Copiar do seu dispositivo.";
    }
});

porId("abrir-mapa")?.addEventListener("click", evento => {
    const mapa = document.querySelector(".mapa iframe");
    mapa.src = mapa.dataset.src;
    mapa.hidden = false;
    evento.currentTarget.hidden = true;
    mapa.focus();
});
