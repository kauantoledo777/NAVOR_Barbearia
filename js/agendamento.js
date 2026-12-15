// =========================================================
// NAVØR · Agendamento em janela (modal) com 4 etapas
// Carregado em todas as páginas. Qualquer elemento com
// [data-agendar] abre a janela; o valor escolhe o serviço.
// =========================================================
const SERVICOS = [
    { id: "corte", nome: "Corte de cabelo", info: "Tesoura ou máquina, lavagem e finalização.", min: 45, preco: 50 },
    { id: "barba", nome: "Design de barba", info: "Contorno, volume e toalha quente.", min: 30, preco: 40 },
    { id: "corte-barba", nome: "Corte + barba", info: "O combo completo, com transição suave.", min: 75, preco: 80 },
    { id: "tratamento", nome: "Tratamento capilar", info: "Avaliação dos fios, lavagem e hidratação.", min: 40, preco: 60 },
    { id: "estetica", nome: "Estética facial", info: "Limpeza e hidratação da pele do rosto.", min: 30, preco: 70 }
];
const PREFERENCIAS = ["Sem preferência", "Quero orientação de estilo", "Já tenho uma referência", "Prefiro um atendimento silencioso"];
const ENDERECO = "Rua Caquito, 347 · Vila São Geraldo · São Paulo";
const real = valor => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// ---------- Monta a janela ----------
const agenda = document.createElement("dialog");
agenda.id = "agenda";
agenda.setAttribute("aria-labelledby", "agenda-titulo");
agenda.innerHTML = `
    <button class="fechar" type="button" aria-label="Fechar" data-fechar>×</button>
    <div class="agenda-conteudo">
        <header class="agenda-topo">
            <p class="legenda">Agendamento online</p>
            <h2 id="agenda-titulo">Reserve seu horário</h2>
            <ol class="etapas" aria-label="Etapas do agendamento">
                <li><span>Serviço</span></li><li><span>Data e hora</span></li>
                <li><span>Seus dados</span></li><li><span>Confirmar</span></li>
            </ol>
        </header>
        <form id="form-agendamento" novalidate>
            <fieldset class="etapa" data-etapa="0">
                <legend>Qual serviço você quer?</legend>
                <div class="opcoes-servico">
                    ${SERVICOS.map((s, i) => `
                    <label class="opcao">
                        <input type="radio" name="servico" value="${s.id}" required ${i === 0 ? "checked" : ""}>
                        <span><b>${s.nome}</b><small>${s.info}</small><i>${real(s.preco)}<small>${s.min} min</small></i></span>
                    </label>`).join("")}
                </div>
            </fieldset>
            <fieldset class="etapa" data-etapa="1" hidden>
                <legend>Quando fica melhor para você?</legend>
                <label class="campo">Data
                    <input type="date" name="data" required>
                    <span class="ajuda">Seg. a sex. das 9h às 19h · Sáb. das 9h às 17h · Domingo fechado</span>
                </label>
                <span class="campo-titulo" id="rotulo-horarios">Horários disponíveis</span>
                <div class="horarios" role="radiogroup" aria-labelledby="rotulo-horarios">
                    <p class="horarios-vazio">Escolha uma data para ver os horários.</p>
                </div>
            </fieldset>
            <fieldset class="etapa" data-etapa="2" hidden>
                <legend>Como podemos te chamar?</legend>
                <label class="campo">Nome completo
                    <input name="nome" autocomplete="name" placeholder="Ex.: João da Silva" required maxlength="80" minlength="3">
                </label>
                <label class="campo">WhatsApp com DDD
                    <input type="tel" name="telefone" autocomplete="tel" inputmode="numeric" placeholder="(11) 90000-0000" maxlength="15" required>
                </label>
                <label class="campo">Preferência de atendimento
                    <select name="preferencia">${PREFERENCIAS.map(p => `<option>${p}</option>`).join("")}</select>
                </label>
            </fieldset>
            <fieldset class="etapa" data-etapa="3" hidden>
                <legend>Confira os detalhes</legend>
                <dl></dl>
                <p class="nota">Este agendamento é uma <strong>simulação</strong> do projeto. Nenhum dado é enviado.</p>
            </fieldset>
            <p class="erro" aria-live="assertive"></p>
            <div class="modal-acoes">
                <button type="button" class="secundario" data-voltar>← Voltar</button>
                <button type="submit" class="botao" data-avancar>Continuar <span class="seta" aria-hidden="true">→</span></button>
            </div>
        </form>
    </div>
    <div class="sucesso" hidden>
        <svg class="check" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><path d="M30 52 L45 66 L72 36"/></svg>
        <h2>Horário reservado!</h2>
        <p></p>
        <div class="botoes" style="justify-content:center">
            <button type="button" class="secundario" data-novo>Novo agendamento</button>
            <button type="button" class="botao" data-fechar>Fechar</button>
        </div>
    </div>`;
