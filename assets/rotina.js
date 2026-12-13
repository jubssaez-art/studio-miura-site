/* ==========================================================================
   Studio Miura objetivos - a tela da rotina
   Lê dados/rotina.js e monta o dia: os horários, as metas com contador, os
   checklists, a semana, o mês e as regras. O que é marcado fica guardado
   neste aparelho. À meia-noite o dia vira sozinho e começa em branco; os
   checklists semanais viram na segunda e as metas do mês no dia 1.

   O site.js chama este arquivo pela porta window.ROTINA_TELA.
   ========================================================================== */
(function () {
  "use strict";

  var CHAVE = "studio-miura-rotina-v1";
  var rotina = window.ROTINA;
  var aba = "hoje";
  var falhou = false;

  var DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  /* Quais checklists viram todo dia e quais viram uma vez por semana. */
  var LISTAS = [
    { chave: "abrir_estudio", nome: "Abrir o estúdio", ritmo: "dia" },
    { chave: "fechar_estudio", nome: "Fechar o estúdio", ritmo: "dia" },
    { chave: "casa", nome: "Casa", ritmo: "dia" },
    { chave: "mercado", nome: "Mercado", ritmo: "semana" },
    { chave: "limpeza_profunda_semanal", nome: "Limpeza profunda do estúdio", ritmo: "semana" }
  ];

  function dois(n) { return (n < 10 ? "0" : "") + n; }

  function chaveDia(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }

  /* A semana é contada pela segunda-feira em que ela começou. */
  function chaveSemana(d) {
    var s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
    return chaveDia(s);
  }

  function chaveMes(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1); }

  /* --- O que fica guardado ------------------------------------------------ */
  function vazio() {
    return { dia: "", feitos: {}, metas: {}, listasDia: {}, semana: "", listasSemana: {}, mes: "", mensais: {} };
  }

  var guardado = (function () {
    try {
      var cru = window.localStorage.getItem(CHAVE);
      var lido = cru ? JSON.parse(cru) : null;
      if (!lido || typeof lido !== "object") { return vazio(); }
      var base = vazio();
      Object.keys(base).forEach(function (k) {
        if (typeof lido[k] === typeof base[k] && lido[k] !== null) { base[k] = lido[k]; }
      });
      return base;
    } catch (erro) {
      falhou = true;
      return vazio();
    }
  }());

  function gravar() {
    try { window.localStorage.setItem(CHAVE, JSON.stringify(guardado)); }
    catch (erro) { falhou = true; }
  }

  /* Vira o dia, a semana e o mês quando a data muda. */
  function virar() {
    var hoje = new Date();
    var mudou = false;
    if (guardado.dia !== chaveDia(hoje)) {
      guardado.dia = chaveDia(hoje); guardado.feitos = {}; guardado.metas = {}; guardado.listasDia = {}; mudou = true;
    }
    if (guardado.semana !== chaveSemana(hoje)) {
      guardado.semana = chaveSemana(hoje); guardado.listasSemana = {}; mudou = true;
    }
    if (guardado.mes !== chaveMes(hoje)) {
      guardado.mes = chaveMes(hoje); guardado.mensais = {}; mudou = true;
    }
    if (mudou) { gravar(); }
    return mudou;
  }

  /* --- Leitura do conteúdo ------------------------------------------------ */
  function lista(nome) { return (rotina && Array.isArray(rotina[nome])) ? rotina[nome] : []; }

  function idHorario(item, indice) { return "h-" + String(item.hora || "").replace(/[^0-9]/g, "") + "-" + indice; }

  function minutos(hora) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hora || ""));
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }

  /* O horário que está valendo agora: o último que já começou. */
  function indiceAgora() {
    var agora = new Date();
    var m = agora.getHours() * 60 + agora.getMinutes();
    var achado = -1;
    lista("rotina_dia_util").forEach(function (item, i) {
      var h = minutos(item.hora);
      if (h !== null && h <= m) { achado = i; }
    });
    return achado;
  }

  function quanto(meta) {
    var n = Number(guardado.metas[meta.id]) || 0;
    return Math.max(0, Math.min(n, alvoDe(meta)));
  }

  function alvoDe(meta) { return Math.max(1, Number(meta.alvo) || 1); }

  /* A conta do dia: horários feitos mais metas batidas. */
  function contagem() {
    virar();
    var horarios = lista("rotina_dia_util");
    var metas = lista("metas_diarias");
    var feitos = 0;
    horarios.forEach(function (item, i) { if (guardado.feitos[idHorario(item, i)]) { feitos += 1; } });
    var batidas = 0;
    metas.forEach(function (meta) { if (quanto(meta) >= alvoDe(meta)) { batidas += 1; } });
    return { feito: feitos + batidas, total: horarios.length + metas.length, horarios: feitos, metas: batidas };
  }

  /* --- Pedaços de tela ---------------------------------------------------- */
  var ferramentas = null;
  var focoPendente = null;

  function el(tag, classe, texto) { return ferramentas.elemento(tag, classe, texto); }

  function redesenhar(foco) {
    focoPendente = foco || null;
    ferramentas.redesenhar();
  }

  function circulo(marcado, rotulo, foco, aoClicar) {
    var b = el("button", "circulo");
    b.type = "button";
    b.setAttribute("aria-pressed", marcado ? "true" : "false");
    b.setAttribute("aria-label", rotulo + (marcado ? ": feito. Toque para desmarcar." : ": a fazer. Toque para marcar."));
    b.setAttribute("data-foco-rotina", foco);
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    var risco = document.createElementNS("http://www.w3.org/2000/svg", "path");
    risco.setAttribute("d", "M5 13l4 4L19 7");
    svg.appendChild(risco);
    b.appendChild(svg);
    b.addEventListener("click", function () { aoClicar(); gravar(); redesenhar(foco); });
    return b;
  }

  function linha(opcoes) {
    var item = el("li", "passo" + (opcoes.agora ? " agora" : "") + (opcoes.simples ? " passo-simples" : ""));
    item.setAttribute("data-estado", opcoes.marcado ? "feito" : "afazer");
    if (opcoes.botao) { item.appendChild(opcoes.botao); }
    if (opcoes.hora) { item.appendChild(el("span", "passo-hora", opcoes.hora)); }
    var corpo = el("div", "passo-corpo");
    corpo.appendChild(el("span", "passo-titulo", opcoes.titulo));
    if (opcoes.detalhe) { corpo.appendChild(el("span", "passo-detalhe", opcoes.detalhe)); }
    if (opcoes.etiquetas && opcoes.etiquetas.length) {
      var caixa = el("div", "etiquetas");
      opcoes.etiquetas.forEach(function (e) { caixa.appendChild(el("span", "etiqueta" + (e.forte ? " etiqueta-voce" : ""), e.texto)); });
      corpo.appendChild(caixa);
    }
    item.appendChild(corpo);
    if (opcoes.ponta) { item.appendChild(opcoes.ponta); }
    return item;
  }

  function titulo(texto, nota) {
    var h = el("h2", "bloco-titulo");
    h.appendChild(document.createTextNode(texto));
    if (nota) { h.appendChild(el("span", "contagem", nota)); }
    return h;
  }

  /* --- As abas ------------------------------------------------------------ */
  function abaHoje(miolo, hoje) {
    /* Enquanto os avisos não estiverem ligados neste aparelho, um convite. */
    var avisosLigados = false;
    try { avisosLigados = window.localStorage.getItem("miura.avisos.ligado") === "1" && "Notification" in window && Notification.permission === "granted"; } catch (e) { avisosLigados = false; }
    if (window.MIURA_AVISOS && !avisosLigados) {
      var convite = el("button", "convite-avisos", "🔔 Receber avisos da rotina neste aparelho");
      convite.type = "button";
      convite.addEventListener("click", function () { aba = "lembretes"; redesenhar("aba:lembretes"); });
      miolo.appendChild(convite);
    }

    var semana = lista("semana");
    var doDia = semana[(hoje.getDay() + 6) % 7];
    if (doDia) {
      var foco = el("div", "foco-dia");
      foco.appendChild(el("span", "rotulo", "Foco de " + DIAS[hoje.getDay()].toLowerCase()));
      foco.appendChild(el("strong", null, doDia.foco));
      if (doDia.detalhe) { foco.appendChild(el("span", "foco-detalhe", doDia.detalhe)); }
      miolo.appendChild(foco);
    }

    if (hoje.getDay() === 0 || hoje.getDay() === 6) {
      miolo.appendChild(el("p", "nota-rotina", "Os horários abaixo são os de segunda a sexta. No fim de semana vale o foco do dia; marque só o que fizer sentido."));
    }

    var agora = indiceAgora();
    var ul = el("ul", "passos");
    lista("rotina_dia_util").forEach(function (item, i) {
      var id = idHorario(item, i);
      var marcado = !!guardado.feitos[id];
      var etiquetas = [];
      if (i === agora && !marcado) { etiquetas.push({ texto: "agora", forte: true }); }
      if (item.fixo) { etiquetas.push({ texto: "horário fixo" }); }
      var meta = metaDoHorario(item);
      ul.appendChild(linha({
        marcado: marcado,
        agora: i === agora && !marcado,
        hora: item.hora,
        titulo: item.titulo,
        detalhe: item.detalhe,
        etiquetas: etiquetas,
        botao: circulo(marcado, item.hora + " " + item.titulo, "h:" + id, function () {
          if (meta) { definirMeta(meta, marcado ? 0 : alvoDe(meta)); }
          else if (marcado) { delete guardado.feitos[id]; } else { guardado.feitos[id] = true; }
        }),
        ponta: meta ? contadorDe(meta, "h") : null
      }));
    });
    miolo.appendChild(ul);
  }

  /* Uma meta e um horário com o mesmo título andam juntos: bater a meta
     marca o horário como feito, e marcar o horário bate a meta. É assim
     que a caminhada das 19:50 conta as voltas direto na aba Hoje. */
  function horarioDaMeta(meta) {
    var achado = null;
    lista("rotina_dia_util").forEach(function (item, i) {
      if (!achado && item.titulo === meta.titulo) { achado = idHorario(item, i); }
    });
    return achado;
  }

  function metaDoHorario(item) {
    var achada = null;
    lista("metas_diarias").forEach(function (meta) {
      if (!achada && meta.titulo === item.titulo && alvoDe(meta) > 1) { achada = meta; }
    });
    return achada;
  }

  function definirMeta(meta, valor) {
    var alvo = alvoDe(meta);
    guardado.metas[meta.id] = Math.max(0, Math.min(alvo, valor));
    var id = horarioDaMeta(meta);
    if (id) {
      if (guardado.metas[meta.id] >= alvo) { guardado.feitos[id] = true; } else { delete guardado.feitos[id]; }
    }
  }

  function contadorDe(meta, lugar) {
    var alvo = alvoDe(meta);
    var n = quanto(meta);
    var contador = el("div", "contador");
    function passo(sinal, delta, rotulo) {
      var b = el("button", "contador-botao", sinal);
      var foco = lugar + sinal + ":" + meta.id;
      b.type = "button";
      b.setAttribute("aria-label", rotulo + ": " + meta.titulo);
      b.setAttribute("data-foco-rotina", foco);
      b.disabled = (delta < 0 && n <= 0) || (delta > 0 && n >= alvo);
      b.addEventListener("click", function () {
        definirMeta(meta, n + delta);
        gravar();
        redesenhar(foco);
      });
      return b;
    }
    contador.appendChild(passo("−", -1, "Tirar um"));
    var numero = el("span", "contador-numero", n + "/" + alvo);
    numero.setAttribute("aria-live", "polite");
    contador.appendChild(numero);
    contador.appendChild(passo("+", 1, "Somar um"));
    return contador;
  }

  function abaMetas(miolo) {
    var ul = el("ul", "passos");
    lista("metas_diarias").forEach(function (meta) {
      var alvo = alvoDe(meta);
      var batida = quanto(meta) >= alvo;
      ul.appendChild(linha({
        marcado: batida,
        hora: /^\d/.test(String(meta.hora || "")) ? meta.hora : "",
        titulo: meta.titulo,
        detalhe: meta.detalhe,
        etiquetas: /^\d/.test(String(meta.hora || "")) || !meta.hora ? [] : [{ texto: meta.hora }],
        botao: circulo(batida, meta.titulo, "m:" + meta.id, function () {
          definirMeta(meta, batida ? 0 : alvo);
        }),
        ponta: alvo > 1 ? contadorDe(meta, "m") : null
      }));
    });
    miolo.appendChild(ul);
  }

  function abaListas(miolo) {
    LISTAS.forEach(function (def) {
      var itens = (rotina && rotina.checklists && Array.isArray(rotina.checklists[def.chave])) ? rotina.checklists[def.chave] : [];
      if (!itens.length) { return; }
      var onde = def.ritmo === "dia" ? guardado.listasDia : guardado.listasSemana;
      var feitos = itens.filter(function (t, i) { return onde[def.chave + ":" + i]; }).length;
      var bloco = el("section", "bloco");
      bloco.appendChild(titulo(def.nome, feitos + " de " + itens.length + (def.ritmo === "dia" ? " · vira todo dia" : " · vira na segunda")));
      var ul = el("ul", "passos");
      itens.forEach(function (texto, i) {
        var id = def.chave + ":" + i;
        var marcado = !!onde[id];
        ul.appendChild(linha({
          simples: true,
          marcado: marcado,
          titulo: texto,
          botao: circulo(marcado, texto, "l:" + id, function () {
            if (marcado) { delete onde[id]; } else { onde[id] = true; }
          })
        }));
      });
      bloco.appendChild(ul);
      miolo.appendChild(bloco);
    });
  }

  function abaSemana(miolo, hoje) {
    var ul = el("ul", "passos");
    lista("semana").forEach(function (dia, i) {
      var ehHoje = i === (hoje.getDay() + 6) % 7;
      ul.appendChild(linha({
        simples: true,
        agora: ehHoje,
        hora: dia.dia,
        titulo: dia.foco,
        detalhe: dia.detalhe,
        etiquetas: ehHoje ? [{ texto: "hoje", forte: true }] : []
      }));
    });
    miolo.appendChild(ul);
  }

  function abaMes(miolo, hoje) {
    var bloco = el("section", "bloco");
    bloco.appendChild(titulo("Metas de " + MESES[hoje.getMonth()], "viram no dia 1"));
    var ul = el("ul", "passos");
    lista("metas_mensais").forEach(function (meta, i) {
      var id = "mm:" + i;
      var marcado = !!guardado.mensais[id];
      ul.appendChild(linha({
        marcado: marcado,
        titulo: meta.titulo,
        detalhe: meta.detalhe,
        botao: circulo(marcado, meta.titulo, id, function () {
          if (marcado) { delete guardado.mensais[id]; } else { guardado.mensais[id] = true; }
        })
      }));
    });
    bloco.appendChild(ul);
    miolo.appendChild(bloco);

    var receita = el("section", "bloco");
    receita.appendChild(titulo("De onde pode vir mais dinheiro", "uma de cada vez"));
    var ul2 = el("ul", "passos");
    lista("frentes_de_receita").forEach(function (f) {
      ul2.appendChild(linha({ simples: true, titulo: f.titulo, detalhe: f.detalhe }));
    });
    receita.appendChild(ul2);
    miolo.appendChild(receita);
  }

  function abaRegras(miolo) {
    var ol = el("ol", "regras");
    lista("regras").forEach(function (regra) { ol.appendChild(el("li", null, regra)); });
    miolo.appendChild(ol);
  }

  var ABAS = [
    { chave: "hoje", nome: "Hoje" },
    { chave: "metas", nome: "Metas do dia" },
    { chave: "listas", nome: "Checklists" },
    { chave: "semana", nome: "Semana" },
    { chave: "mes", nome: "Mês e receita" },
    { chave: "regras", nome: "Regras" },
    { chave: "lembretes", nome: "Lembretes" }
  ];

  /* --- A página ----------------------------------------------------------- */
  function montar(miolo, frente, f) {
    ferramentas = f;
    virar();
    var hoje = new Date();

    var voltar = el("a", "voltar", "← Início");
    voltar.href = "index.html#objetivos";
    miolo.appendChild(voltar);

    if (!rotina || typeof rotina !== "object") {
      miolo.appendChild(el("p", "aviso", "Não consegui ler dados/rotina.js. Confira o arquivo: pode ter ficado uma vírgula ou uma chave fora do lugar."));
      return;
    }

    var abertura = el("header", "abertura");
    abertura.appendChild(el("h1", null, frente.titulo));
    abertura.appendChild(el("p", null, DIAS[hoje.getDay()] + ", " + hoje.getDate() + " de " + MESES[hoje.getMonth()]));
    miolo.appendChild(abertura);

    var conta = contagem();
    var resumo = el("div", "anel-linha");
    resumo.appendChild(f.anel(conta.feito, conta.total, true));
    var porcento = conta.total ? Math.round(conta.feito / conta.total * 100) : 0;
    resumo.appendChild(el("p", "geral-conta",
      porcento + "% do dia · " + conta.horarios + " de " + lista("rotina_dia_util").length + " horários · " +
      conta.metas + " de " + lista("metas_diarias").length + " metas batidas"));
    miolo.appendChild(resumo);

    if (falhou) {
      var aviso = el("p", "aviso", "Não consegui guardar a marcação neste aparelho. As mudanças valem só enquanto a página estiver aberta.");
      aviso.setAttribute("role", "status");
      miolo.appendChild(aviso);
    }

    var barra = el("div", "filtros");
    barra.setAttribute("role", "group");
    barra.setAttribute("aria-label", "Partes da rotina");
    ABAS.forEach(function (a) {
      var b = el("button", "filtro", a.nome);
      b.type = "button";
      b.setAttribute("aria-pressed", a.chave === aba ? "true" : "false");
      b.setAttribute("data-foco-rotina", "aba:" + a.chave);
      b.addEventListener("click", function () { aba = a.chave; redesenhar("aba:" + a.chave); });
      barra.appendChild(b);
    });
    miolo.appendChild(barra);

    if (aba === "metas") { abaMetas(miolo); }
    else if (aba === "listas") { abaListas(miolo); }
    else if (aba === "semana") { abaSemana(miolo, hoje); }
    else if (aba === "mes") { abaMes(miolo, hoje); }
    else if (aba === "regras") { abaRegras(miolo); }
    else if (aba === "lembretes") {
      if (window.MIURA_AVISOS) { miolo.appendChild(window.MIURA_AVISOS.painel(el, function () { redesenhar("aba:lembretes"); })); }
    }
    else { abaHoje(miolo, hoje); }

    /* Devolve o foco do teclado para onde ele estava. */
    if (focoPendente) {
      var alvo = miolo.querySelector('[data-foco-rotina="' + focoPendente + '"]');
      if (alvo && !alvo.disabled) { alvo.focus(); }
      focoPendente = null;
    }
  }

  /* De minuto em minuto: vira o dia à meia-noite e anda o "agora". Só
     redesenha se alguma coisa mudou de verdade, para não tirar o lugar de
     quem está lendo. */
  var agoraVisto = -2;
  window.setInterval(function () {
    if (!ferramentas || document.hidden) { return; }
    var virou = virar();
    var agora = indiceAgora();
    if (virou || (agora !== agoraVisto && aba === "hoje")) {
      var ativo = document.activeElement;
      var foco = ativo && ativo.getAttribute ? ativo.getAttribute("data-foco-rotina") : null;
      agoraVisto = agora;
      redesenhar(foco);
    }
  }, 30000);

  window.ROTINA_TELA = {
    montar: function (miolo, frente, f) { agoraVisto = indiceAgora(); montar(miolo, frente, f); },
    contagem: contagem
  };
}());
