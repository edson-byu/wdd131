const CHAVE_CHECKLIST = "guia_licitacoes_checklist_v1";
const CHAVE_CONSULTAS = "guia_licitacoes_consultas_v1";
const CHAVE_FILTRO = "guia_licitacoes_filtro_v1";

const MODALIDADES_LICITACAO = [
  {
    id: "pregao",
    nome: "Pregão Eletrônico",
    categoria: "comum",
    fundamento: "Art. 6º, XLI e Art. 29 da Lei nº 14.133/2021",
    indicacao: "Bens e serviços comuns, com disputa aberta de lances em plataforma eletrônica.",
    exemplo: "Aquisição de materiais de escritório, informática ou serviços padronizados."
  },
  {
    id: "concorrencia",
    nome: "Concorrência",
    categoria: "especial",
    fundamento: "Art. 6º, XXXVIII e Art. 28, II da Lei nº 14.133/2021",
    indicacao: "Obras, serviços especiais de engenharia e bens ou serviços especiais.",
    exemplo: "Construção de infraestrutura viária ou contratação de serviços técnicos especializados."
  },
  {
    id: "concurso",
    nome: "Concurso",
    categoria: "selecao",
    fundamento: "Art. 6º, XXXIX e Art. 28, III da Lei nº 14.133/2021",
    indicacao: "Trabalhos técnicos, científicos ou artísticos, mediante critérios especializados.",
    exemplo: "Seleção de projeto arquitetônico ou estudo técnico premiado."
  },
  {
    id: "leilao",
    nome: "Leilão",
    categoria: "selecao",
    fundamento: "Art. 6º, XL e Art. 31 da Lei nº 14.133/2021",
    indicacao: "Alienação de bens móveis inservíveis ou imóveis da Administração a quem oferecer maior lance.",
    exemplo: "Venda de veículos oficiais inservíveis ou imóveis desafetados."
  },
  {
    id: "dialogo-competitivo",
    nome: "Diálogo Competitivo",
    categoria: "especial",
    fundamento: "Art. 6º, XLII e Art. 32 da Lei nº 14.133/2021",
    indicacao: "Contratações complexas com inovação tecnológica ou solução indisponível no mercado.",
    exemplo: "Desenvolvimento de solução digital integrada sob medida para gestão pública."
  },
  {
    id: "dispensa-licitacao",
    nome: "Dispensa de Licitação",
    categoria: "direta",
    fundamento: "Art. 75 da Lei nº 14.133/2021",
    indicacao: "Contratação direta em hipóteses legais específicas, como valores dentro do limite legal.",
    exemplo: "Aquisição de baixo valor dentro dos limites legais atualizados da Lei nº 14.133/2021."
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
  try {
    const dadosSalvos = localStorage.getItem(CHAVE_CHECKLIST);

    if (!dadosSalvos) {
      localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify(ITENS_INICIAIS_CHECKLIST));
      return ITENS_INICIAIS_CHECKLIST.map((item) => ({ ...item }));
    }

    const itensParseados = JSON.parse(dadosSalvos);
    return Array.isArray(itensParseados)
      ? itensParseados
      : ITENS_INICIAIS_CHECKLIST.map((item) => ({ ...item }));
  } catch {
    return ITENS_INICIAIS_CHECKLIST.map((item) => ({ ...item }));
  }
}

