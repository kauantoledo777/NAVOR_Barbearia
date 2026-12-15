// =========================================================
// NAVØR · Script compartilhado por todas as páginas
// =========================================================
const porId = id => document.getElementById(id);
const desktop = window.matchMedia("(min-width: 1101px)");

// ---------- Cabeçalho: muda ao rolar ----------
const cabecalho = document.querySelector(".cabecalho");
const subir = document.querySelector(".subir");
function aoRolar() {
    cabecalho?.classList.toggle("rolado", window.scrollY > 30);
    subir?.classList.toggle("visivel", window.scrollY > 600);
}
window.addEventListener("scroll", aoRolar, { passive: true });
aoRolar();
subir?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ---------- Menu dropdown ----------
const suspensos = document.querySelectorAll(".suspenso");

function fecharSuspensos(exceto) {
    suspensos.forEach(item => {
        if (item === exceto) return;
        item.classList.remove("aberto");
        item.querySelector("button").setAttribute("aria-expanded", "false");
    });
}

suspensos.forEach(item => {
    const botao = item.querySelector("button");
    const alternar = abrir => {
        fecharSuspensos(item);
        item.classList.toggle("aberto", abrir);
        botao.setAttribute("aria-expanded", String(abrir));
    };
    botao.addEventListener("click", () => alternar(!item.classList.contains("aberto")));
    // No computador, o dropdown também abre ao passar o mouse
    item.addEventListener("mouseenter", () => desktop.matches && alternar(true));
    item.addEventListener("mouseleave", () => desktop.matches && alternar(false));
    item.addEventListener("focusout", evento => {
        if (desktop.matches && !item.contains(evento.relatedTarget)) alternar(false);
    });
});

document.addEventListener("click", evento => {
    if (!evento.target.closest(".suspenso")) fecharSuspensos();
});

// ---------- Menu do celular (gaveta lateral) ----------
const hamburguer = document.querySelector(".hamburguer");
const navegacao = porId("principal");
const veu = document.createElement("div");
veu.className = "veu";
document.body.append(veu);

document.querySelectorAll(".menu-lista > li").forEach((item, i) => item.style.setProperty("--i", i));

function alternarMenu(aberto) {
    if (!hamburguer) return;
    hamburguer.setAttribute("aria-expanded", String(aberto));
    hamburguer.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    navegacao.classList.toggle("aberta", aberto);
    veu.classList.toggle("ativo", aberto);
    document.body.style.overflow = aberto ? "hidden" : "";
    if (!aberto) fecharSuspensos();
}

hamburguer?.addEventListener("click", () => alternarMenu(hamburguer.getAttribute("aria-expanded") !== "true"));
veu.addEventListener("click", () => alternarMenu(false));
navegacao?.addEventListener("click", evento => {
    if (evento.target.closest("a")) alternarMenu(false);
});
desktop.addEventListener("change", () => alternarMenu(false));

document.addEventListener("keydown", evento => {
    if (evento.key !== "Escape") return;
    if (navegacao?.classList.contains("aberta")) {
        alternarMenu(false);
        hamburguer.focus();
    } else {
        const aberto = document.querySelector(".suspenso.aberto");
        fecharSuspensos();
        aberto?.querySelector("button").focus();
    }
});

// ---------- Animações ao rolar a página ----------
document.querySelectorAll("[data-grupo-anima]").forEach(grupo => {
    [...grupo.children].forEach((filho, i) => {
        filho.classList.add("revela");
        filho.style.setProperty("--i", i % 4);
    });
});

