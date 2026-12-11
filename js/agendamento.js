const form = porId("form-agendamento");
const { servico, data, horario, telefone, preferencia, nome } = form.elements;
const revisao = porId("revisao");
const statusReserva = form.querySelector('[role="status"]');

const parametro = new URLSearchParams(location.search).get("servico");
if ([...servico.options].some(item => item.value === parametro)) servico.value = parametro;

function atualizarServico() {
    const opcao = servico.selectedOptions[0];
    porId("escolha").textContent = opcao.text;
    porId("detalhe").textContent = opcao.dataset.info;
    porId("duracao").textContent = opcao.dataset.min + " minutos";
    atualizarHorarios();
}

// Grade ilustrativa em horário de São Paulo, com término até 19h.
function agora() {
    const partes = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short"
    }).format(new Date());
    return partes.split(" ");
}

function atualizarHorarios() {
    const [hoje, hora] = agora();
    data.min = hoje;
    const anterior = horario.value;
    const duracao = Number(servico.selectedOptions[0].dataset.min);
    horario.replaceChildren(new Option("Escolha", ""));
    for (let i = 540; i + duracao <= 1140; i += 30) {
        const valor = String(Math.floor(i / 60)).padStart(2, "0") + (i % 60 ? ":30" : ":00");
        if (data.value !== hoje || valor > hora) horario.add(new Option(valor, valor));
    }
    if ([...horario.options].some(item => item.value === anterior)) horario.value = anterior;
    data.setCustomValidity(horario.options.length === 1 ? "Escolha outra data. Os horários de hoje terminaram." : "");
    if (horario.options.length === 1) horario.options[0].text = "Sem horários";
}

atualizarServico();
servico.onchange = atualizarServico;
data.oninput = atualizarHorarios;
form.oninput = () => statusReserva.textContent = "";
telefone.oninput = () => {
    const numeros = telefone.value.replace(/\D/g, "");
    telefone.setCustomValidity(/^[1-9]\d{9,10}$/.test(numeros) && /^[\d() +.-]+$/.test(telefone.value)
        ? "" : "Informe 10 ou 11 dígitos com DDD.");
};

form.onsubmit = evento => {
    evento.preventDefault();
    atualizarHorarios();
    if (!form.reportValidity()) return;
    const lista = revisao.querySelector("dl");
    lista.replaceChildren();
    for (const [titulo, valor] of [
        ["Serviço", servico.selectedOptions[0].text + " · " + porId("duracao").textContent],
        ["Quando", data.value.split("-").reverse().join("/") + " às " + horario.value],
        ["Preferência", preferencia.value], ["Nome", nome.value.trim()], ["Telefone", telefone.value],
        ["Local", "Rua Caquito, 347 · São Paulo"]
    ]) {
        const termo = document.createElement("dt");
        const detalhe = document.createElement("dd");
        termo.textContent = titulo;
        detalhe.textContent = valor;
        lista.append(termo, detalhe);
    }
    revisao.showModal();
};

porId("confirmar").onclick = () => {
    revisao.close();
    atualizarHorarios();
    if (!form.reportValidity()) return;
    statusReserva.textContent = "Simulação concluída para " + data.value.split("-").reverse().join("/") +
        " às " + horario.value + ". Nenhuma reserva foi enviada.";
    form.reset();
    telefone.setCustomValidity("");
    atualizarServico();
    statusReserva.scrollIntoView({ block: "nearest" });
};
