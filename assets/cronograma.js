/* ==========================================================================
   Studio Miura objetivos - a tela do "Cronograma de postagens"
   Lê dados/cronograma.js e monta a página em cinco abas: os 27 dias, a
   grade da semana, os stories, os reels e as regras.

   O botão "Marcar como postado" só marca neste aparelho. Se o aparelho não
   deixar guardar (navegação privada, armazenamento bloqueado), a página
   funciona do mesmo jeito e avisa.

   O site.js chama este arquivo pela porta window.CRONOGRAMA_TELA.
   ========================================================================== */
(function () {
  "use strict";

  var CHAVE = "miura.cronograma.v1";
  var dados = window.CRONOGRAMA;
  var falhou = false;
  var ferramentas = null;
  var focoPendente = null;

  /* A aba aberta. Fica só na memória: ao abrir a página, começa nos dias. */
  var abaAtual = "dias";

  var ABAS = [
    { chave: "dias", nome: "Os 27 dias" },
    { chave: "grade", nome: "Grade da semana" },
    { chave: "story", nome: "Stories" },
    { chave: "reels", nome: "Reels" },
    { chave: "regras", nome: "Regras" }
  ];

  /* --- O que fica guardado no aparelho ----------------------------------- */

  function ler() {
    try {
      var cru = window.localStorage.getItem(CHAVE);
      if (!cru) { return {}; }
      var lido = JSON.parse(cru);
      if (lido && typeof lido === "object" && lido.postados && typeof lido.postados === "object") {
        return lido.postados;
      }
    } catch (e) {
      falhou = true;
    }
    return {};
  }

  function gravar() {
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify({ postados: postados }));
    } catch (e) {
      falhou = true;
    }
  }

  var postados = ler();

  /* --- Ajudantes ---------------------------------------------------------- */

  function el(tag, classe, texto) { return ferramentas.elemento(tag, classe, texto); }

  function lista(nome) {
    return (dados && Array.isArray(dados[nome])) ? dados[nome] : [];
  }

  function postado(dia) { return Object.prototype.hasOwnProperty.call(postados, dia.data); }

  /* Dia que não tem post no feed não conta para o "postado". */
  function contaComoPeca(dia) { return dia.peca !== "Não posta"; }

  /* "2026-12-15" vira "15/12". */
  function dataCurta(texto) {
    var partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || "");
    return partes ? partes[3] + "/" + partes[2] : (texto || "");
  }

  function dataLonga(texto) {
    var partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || "");
    return partes ? partes[3] + "/" + partes[2] + "/" + partes[1] : (texto || "");
  }

  function hoje() {
    var d = new Date();
    var dois = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate());
  }

  /* Escreve o texto num elemento, destacando as lacunas entre colchetes,
     como [n] ou [valor]. Nada de innerHTML: só nós de texto. */
  function comLacunas(no, texto) {
    var partes = String(texto || "").split(/(\[[^\]]+\])/);
    partes.forEach(function (parte) {
      if (!parte) { return; }
      if (/^\[[^\]]+\]$/.test(parte)) {
        no.appendChild(el("b", "lacuna", parte));
      } else {
        no.appendChild(document.createTextNode(parte));
      }
    });
    return no;
  }

  function titulo(texto, dica) {
    var caixa = document.createDocumentFragment();
    caixa.appendChild(el("h2", "bloco-titulo", texto));
    if (dica) { caixa.appendChild(el("p", "crono-dica", dica)); }
    return caixa;
  }

  function nota(textos) {
    var caixa = el("div", "crono-nota");
    textos.forEach(function (t) { caixa.appendChild(comLacunas(el("p"), t)); });
    return caixa;
  }

  /* Para a capa: quantas peças já foram postadas. */
  function contagem() {
    var pecas = lista("dias").filter(contaComoPeca);
    var feitos = pecas.filter(postado).length;
    return { feito: feitos, total: pecas.length };
  }

  /* --- Aba: os 27 dias ---------------------------------------------------- */

  function cartaoDia(dia, redesenhar) {
    var marcado = postado(dia);
    var semPeca = !contaComoPeca(dia);
    var li = el("li", "crono-dia" + (marcado ? " crono-postado" : "") + (dia.data === hoje() ? " crono-hoje" : ""));

    var topo = el("div", "crono-topo");
    topo.appendChild(el("span", "crono-data", dataCurta(dia.data) + " · " + (dia.dia || "")));
    var leve = dia.peca === "Não posta" || dia.peca === "Só story";
    topo.appendChild(el("span", "crono-tag" + (leve ? " crono-tag-leve" : ""), dia.peca));
    if (dia.roteiro) { topo.appendChild(el("span", "crono-roteiro", "roteiro " + dia.roteiro)); }
    if (dia.data === hoje()) { topo.appendChild(el("span", "crono-tag crono-tag-hoje", "hoje")); }
    li.appendChild(topo);

    li.appendChild(comLacunas(el("p", "crono-tema"), dia.tema));
    if (dia.gancho && dia.gancho !== "—") { li.appendChild(comLacunas(el("p", "crono-gancho"), dia.gancho)); }

    if (!semPeca) {
      var botao = el("button", "crono-marcar", marcado ? "Postado ✓" : "Marcar como postado");
      botao.type = "button";
      botao.setAttribute("aria-pressed", marcado ? "true" : "false");
      botao.setAttribute("aria-label", (marcado ? "Desmarcar: " : "Marcar como postado: ") + dataCurta(dia.data) + ", " + dia.tema);
      botao.setAttribute("data-foco-crono", "dia:" + dia.data);
      botao.addEventListener("click", function () {
        if (postado(dia)) { delete postados[dia.data]; }
        else { postados[dia.data] = hoje(); }
        gravar();
        focoPendente = "dia:" + dia.data;
        redesenhar();
      });
      li.appendChild(botao);
    }
    return li;
  }

  function abaDias(miolo, redesenhar) {
    var conta = contagem();
    var linha = el("div", "anel-linha");
    linha.appendChild(ferramentas.anel(conta.feito, conta.total, true));
    linha.appendChild(el("p", "geral-conta", conta.feito + " de " + conta.total + " peças postadas"));
    miolo.appendChild(linha);

    var semanas = lista("semanas");
    var dias = lista("dias");
    semanas.forEach(function (semana) {
      var doSemana = dias.filter(function (d) { return d.semana === semana.numero; });
      if (doSemana.length === 0) { return; }
      var bloco = el("section", "bloco");
      bloco.appendChild(titulo(semana.titulo, semana.resumo));
      var ul = el("ul", "crono-lista");
      doSemana.forEach(function (d) { ul.appendChild(cartaoDia(d, redesenhar)); });
      bloco.appendChild(ul);
      miolo.appendChild(bloco);
    });

    if (dados.depois) { miolo.appendChild(nota([dados.depois])); }
  }

  /* --- Aba: a grade da semana --------------------------------------------- */

  /* Cartões em vez de tabela, para não estourar a largura no celular. */
  function linhaRotulada(caixa, rotulo, texto) {
    if (!texto || texto === "—") { return; }
    var p = el("p", "crono-linha");
    p.appendChild(el("span", "crono-rotulo", rotulo));
    comLacunas(p, texto);
    caixa.appendChild(p);
  }

  function abaGrade(miolo) {
    var bloco = el("section", "bloco");
    bloco.appendChild(titulo("O molde que se repete", "Mesmo dia, mesmo horário, toda semana."));
    var ul = el("ul", "crono-lista");
    lista("grade").forEach(function (g) {
      var li = el("li", "crono-dia");
      li.appendChild(el("p", "crono-tema", g.dia));
      linhaRotulada(li, "Feed", g.feed);
      linhaRotulada(li, "Stories", g.stories);
      linhaRotulada(li, "Extra", g.extra);
      ul.appendChild(li);
    });
    bloco.appendChild(ul);

    var numeros = lista("conta_semana");
    if (numeros.length) {
      var conta = el("div", "crono-conta");
      numeros.forEach(function (n) {
        var item = el("div");
        item.appendChild(el("strong", null, n.numero));
        item.appendChild(document.createTextNode(n.texto));
        conta.appendChild(item);
      });
      bloco.appendChild(conta);
    }
    miolo.appendChild(bloco);

    var horarios = lista("horarios");
    if (horarios.length) {
      var bloco2 = el("section", "bloco");
      bloco2.appendChild(titulo("Horários fixos"));
      var ul2 = el("ul", "crono-lista crono-lista-justa");
      horarios.forEach(function (h) {
        var li = el("li", "crono-horario");
        var topo = el("div", "crono-topo");
        topo.appendChild(el("span", "crono-data", h.nome));
        topo.appendChild(el("span", "crono-hora", h.hora));
        li.appendChild(topo);
        if (h.porque) { li.appendChild(el("p", "crono-gancho", h.porque)); }
        ul2.appendChild(li);
      });
      bloco2.appendChild(ul2);
      miolo.appendChild(bloco2);
    }
  }

  /* --- Aba: stories ------------------------------------------------------- */

  function abaStory(miolo) {
    var bloco = el("section", "bloco");
    bloco.appendChild(titulo("Os doze stories que giram", "Cada um cabe em 15 segundos. Grave na hora, não deixe para depois."));
    var ul = el("ul", "crono-lista");
    lista("story").forEach(function (s) {
      var li = el("li", "crono-dia");
      var topo = el("div", "crono-topo");
      topo.appendChild(el("span", "crono-tag", s.id));
      topo.appendChild(el("span", "crono-data", s.nome));
      li.appendChild(topo);
      linhaRotulada(li, "Filmar", s.filmar);
      linhaRotulada(li, "Na tela", s.tela);
      ul.appendChild(li);
    });
    bloco.appendChild(ul);
    if (dados.ritmo_story) { bloco.appendChild(nota([dados.ritmo_story])); }
    miolo.appendChild(bloco);
  }

  /* --- Aba: reels --------------------------------------------------------- */

  function abaReels(miolo) {
    var bloco = el("section", "bloco");
    bloco.appendChild(titulo("Os dez reels", dados.arquitetura_reels));
    var ul = el("ul", "crono-lista");
    lista("reels").forEach(function (r) {
      var li = el("li", "crono-dia");
      var topo = el("div", "crono-topo");
      topo.appendChild(el("span", "crono-tag", r.id));
      topo.appendChild(el("span", "crono-data", r.nome));
      li.appendChild(topo);
      li.appendChild(comLacunas(el("p", "crono-tema"), "“" + r.gancho + "”"));
      if (r.desenvolvimento) { li.appendChild(comLacunas(el("p", "crono-gancho"), r.desenvolvimento)); }
      linhaRotulada(li, "Pedido", r.pedido);
      ul.appendChild(li);
    });
    bloco.appendChild(ul);
    miolo.appendChild(bloco);
  }

  /* --- Aba: regras, captação e métricas ----------------------------------- */

  function abaRegras(miolo) {
    var bloco = el("section", "bloco");
    bloco.appendChild(titulo("As dez regras"));
    var ol = el("ol", "crono-regras");
    lista("regras").forEach(function (r) {
      var li = el("li");
      li.appendChild(el("b", null, r.titulo));
      if (r.texto) { li.appendChild(document.createTextNode(" " + r.texto)); }
      ol.appendChild(li);
    });
    bloco.appendChild(ol);
    miolo.appendChild(bloco);

    var cap = dados.captacao;
    if (cap) {
      var bloco2 = el("section", "bloco");
      bloco2.appendChild(titulo("Como não ficar sem material", "O cronograma só funciona se tiver o que postar."));
      var caixa = el("div", "crono-nota");
      var p = el("p");
      p.appendChild(el("b", null, (cap.titulo || "") + ":"));
      p.appendChild(document.createTextNode(" " + (cap.itens || []).join(" · ")));
      caixa.appendChild(p);
      if (cap.nota) { caixa.appendChild(el("p", null, cap.nota)); }
      bloco2.appendChild(caixa);
      miolo.appendChild(bloco2);
    }

    var met = dados.metricas;
    if (met && Array.isArray(met.itens)) {
      var bloco3 = el("section", "bloco");
      bloco3.appendChild(titulo("O que olhar no domingo"));
      var ol2 = el("ol", "crono-regras crono-regras-leves");
      met.itens.forEach(function (t) { ol2.appendChild(el("li", null, t)); });
      bloco3.appendChild(ol2);
      if (Array.isArray(met.leitura) && met.leitura.length) { bloco3.appendChild(nota(met.leitura)); }
      miolo.appendChild(bloco3);
    }
  }

  /* --- A página ----------------------------------------------------------- */

  function montar(miolo, frente, f) {
    ferramentas = f;
    var redesenhar = f.redesenhar;

    var voltar = el("a", "voltar", "← Início");
    voltar.href = "index.html#objetivos";
    miolo.appendChild(voltar);

    var abertura = el("header", "abertura");
    abertura.appendChild(el("h1", null, frente.titulo));
    if (frente.nota) { abertura.appendChild(el("p", null, frente.nota)); }
    miolo.appendChild(abertura);

    if (!dados || !Array.isArray(dados.dias)) {
      miolo.appendChild(el("p", "aviso", "Não consegui ler dados/cronograma.js. Confira o arquivo: pode ter ficado uma vírgula ou uma chave fora do lugar."));
      return;
    }

    if (dados.cobre && dados.cobre.de) {
      var periodo = "De " + dataLonga(dados.cobre.de) + " a " + dataLonga(dados.cobre.ate);
      if (dados.resumo) { periodo = periodo + " · " + dados.resumo; }
      miolo.appendChild(el("p", "crono-periodo", periodo));
    }

    if (falhou) {
      var aviso = el("p", "aviso", "Não consegui guardar a marcação neste aparelho. As mudanças valem só enquanto a página estiver aberta.");
      aviso.setAttribute("role", "status");
      miolo.appendChild(aviso);
    }

    /* As abas: uma fila que desliza de lado no celular. */
    var barra = el("div", "filtros crono-abas");
    barra.setAttribute("role", "group");
    barra.setAttribute("aria-label", "Partes do cronograma");
    ABAS.forEach(function (aba) {
      var botao = el("button", "filtro", aba.nome);
      botao.type = "button";
      botao.setAttribute("aria-pressed", aba.chave === abaAtual ? "true" : "false");
      botao.setAttribute("data-foco-crono", "aba:" + aba.chave);
      botao.addEventListener("click", function () {
        abaAtual = aba.chave;
        focoPendente = "aba:" + aba.chave;
        redesenhar();
      });
      barra.appendChild(botao);
    });
    miolo.appendChild(barra);

    if (abaAtual === "grade") { abaGrade(miolo); }
    else if (abaAtual === "story") { abaStory(miolo); }
    else if (abaAtual === "reels") { abaReels(miolo); }
    else if (abaAtual === "regras") { abaRegras(miolo); }
    else { abaDias(miolo, redesenhar); }

    if (dados.atualizado) {
      miolo.appendChild(el("p", "nota-aparelho", "Cronograma atualizado em " + dataLonga(dados.atualizado) + ". O que está entre colchetes, como [n] ou [valor], você preenche na hora de postar."));
    }

    /* Devolve o foco do teclado para o botão que foi tocado. */
    if (focoPendente) {
      var alvo = miolo.querySelector('[data-foco-crono="' + focoPendente + '"]');
      if (alvo) {
        alvo.focus();
        /* A aba escolhida aparece inteira na fila que desliza. */
        if (focoPendente.indexOf("aba:") === 0 && alvo.scrollIntoView) {
          try { alvo.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) { /* navegador antigo */ }
        }
      }
      focoPendente = null;
    }
  }

  window.CRONOGRAMA_TELA = {
    montar: montar,
    contagem: contagem
  };
}());