document.body.append(agenda);
ativarFechamentoExterno(agenda);

const form = porId("form-agendamento");
const etapas = [...form.querySelectorAll(".etapa")];
const marcadores = [...agenda.querySelectorAll(".etapas li")];
const erro = form.querySelector(".erro");
const botaoVoltar = form.querySelector("[data-voltar]");
const botaoAvancar = form.querySelector("[data-avancar]");
const caixaHorarios = form.querySelector(".horarios");
const sucesso = agenda.querySelector(".sucesso");
const conteudo = agenda.querySelector(".agenda-conteudo");
const { data, telefone, nome, preferencia } = form.elements;
let etapaAtual = 0;

const servicoEscolhido = () => SERVICOS.find(s => s.id === form.elements.servico.value);
// (com um único horário, form.elements.horario não é uma lista; por isso o seletor)
const horarioEscolhido = () => form.querySelector('input[name="horario"]:checked')?.value || "";

// ---------- Datas e horários (fuso de São Paulo) ----------
function agoraSP() {
    const [dia, hora] = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short"
    }).format(new Date()).split(" ");
    return { dia, hora };
}
function somarDias(isoData, dias) {
    const d = new Date(isoData + "T12:00:00");
    d.setDate(d.getDate() + dias);
    return d.toISOString().slice(0, 10);
}
const formatarData = iso => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", {
    weekday: "long", day: "2-digit", month: "long"
});

function atualizarHorarios() {
    const { dia: hoje, hora } = agoraSP();
    data.min = hoje;
    data.max = somarDias(hoje, 60);
    const anterior = horarioEscolhido();
    caixaHorarios.replaceChildren();
    data.setCustomValidity("");

    if (!data.value) {
        caixaHorarios.innerHTML = '<p class="horarios-vazio">Escolha uma data para ver os horários.</p>';
        return;
    }
    const semana = new Date(data.value + "T12:00:00").getDay();
    if (semana === 0) {
        data.setCustomValidity("Aos domingos a barbearia está fechada.");
        caixaHorarios.innerHTML = '<p class="horarios-vazio">Domingo estamos fechados. Escolha outro dia. 💈</p>';
        return;
    }
    const fim = semana === 6 ? 17 * 60 : 19 * 60;
    const duracao = servicoEscolhido().min;
    let quantos = 0;
    for (let minuto = 9 * 60; minuto + duracao <= fim; minuto += 30) {
        const valor = String(Math.floor(minuto / 60)).padStart(2, "0") + ":" + String(minuto % 60).padStart(2, "0");
        if (data.value === hoje && valor <= hora) continue;
        const opcao = document.createElement("label");
        opcao.className = "opcao";
        opcao.innerHTML = `<input type="radio" name="horario" value="${valor}" required><span>${valor}</span>`;
        if (valor === anterior) opcao.querySelector("input").checked = true;
        caixaHorarios.append(opcao);
        quantos++;
    }
    if (!quantos) {
        data.setCustomValidity("Os horários deste dia já terminaram.");
        caixaHorarios.innerHTML = '<p class="horarios-vazio">Os horários de hoje já terminaram. Que tal amanhã?</p>';
    }
}

// ---------- Máscara do telefone ----------
telefone.addEventListener("input", () => {
    const n = telefone.value.replace(/\D/g, "").slice(0, 11);
    let texto = n;
    if (n.length > 2) texto = `(${n.slice(0, 2)}) ${n.slice(2)}`;
    if (n.length > 6) texto = `(${n.slice(0, 2)}) ${n.slice(2, n.length - 4)}-${n.slice(-4)}`;
    telefone.value = texto;
});
function validarTelefone() {
    const n = telefone.value.replace(/\D/g, "");
    telefone.setCustomValidity(/^[1-9]{2}9?\d{8}$/.test(n) ? "" : "Informe um número com DDD, ex.: (11) 91234-5678.");
}

