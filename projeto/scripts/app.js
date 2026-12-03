const CHAVE_CHECKLIST = "guia_licitacoes_checklist_v1";

const ITENS_PADRAO = [
  { id: "edital", texto: "Ler edital completo, anexos e termo de referência", concluido: false },
  { id: "certidoes", texto: "Conferir certidões fiscais, trabalhistas e FGTS dentro da validade", concluido: false },
  { id: "proposta", texto: "Validar planilha de custos, tributos, frete e margem", concluido: false },
  { id: "prazos", texto: "Registrar datas de impugnação, envio de proposta e lances", concluido: false }
];

function configurarMenu() {
  const botaoMenu = document.getElementById("btn-menu");
  const menuPrincipal = document.getElementById("menu-principal");
  if (!botaoMenu || !menuPrincipal) return;

  botaoMenu.addEventListener("click", () => {
    const aberto = menuPrincipal.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
  });
}

function configurarFiltrosModalidades() {
  const botoes = document.querySelectorAll(".filtro-btn");
  const cards = document.querySelectorAll("#lista-modalidades .card");
  if (!botoes.length || !cards.length) return;

  botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
      const categoria = botao.dataset.filtro;
      botoes.forEach((b) => b.classList.toggle("ativo", b === botao));

      cards.forEach((card) => {
        const categoriasCard = (card.dataset.categoria || "").split(/\s+/);
        const mostrar = categoria === "todas" || categoriasCard.includes(categoria);
        card.hidden = !mostrar;
      });
    });
  });
}

function carregarItensChecklist() {
  try {
    const salvo = localStorage.getItem(CHAVE_CHECKLIST);
    if (!salvo) return ITENS_PADRAO.map((item) => ({ ...item }));
    const parsed = JSON.parse(salvo);
    return Array.isArray(parsed) ? parsed : ITENS_PADRAO.map((item) => ({ ...item }));
  } catch {
    return ITENS_PADRAO.map((item) => ({ ...item }));
  }
}

function salvarItensChecklist(itens) {
  try {
    localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify(itens));
  } catch {
    // Ignora falha de armazenamento se o navegador bloquear localStorage
  }
}

function renderizarChecklist(itens) {
  const lista = document.getElementById("lista-checklist");
  const contador = document.getElementById("contador-checklist");
  if (!lista) return;

  lista.textContent = "";

  itens.forEach((item, indice) => {
    const li = document.createElement("li");
    li.className = `item-checklist${item.concluido ? " concluido" : ""}`;

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(item.concluido);

    const span = document.createElement("span");
    span.textContent = item.texto;

    checkbox.addEventListener("change", () => {
      itens[indice].concluido = checkbox.checked;
      salvarItensChecklist(itens);
      renderizarChecklist(itens);
    });

    label.append(checkbox, span);

    const btnRemover = document.createElement("button");
    btnRemover.type = "button";
    btnRemover.className = "btn-remover";
    btnRemover.textContent = "Excluir";
    btnRemover.setAttribute("aria-label", `Excluir item ${item.texto}`);
    btnRemover.addEventListener("click", () => {
      itens.splice(indice, 1);
      salvarItensChecklist(itens);
      renderizarChecklist(itens);
    });

    li.append(label, btnRemover);
    lista.appendChild(li);
  });

  if (contador) {
    const concluidos = itens.filter((i) => i.concluido).length;
    contador.textContent = `${concluidos} de ${itens.length} concluídos`;
  }
}

function configurarChecklist() {
  const lista = document.getElementById("lista-checklist");
  if (!lista) return;

  let itens = carregarItensChecklist();
  renderizarChecklist(itens);

  const formNovo = document.getElementById("form-novo-item");
  const inputTexto = document.getElementById("novo-item-texto");
  if (formNovo && inputTexto) {
    formNovo.addEventListener("submit", (event) => {
      event.preventDefault();
      const texto = inputTexto.value.trim();
      if (!texto) return;
      itens.push({ id: `${Date.now()}`, texto, concluido: false });
      salvarItensChecklist(itens);
      renderizarChecklist(itens);
      inputTexto.value = "";
      inputTexto.focus();
    });
  }

  const btnResetar = document.getElementById("btn-resetar-checklist");
  if (btnResetar) {
    btnResetar.addEventListener("click", () => {
      itens = ITENS_PADRAO.map((item) => ({ ...item }));
      salvarItensChecklist(itens);
      renderizarChecklist(itens);
    });
  }
}

function configurarSimulador() {
  const form = document.getElementById("form-simulador");
  const caixaResultado = document.getElementById("resultado-simulador");
  if (!form || !caixaResultado) return;

  const calcular = () => {
    const custoBase = Number.parseFloat(document.getElementById("custo-base").value) || 0;
    const encargosPct = Number.parseFloat(document.getElementById("encargos-pct").value) || 0;
    const margemPct = Number.parseFloat(document.getElementById("margem-pct").value) || 0;

    const totalPercentual = encargosPct + margemPct;
    if (totalPercentual >= 95) {
      caixaResultado.innerHTML = "<p><strong>Atenção:</strong> a soma de encargos e margem deve ser menor que 95% para cálculo por markup divisor.</p>";
      return;
    }

    const precoSugerido = custoBase / (1 - totalPercentual / 100);
    const valorEncargos = precoSugerido * (encargosPct / 100);
    const lucroEstimado = precoSugerido * (margemPct / 100);

    const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
    caixaResultado.innerHTML = `
      <p><strong>Preço sugerido:</strong> ${moeda.format(precoSugerido)}</p>
      <p><strong>Encargos/tributos estimados:</strong> ${moeda.format(valorEncargos)}</p>
      <p><strong>Margem líquida estimada:</strong> ${moeda.format(lucroEstimado)}</p>
    `;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    calcular();
  });

  calcular();
}

document.addEventListener("DOMContentLoaded", () => {
  configurarMenu();
  configurarFiltrosModalidades();
  configurarChecklist();
  configurarSimulador();
});