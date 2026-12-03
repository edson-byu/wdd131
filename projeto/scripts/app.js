const CHAVE_CHECKLIST = "guia_licitacoes_checklist_v1";
const CHAVE_CONSULTAS = "guia_licitacoes_consultas_v1";

const MODALIDADES_LICITACAO = [
  {
    id: "pregao",
    nome: "Pregão Eletrônico",
    categoria: "comum",
    fundamento: "Art. 6º, XLI e Art. 29 da Lei nº 14.133/2021",
    indicacao: "Bens e serviços comuns, com disputa aberta de lances em plataforma eletrônica."
  },
  {
    id: "concorrencia",
    nome: "Concorrência",
    categoria: "especial",
    fundamento: "Art. 6º, XXXVIII e Art. 28, II da Lei nº 14.133/2021",
    indicacao: "Obras, serviços especiais de engenharia e bens ou serviços especiais."
  },
  {
    id: "concurso",
    nome: "Concurso",
    categoria: "selecao",
    fundamento: "Art. 6º, XXXIX e Art. 28, III da Lei nº 14.133/2021",
    indicacao: "Trabalhos técnicos, científicos ou artísticos, mediante critérios especializados."
  },
  {
    id: "leilao",
    nome: "Leilão",
    categoria: "selecao",
    fundamento: "Art. 6º, XL e Art. 31 da Lei nº 14.133/2021",
    indicacao: "Alienação de bens móveis inservíveis ou imóveis da Administração a quem oferecer maior lance."
  },
  {
    id: "dialogo-competitivo",
    nome: "Diálogo Competitivo",
    categoria: "especial",
    fundamento: "Art. 6º, XLII e Art. 32 da Lei nº 14.133/2021",
    indicacao: "Contratações complexas com inovação tecnológica ou solução indisponível no mercado."
  },
  {
    id: "dispensa-licitacao",
    nome: "Dispensa de Licitação",
    categoria: "direta",
    fundamento: "Art. 75 da Lei nº 14.133/2021",
    indicacao: "Contratação direta em hipóteses legais específicas, como valores dentro do limite legal."
  }
];

const ITENS_INICIAIS_CHECKLIST = [
  { id: 1, texto: "Conferir objeto, especificações técnicas e prazos do edital", concluido: false },
  { id: 2, texto: "Validar certidões fiscais, trabalhistas e FGTS", concluido: false },
  { id: 3, texto: "Revisar balanço patrimonial e índices econômico-financeiros", concluido: false },
  { id: 4, texto: "Separar atestados de capacidade técnica compatíveis", concluido: false }
];

function configurarMenuMobile() {
  const botaoMenu = document.querySelector("#btn-menu");
  const navPrincipal = document.querySelector("#menu-principal");

  if (!botaoMenu || !navPrincipal) {
    return;
  }

  botaoMenu.addEventListener("click", () => {
    const estaAberto = navPrincipal.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", `${estaAberto}`);
    botaoMenu.setAttribute(
      "aria-label",
      estaAberto ? "Fechar menu de navegação" : "Abrir menu de navegação"
    );
  });
}

function obterChecklistSalvo() {
  const dadosSalvos = localStorage.getItem(CHAVE_CHECKLIST);

  if (!dadosSalvos) {
    localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify(ITENS_INICIAIS_CHECKLIST));
    return [...ITENS_INICIAIS_CHECKLIST];
  }

  const itensParseados = JSON.parse(dadosSalvos);
  return Array.isArray(itensParseados) ? itensParseados : [...ITENS_INICIAIS_CHECKLIST];
}

function salvarChecklist(itens) {
  localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify(itens));
}

function renderizarChecklist(itens) {
  const listaEl = document.querySelector("#lista-checklist");
  const contadorEl = document.querySelector("#contador-checklist");

  if (!listaEl || !contadorEl) {
    return;
  }

  const concluidos = itens.filter((item) => item.concluido).length;
  contadorEl.textContent = `${concluidos} de ${itens.length} itens concluídos`;

  if (itens.length === 0) {
    listaEl.innerHTML = `<li class="item-checklist"><span>Nenhum item no checklist. Adicione uma verificação acima.</span></li>`;
    return;
  }

  listaEl.innerHTML = itens
    .map(
      (item) => `
      <li class="item-checklist ${item.concluido ? "concluido" : ""}">
        <label>
          <input type="checkbox" data-id="${item.id}" ${item.concluido ? "checked" : ""}>
          <span>${item.texto}</span>
        </label>
        <button type="button" class="btn-remover" data-remover="${item.id}" aria-label="Remover item ${item.texto}">Remover</button>
      </li>
    `
    )
    .join("");
}

