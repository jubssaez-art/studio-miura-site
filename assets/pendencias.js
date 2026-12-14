/* ==========================================================================
   Studio Miura objetivos - a tela do "O que precisa ser feito"
   Lê dados/pendencias.js e monta a lista: primeiro o que precisa de você,
   depois o que está andando, o que está esperando e, por último e
   recolhido, o que já foi feito.

   O botão "Já resolvi" só marca neste aparelho: muda a aparência do cartão
   e lembra de avisar no chat. Quem tira o item da lista é o chat, mexendo
   em dados/pendencias.js.

   O site.js chama este arquivo pela porta window.PENDENCIAS_TELA.
   ========================================================================== */
(function () {
  "use strict";

  var CHAVE = "miura.pendencias.v1";
  var dados = window.PENDENCIAS;
  var falhou = false;
  var ferramentas = null;
  var focoPendente = null;

  /* Os blocos, na ordem em que aparecem na tela. */
  var BLOCOS = [
    { estado: "precisa-de-voce", nome: "Precisa de você", destaque: true },
    { estado: "andando", nome: "Andando" },
    { estado: "esperando", nome: "Esperando" },
    { estado: "feito", nome: "Feito", recolhido: true }
  ];

  /* --- O que fica guardado no aparelho ----------------------------------- */

  /* Se o aparelho não deixar ler, a lista abre do mesmo jeito, sem marcas. */
  function ler() {
    try {
      var cru = window.localStorage.getItem(CHAVE);
      if (!cru) { return {}; }
      var lido = JSON.parse(cru);
      if (lido && typeof lido === "object" && lido.resolvidos && typeof lido.resolvidos === "object") {
        return lido.resolvidos;
      }
    } catch (e) {
      falhou = true;
    }
    return {};
  }

  function gravar(resolvidos) {
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify({ resolvidos: resolvidos }));
    } catch (e) {
      falhou = true;
    }
  }

  var resolvidos = ler();

  /* --- Ajudantes ---------------------------------------------------------- */

  function el(tag, classe, texto) { return ferramentas.elemento(tag, classe, texto); }

  function itens() {
    if (!dados || !Array.isArray(dados.itens)) { return []; }
    return dados.itens.filter(function (item) {
      return item && typeof item.id === "string" && item.id && typeof item.titulo === "string";
    });
  }

  function doEstado(estado) {
    return itens().filter(function (item) { return item.estado === estado; });
  }

  function resolvido(item) { return Object.prototype.hasOwnProperty.call(resolvidos, item.id); }

  /* "2026-12-13" vira "13/12/2026". Se vier em outro formato, mostra como veio. */
  function data(texto) {
    var partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || "");
    return partes ? partes[3] + "/" + partes[2] + "/" + partes[1] : (texto || "");
  }

  /* Só abre endereço da internet ou arquivo desta pasta. */
  function linkSeguro(link) {
    if (typeof link !== "string" || !link) { return null; }
    if (/^https?:\/\//i.test(link)) { return link; }
    if (/^[a-z0-9._\-\/#?=&]+$/i.test(link) && link.charAt(0) !== "/") { return link; }
    return null;
  }

  function hoje() {
    var d = new Date();
    var dois = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate());
  }

  /* Para a capa: quantos esperam você e quantos já estão resolvidos. */
  function contagem() {
    var todos = itens();
    var abertos = 0;
    var feitos = 0;
    todos.forEach(function (item) {
      if (item.estado === "feito" || resolvido(item)) { feitos = feitos + 1; }
      if (item.estado === "precisa-de-voce" && !resolvido(item)) { abertos = abertos + 1; }
    });
    return { feito: feitos, total: todos.length, abertos: abertos };
  }

  /* --- O cartão ----------------------------------------------------------- */

  function cartao(item, redesenhar) {
    var marcado = resolvido(item);
    var li = el("li", "pendencia" + (marcado ? " pendencia-resolvida" : ""));
    li.setAttribute("data-estado", item.estado);

    li.appendChild(el("h3", "pendencia-titulo", item.titulo));
    if (item.resumo) { li.appendChild(el("p", "pendencia-resumo", item.resumo)); }
    if (item.desde) { li.appendChild(el("p", "pendencia-desde", "desde " + data(item.desde))); }

    if (marcado) {
      var nota = el("p", "pendencia-nota", "Avise no chat para sair da lista.");
      nota.setAttribute("role", "status");
      li.appendChild(nota);
    }

    var acoes = el("div", "pendencia-acoes");
    var link = linkSeguro(item.link);
    if (link) {
      var abrir = el("a", "botao pendencia-abrir", "Abrir");
      abrir.href = link;
      if (/^https?:/i.test(link)) { abrir.target = "_blank"; abrir.rel = "noopener"; }
      acoes.appendChild(abrir);
    }

    if (item.estado !== "feito") {
      var botao = el("button", "pendencia-resolvi", marcado ? "Desfazer" : "Já resolvi");
      botao.type = "button";
      botao.setAttribute("aria-pressed", marcado ? "true" : "false");
      botao.setAttribute("data-foco-pendencia", item.id);
      botao.addEventListener("click", function () {
        if (resolvido(item)) { delete resolvidos[item.id]; }
        else { resolvidos[item.id] = hoje(); }
        gravar(resolvidos);
        focoPendente = item.id;
        redesenhar();
      });
      acoes.appendChild(botao);
    }

    if (acoes.firstChild) { li.appendChild(acoes); }
    return li;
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

    if (!dados || !Array.isArray(dados.itens)) {
      miolo.appendChild(el("p", "aviso", "Não consegui ler dados/pendencias.js. Confira o arquivo: pode ter ficado uma vírgula ou uma chave fora do lugar."));
      return;
    }

    if (falhou) {
      var aviso = el("p", "aviso", "Não consegui guardar a marcação neste aparelho. As mudanças valem só enquanto a página estiver aberta.");
      aviso.setAttribute("role", "status");
      miolo.appendChild(aviso);
    }

    BLOCOS.forEach(function (b) {
      var lista = doEstado(b.estado);
      /* Só o bloco principal aparece mesmo vazio. */
      if (lista.length === 0 && !b.destaque) { return; }

      var ul = el("ul", "pendencias");
      lista.forEach(function (item) { ul.appendChild(cartao(item, redesenhar)); });

      if (b.recolhido) {
        var caixa = el("details", "bloco bloco-recolhido");
        var resumo = el("summary", "bloco-titulo");
        resumo.appendChild(document.createTextNode(b.nome));
        resumo.appendChild(el("span", "contagem", String(lista.length)));
        caixa.appendChild(resumo);
        caixa.appendChild(ul);
        miolo.appendChild(caixa);
        return;
      }

      var bloco = el("section", "bloco" + (b.destaque ? " bloco-destaque" : ""));
      var titulo = el("h2", "bloco-titulo");
      titulo.appendChild(document.createTextNode(b.nome));
      if (b.destaque) {
        var marcados = lista.filter(resolvido).length;
        var texto = (lista.length - marcados) + (lista.length - marcados === 1 ? " aberto" : " abertos");
        if (marcados > 0) { texto = texto + " · " + marcados + (marcados === 1 ? " resolvido aqui" : " resolvidos aqui"); }
        titulo.appendChild(el("span", "contagem", texto));
      } else {
        titulo.appendChild(el("span", "contagem", String(lista.length)));
      }
      bloco.appendChild(titulo);

      if (lista.length === 0) {
        bloco.appendChild(el("p", "vazio", "Nada esperando você agora."));
      } else {
        bloco.appendChild(ul);
      }
      miolo.appendChild(bloco);
    });

    if (dados.atualizado) {
      miolo.appendChild(el("p", "nota-aparelho", "Lista atualizada em " + data(dados.atualizado) + ". Quem tira um item da lista é o chat."));
    }

    /* Devolve o foco do teclado para o botão que foi tocado. */
    if (focoPendente) {
      var alvo = miolo.querySelector('[data-foco-pendencia="' + focoPendente + '"]');
      if (alvo) { alvo.focus(); }
      focoPendente = null;
    }
  }

  window.PENDENCIAS_TELA = {
    montar: montar,
    contagem: contagem
  };
}());