const revelar = "IntersectionObserver" in window
    ? new IntersectionObserver(entradas => {
        entradas.forEach(entrada => {
            if (!entrada.isIntersecting) return;
            entrada.target.classList.add("visto");
            revelar.unobserve(entrada.target);
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
    : null;

document.querySelectorAll(".revela").forEach(item => {
    if (revelar) revelar.observe(item);
    else item.classList.add("visto");
});

// ---------- Contadores animados ----------
const contadores = document.querySelectorAll("[data-contar]");
const contar = elemento => {
    const alvo = Number(elemento.dataset.contar);
    const casas = Number(elemento.dataset.casas || 0);
    const prefixo = elemento.dataset.prefixo || "";
    const sufixo = elemento.dataset.sufixo || "";
    const inicio = performance.now();
    const passo = agora => {
        const progresso = Math.min((agora - inicio) / 1600, 1);
        const suave = 1 - Math.pow(1 - progresso, 3);
        elemento.textContent = prefixo + (alvo * suave).toLocaleString("pt-BR", {
            minimumFractionDigits: casas, maximumFractionDigits: casas
        }) + sufixo;
        if (progresso < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
};
if (revelar && contadores.length) {
    const observador = new IntersectionObserver(entradas => entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
            contar(entrada.target);
            observador.unobserve(entrada.target);
        }
    }), { threshold: 0.6 });
    contadores.forEach(item => observador.observe(item));
}

// ---------- Aviso flutuante (toast) ----------
const aviso = document.createElement("div");
aviso.className = "aviso-flutuante";
aviso.setAttribute("role", "status");
document.body.append(aviso);
let tempoAviso;
function avisar(mensagem) {
    aviso.textContent = mensagem;
    aviso.classList.add("mostrar");
    clearTimeout(tempoAviso);
    tempoAviso = setTimeout(() => aviso.classList.remove("mostrar"), 3800);
}

// Contatos fictícios: avisam em vez de abrir um perfil que não existe
document.addEventListener("click", evento => {
    const link = evento.target.closest("[data-ficticio]");
    if (!link) return;
    evento.preventDefault();
    avisar(link.dataset.ficticio + " é um contato fictício, criado para este projeto.");
});

// ---------- Janelas (modais) ----------
document.addEventListener("click", evento => {
    const botao = evento.target.closest("[data-fechar]");
    if (botao) botao.closest("dialog").close();
});
// Fecha ao clicar fora da janela
document.querySelectorAll("dialog").forEach(ativarFechamentoExterno);
function ativarFechamentoExterno(janela) {
    janela.addEventListener("mousedown", evento => {
        if (evento.target !== janela) return;
        const area = janela.getBoundingClientRect();
        const fora = evento.clientX < area.left || evento.clientX > area.right ||
            evento.clientY < area.top || evento.clientY > area.bottom;
        if (fora) janela.close();
    });
}

// ---------- Horário de hoje em destaque ----------
const hoje = new Date().getDay();
document.querySelectorAll("[data-dias]").forEach(linha => {
    if (linha.dataset.dias.split(",").map(Number).includes(hoje)) linha.classList.add("hoje");
});

// ---------- Filtros (galeria e loja) ----------
const filtros = document.querySelectorAll(".filtros button");
const grupos = document.querySelectorAll("[data-grupo]");
filtros.forEach((botao, indice) => {
    botao.addEventListener("click", () => {
        filtros.forEach(item => item.setAttribute("aria-pressed", String(item === botao)));
        grupos.forEach(item => {
            item.hidden = indice !== 0 && item.dataset.grupo !== botao.textContent;
            // reinicia a animação de entrada
            item.style.animation = "none";
            void item.offsetWidth;
            item.style.animation = "";
        });
    });
});

// ---------- Galeria: foto ampliada ----------
const foto = porId("foto");
if (foto) {
    let atual;
    const visiveis = () => [...grupos].filter(item => !item.hidden);

    function exibirFoto(botao) {
        atual = botao;
        const lista = visiveis();
        const imagem = porId("ampliada");
        imagem.src = atual.querySelector("img").src;
        imagem.alt = atual.querySelector("img").alt;
        imagem.animate?.([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" });
        porId("titulo-foto").textContent = (lista.indexOf(atual) + 1) + " / " + lista.length + " · " +
            atual.querySelector("span").firstChild.textContent.trim();
    }

    function avancar(passo) {
        const lista = visiveis();
        exibirFoto(lista[(lista.indexOf(atual) + passo + lista.length) % lista.length]);
    }

    grupos.forEach(botao => botao.addEventListener("click", () => {
        exibirFoto(botao);
        foto.showModal();
    }));
    porId("anterior").onclick = () => avancar(-1);
    porId("proxima").onclick = () => avancar(1);
    foto.addEventListener("keydown", evento => {
        if (evento.key === "ArrowLeft") avancar(-1);
        if (evento.key === "ArrowRight") avancar(1);
    });
    // Deslizar o dedo no celular
    let toqueX = null;
    foto.addEventListener("touchstart", evento => { toqueX = evento.touches[0].clientX; }, { passive: true });
    foto.addEventListener("touchend", evento => {
        if (toqueX === null) return;
        const diferenca = evento.changedTouches[0].clientX - toqueX;
        if (Math.abs(diferenca) > 50) avancar(diferenca < 0 ? 1 : -1);
        toqueX = null;
    });
}

// ---------- Localização ----------
porId("copiar")?.addEventListener("click", async () => {
    const endereco = porId("endereco");
    try {
        await navigator.clipboard.writeText(endereco.innerText.replaceAll("\n", ", "));
        avisar("Endereço copiado!");
    } catch {
        window.getSelection().selectAllChildren(endereco);
        avisar("Endereço selecionado. Use a opção Copiar do seu dispositivo.");
    }
});

porId("abrir-mapa")?.addEventListener("click", evento => {
    const mapa = document.querySelector(".mapa iframe");
    mapa.src = mapa.dataset.src;
    mapa.hidden = false;
    evento.currentTarget.closest(".pino").hidden = true;
    mapa.focus();
});

// ---------- Ano atual no rodapé ----------
document.querySelectorAll("[data-ano]").forEach(item => { item.textContent = new Date().getFullYear(); });