// ---------- Navegação entre etapas ----------
function mostrarEtapa(numero, direcao = 1) {
    etapaAtual = numero;
    etapas.forEach((etapa, i) => {
        etapa.hidden = i !== numero;
        etapa.classList.toggle("volta", direcao < 0);
    });
    marcadores.forEach((item, i) => {
        item.classList.toggle("feita", i < numero);
        item.classList.toggle("atual", i === numero);
        if (i === numero) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
    });
    botaoVoltar.style.visibility = numero === 0 ? "hidden" : "visible";
    botaoAvancar.innerHTML = numero === etapas.length - 1
        ? 'Confirmar agendamento <span class="seta" aria-hidden="true">✓</span>'
        : 'Continuar <span class="seta" aria-hidden="true">→</span>';
    erro.textContent = "";
    if (numero === 1) atualizarHorarios();
    if (numero === 3) montarResumo();
    agenda.scrollTop = 0;
}

function etapaValida() {
    if (etapaAtual === 1) atualizarHorarios();
    if (etapaAtual === 2) validarTelefone();
    const campos = [...etapas[etapaAtual].querySelectorAll("input, select")];
    if (etapaAtual === 1 && data.validity.valid && !horarioEscolhido()) {
        erro.textContent = "Escolha um dos horários disponíveis.";
        return false;
    }
    const invalido = campos.find(campo => !campo.checkValidity());
    if (!invalido) return true;
    erro.textContent = invalido.validationMessage;
    invalido.focus();
    form.classList.remove("tremer");
    void form.offsetWidth;
    form.classList.add("tremer");
    return false;
}

function montarResumo() {
    const s = servicoEscolhido();
    const lista = etapas[3].querySelector("dl");
    lista.replaceChildren();
    for (const [titulo, valor] of [
        ["Serviço", `${s.nome} · ${s.min} min`],
        ["Valor", real(s.preco) + " (pago no local)"],
        ["Quando", `${formatarData(data.value)} às ${horarioEscolhido()}`],
        ["Nome", nome.value.trim()],
        ["WhatsApp", telefone.value],
        ["Preferência", preferencia.value],
        ["Local", ENDERECO]
    ]) {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = titulo;
        dd.textContent = valor;
        lista.append(dt, dd);
    }
}

form.addEventListener("submit", evento => {
    evento.preventDefault();
    if (!etapaValida()) return;
    if (etapaAtual < etapas.length - 1) return mostrarEtapa(etapaAtual + 1);
    concluir();
});
botaoVoltar.addEventListener("click", () => etapaAtual > 0 && mostrarEtapa(etapaAtual - 1, -1));
form.addEventListener("input", () => { erro.textContent = ""; });
form.addEventListener("change", evento => {
    if (evento.target.name === "data" || evento.target.name === "servico") atualizarHorarios();
});

function concluir() {
    const s = servicoEscolhido();
    const primeiroNome = nome.value.trim().split(" ")[0];
    sucesso.querySelector("p").textContent =
        `Tudo certo, ${primeiroNome}! ${s.nome} em ${formatarData(data.value)} às ${horarioEscolhido()}. ` +
        "Em um site real, você receberia a confirmação no WhatsApp. (Simulação — nenhum dado foi enviado.)";
    conteudo.hidden = true;
    sucesso.hidden = false;
    // reinicia as animações do "check"
    sucesso.querySelectorAll("circle, path").forEach(el => { el.style.animation = "none"; void el.getBoundingClientRect(); el.style.animation = ""; });
}

function reiniciar(servico) {
    form.reset();
    telefone.setCustomValidity("");
    if (servico && SERVICOS.some(s => s.id === servico)) form.elements.servico.value = servico;
    conteudo.hidden = false;
    sucesso.hidden = true;
    mostrarEtapa(0);
}
agenda.querySelector("[data-novo]").addEventListener("click", () => reiniciar());

// ---------- Abrir a janela a partir de qualquer botão ----------
function abrirAgenda(servico) {
    reiniciar(servico);
    // Se veio com o serviço escolhido, já pula para a data
    if (servico && SERVICOS.some(s => s.id === servico)) mostrarEtapa(1);
    agenda.showModal();
}
document.addEventListener("click", evento => {
    const gatilho = evento.target.closest("[data-agendar]");
    if (!gatilho) return;
    evento.preventDefault();
    gatilho.closest("dialog:not(#agenda)")?.close();
    abrirAgenda(gatilho.dataset.agendar);
});

// Na página de agendamento, abre direto se a URL trouxer ?servico=
const parametro = new URLSearchParams(location.search).get("servico");
if (parametro && document.body.dataset.pagina === "agendamento") abrirAgenda(parametro);