function salvarChecklist(itens) {
  try {
    localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify(itens));
  } catch {
    // Ignora falha de armazenamento se bloqueado pelo navegador
  }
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
      inputItem.setCustomValidity("Informe pelo menos 3 caracteres para o item.");
      inputItem.reportValidity();
      inputItem.focus();
      return;
    }

    inputItem.setCustomValidity("");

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
  const resumoEl = document.querySelector("#resumo-modalidades");

  if (!containerCards) {
    return;
  }

  const filtradas =
    categoriaSelecionada === "todas"
      ? MODALIDADES_LICITACAO
      : MODALIDADES_LICITACAO.filter((item) => item.categoria === categoriaSelecionada);

  if (resumoEl) {
    resumoEl.textContent = `Exibindo ${filtradas.length} de ${MODALIDADES_LICITACAO.length} modalidades (filtro: ${categoriaSelecionada})`;
  }

  containerCards.innerHTML = filtradas
    .map(
      (modalidade) => `
      <article class="card">
        <p class="selo">${modalidade.categoria.toUpperCase()}</p>
        <h3>${modalidade.nome}</h3>
        <p>${modalidade.indicacao}</p>
        <p>${modalidade.exemplo}</p>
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

  const categoriaSalva = localStorage.getItem(CHAVE_FILTRO) || "todas";
  const botoes = barraFiltros.querySelectorAll(".filtro-btn");

  botoes.forEach((btn) => {
    btn.classList.toggle("ativo", btn.dataset.categoria === categoriaSalva);
  });

  renderizarModalidades(categoriaSalva);

  barraFiltros.addEventListener("click", (event) => {
    const botao = event.target.closest(".filtro-btn");
    if (!botao) {
      return;
    }

    const categoria = botao.dataset.categoria || "todas";
    localStorage.setItem(CHAVE_FILTRO, categoria);

    botoes.forEach((btn) => {
      btn.classList.toggle("ativo", btn === botao);
    });

    renderizarModalidades(categoria);
  });
}

function obterConsultasSalvas() {
  try {
    const dados = localStorage.getItem(CHAVE_CONSULTAS);
    if (!dados) {
      return [];
    }
    const parseadas = JSON.parse(dados);
    return Array.isArray(parseadas) ? parseadas : [];
  } catch {
    return [];
  }
}

function salvarConsultas(consultas) {
  try {
    localStorage.setItem(CHAVE_CONSULTAS, JSON.stringify(consultas));
  } catch {
    // Ignora falha de armazenamento se bloqueado pelo navegador
  }
}

function renderizarConsultasSalvas() {
  const listaConsultas = document.querySelector("#lista-consultas");
  if (!listaConsultas) {
    return;
  }

  const armazenadas = obterConsultasSalvas();

  if (armazenadas.length === 0) {
    listaConsultas.innerHTML = `<li class="item-checklist"><span>Nenhuma consulta registrada neste navegador ainda.</span></li>`;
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

function validarCamposConsulta(dados) {
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email);

  if (dados.nome.length < 2) {
    return "Informe seu nome completo (mínimo de 2 caracteres).";
  }
  if (!emailValido) {
    return "Informe um endereço de e-mail válido.";
  }
  if (dados.assunto.length < 3) {
    return "Informe o assunto do edital ou dúvida (mínimo de 3 caracteres).";
  }
  if (dados.mensagem.length < 10) {
    return "Descreva a dúvida com pelo menos 10 caracteres.";
  }
  return "";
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

    const dadosFormulario = {
      nome: nomeInput.value.trim(),
      email: emailInput.value.trim(),
      perfil: perfilSelect.value.trim(),
      assunto: assuntoInput.value.trim(),
      mensagem: mensagemTextarea.value.trim()
    };

    const erroValidacao = validarCamposConsulta(dadosFormulario);

    if (erroValidacao) {
      resultadoEl.innerHTML = `<p><strong>Atenção:</strong> ${erroValidacao}</p>`;
      return;
    }

    const novaConsulta = {
      id: Date.now(),
      ...dadosFormulario
    };

    const consultasAtuais = obterConsultasSalvas();
    const listaAtualizada = [novaConsulta, ...consultasAtuais];

    salvarConsultas(listaAtualizada);
    renderizarConsultasSalvas();

    resultadoEl.innerHTML = `<p><strong>Consulta registrada:</strong> Obrigado, ${novaConsulta.nome}. Sua dúvida sobre "${novaConsulta.assunto}" foi salva no localStorage.</p>`;
    formConsulta.reset();
  });
}

function inicializarProjeto() {
  configurarMenuMobile();
  configurarFiltrosModalidades();
  configurarChecklist();
  configurarFormularioConsulta();
}

document.addEventListener("DOMContentLoaded", inicializarProjeto);