function configurarChecklist() {
  const formChecklist = document.querySelector("#form-checklist");
  const inputItem = document.querySelector("#novo-item-checklist");
  const listaEl = document.querySelector("#lista-checklist");
  const btnLimparConcluidos = document.querySelector("#btn-limpar-concluidos");

  if (!formChecklist || !inputItem || !listaEl) {
    return;
  }

  let itens = obterChecklistSalvo();
  renderizarChecklist(itens);

  formChecklist.addEventListener("submit", (event) => {
    event.preventDefault();
    const textoLimpo = inputItem.value.trim();

    if (textoLimpo.length < 3) {
      inputItem.focus();
      return;
    }

    const novoItem = {
      id: Date.now(),
      texto: textoLimpo,
      concluido: false
    };

    itens = [...itens, novoItem];
    salvarChecklist(itens);
    renderizarChecklist(itens);
    inputItem.value = "";
    inputItem.focus();
  });

  listaEl.addEventListener("change", (event) => {
    const alvo = event.target;
    if (!(alvo instanceof HTMLInputElement) || alvo.type !== "checkbox") {
      return;
    }

    const idAlvo = Number(alvo.dataset.id);
    itens = itens.map((item) =>
      item.id === idAlvo ? { ...item, concluido: alvo.checked } : item
    );
    salvarChecklist(itens);
    renderizarChecklist(itens);
  });

  listaEl.addEventListener("click", (event) => {
    const alvo = event.target;
    if (!(alvo instanceof HTMLElement) || !alvo.dataset.remover) {
      return;
    }

    const idRemover = Number(alvo.dataset.remover);
    itens = itens.filter((item) => item.id !== idRemover);
    salvarChecklist(itens);
    renderizarChecklist(itens);
  });

  if (btnLimparConcluidos) {
    btnLimparConcluidos.addEventListener("click", () => {
      itens = itens.filter((item) => !item.concluido);
      salvarChecklist(itens);
      renderizarChecklist(itens);
    });
  }
}

function renderizarModalidades(categoriaSelecionada) {
  const containerCards = document.querySelector("#lista-modalidades");
  if (!containerCards) {
    return;
  }

  const filtradas =
    categoriaSelecionada === "todas"
      ? MODALIDADES_LICITACAO
      : MODALIDADES_LICITACAO.filter((item) => item.categoria === categoriaSelecionada);

  containerCards.innerHTML = filtradas
    .map(
      (modalidade) => `
      <article class="card">
        <p class="selo">${modalidade.categoria.toUpperCase()}</p>
        <h3>${modalidade.nome}</h3>
        <p>${modalidade.indicacao}</p>
        <p class="detalhe-item">Base legal: ${modalidade.fundamento}</p>
      </article>
    `
    )
    .join("");
}

function configurarFiltrosModalidades() {
  const barraFiltros = document.querySelector("#barra-filtros");
  if (!barraFiltros) {
    return;
  }

  renderizarModalidades("todas");

  barraFiltros.addEventListener("click", (event) => {
    const botao = event.target.closest(".filtro-btn");
    if (!botao) {
      return;
    }

    const categoria = botao.dataset.categoria || "todas";
    const botoes = barraFiltros.querySelectorAll(".filtro-btn");

    botoes.forEach((btn) => {
      btn.classList.toggle("ativo", btn === botao);
    });

    renderizarModalidades(categoria);
  });
}

function renderizarConsultasSalvas() {
  const listaConsultas = document.querySelector("#lista-consultas");
  if (!listaConsultas) {
    return;
  }

  const armazenadas = JSON.parse(localStorage.getItem(CHAVE_CONSULTAS) || "[]");

  if (!Array.isArray(armazenadas) || armazenadas.length === 0) {
    listaConsultas.innerHTML = `<li class="item-checklist"><span>Nenhuma consulta registrada ainda.</span></li>`;
    return;
  }

  listaConsultas.innerHTML = armazenadas
    .map(
      (consulta) => `
      <li class="item-checklist">
        <div>
          <strong>${consulta.nome}</strong> (${consulta.perfil}) — <span>${consulta.assunto}</span>
          <p class="detalhe-item">${consulta.mensagem}</p>
        </div>
      </li>
    `
    )
    .join("");
}

function configurarFormularioConsulta() {
  const formConsulta = document.querySelector("#form-consulta");
  const resultadoEl = document.querySelector("#resultado-consulta");

  if (!formConsulta || !resultadoEl) {
    return;
  }

  renderizarConsultasSalvas();

  formConsulta.addEventListener("submit", (event) => {
    event.preventDefault();

    const nomeInput = document.querySelector("#nome-contato");
    const emailInput = document.querySelector("#email-contato");
    const perfilSelect = document.querySelector("#perfil-contato");
    const assuntoInput = document.querySelector("#assunto-contato");
    const mensagemTextarea = document.querySelector("#mensagem-contato");

    if (!nomeInput || !emailInput || !perfilSelect || !assuntoInput || !mensagemTextarea) {
      return;
    }

    const nome = nomeInput.value.trim();
    const email = emailInput.value.trim();
    const perfil = perfilSelect.value;
    const assunto = assuntoInput.value.trim();
    const mensagem = mensagemTextarea.value.trim();

    if (nome.length < 2 || !email.includes("@") || assunto.length < 3 || mensagem.length < 10) {
      resultadoEl.innerHTML = `<p><strong>Atenção:</strong> Preencha todos os campos obrigatórios com informações válidas (mensagem com pelo menos 10 caracteres).</p>`;
      return;
    }

    const novaConsulta = {
      id: Date.now(),
      nome,
      email,
      perfil,
      assunto,
      mensagem
    };

    const consultasAtuais = JSON.parse(localStorage.getItem(CHAVE_CONSULTAS) || "[]");
    const listaAtualizada = Array.isArray(consultasAtuais)
      ? [novaConsulta, ...consultasAtuais]
      : [novaConsulta];

    localStorage.setItem(CHAVE_CONSULTAS, JSON.stringify(listaAtualizada));

    resultadoEl.innerHTML = `<p><strong>Consulta registrada:</strong> Obrigado, ${nome}. Sua dúvida sobre "${assunto}" foi salva localmente.</p>`;
    formConsulta.reset();
    renderizarConsultasSalvas();
  });
}

configurarMenuMobile();
configurarFiltrosModalidades();
configurarChecklist();
configurarFormularioConsulta();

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