/* ==========================================================================
   Studio Miura objetivos - o que monta as páginas
   ==========================================================================

   Este arquivo lê o conteúdo de dados/objetivos.js e desenha a tela. Para
   mudar texto do site você NÃO precisa vir aqui: mexa em dados/objetivos.js.

   JavaScript clássico de propósito: sem build, sem dependência, sem módulo.
   Assim o site funciona igual abrindo o index.html com dois cliques e
   publicado no GitHub Pages.
   ========================================================================== */

(function () {
  "use strict";

  /* A única chave que este site guarda no aparelho. */
  var CHAVE = "miura.objetivos.v1";

  /* A ordem do ciclo quando se toca no círculo de um passo. */
  var CICLO = ["afazer", "fazendo", "feito"];

  var NOME_ESTADO = {
    afazer: "a fazer",
    fazendo: "fazendo",
    feito: "feito"
  };

  var dados = window.OBJETIVOS;

  /* Fica ligado se o aparelho recusar guardar. Nao desliga mais: o aviso
     precisa continuar na tela a cada redesenho, senao ele some no primeiro
     clique e o dono nunca chega a ler. */
  var falhouGuardar = false;

  var guardado = ler();

  /* O filtro escolhido na página de frente, e o que estava com o foco do
     teclado, para não perder o lugar quando a tela é redesenhada. */
  var filtroAtual = "tudo";
  var focoPendente = null;

  /* ------------------------------------------------------------------
     O que fica guardado no aparelho
     ------------------------------------------------------------------ */

  /* Lê o que já estava guardado. Se der qualquer problema, devolve o vazio:
     a página precisa abrir de qualquer jeito. */
  function ler() {
    var vazio = { estados: {}, meus: [] };
    try {
      var cru = window.localStorage.getItem(CHAVE);
      if (!cru) { return vazio; }
      var lido = JSON.parse(cru);
      if (!lido || typeof lido !== "object") { return vazio; }
      return {
        estados: (lido.estados && typeof lido.estados === "object") ? lido.estados : {},
        meus: Array.isArray(lido.meus) ? lido.meus : []
      };
    } catch (erro) {
      /* Navegacao privada ou armazenamento bloqueado: avisa, sem quebrar. */
      falhouGuardar = true;
      return vazio;
    }
  }

  /* Grava, e só é chamada quando alguma coisa mudou de verdade. Se o
     aparelho recusar (memória cheia, navegação privada, abas bloqueadas),
     o site continua funcionando e o aviso aparece uma vez. */
  function gravar() {
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(guardado));
    } catch (erro) {
      falhouGuardar = true;
    }
  }

  /* ------------------------------------------------------------------
     Ajudantes para montar pedaços de tela
     ------------------------------------------------------------------ */

  function elemento(tag, classe, texto) {
    var no = document.createElement(tag);
    if (classe) { no.className = classe; }
    if (texto !== undefined && texto !== null) { no.textContent = texto; }
    return no;
  }

  function svgElemento(tag) {
    return document.createElementNS("http://www.w3.org/2000/svg", tag);
  }

  /* ------------------------------------------------------------------
     Leitura do conteúdo
     ------------------------------------------------------------------ */

  function frentes() {
    return (dados && Array.isArray(dados.frentes)) ? dados.frentes : [];
  }

  function acharFrente(id) {
    var lista = frentes();
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) { return lista[i]; }
    }
    return null;
  }

  /* Os passos de uma frente. Na "Minha lista" eles vêm do que o dono
     escreveu; nas outras, de dados/objetivos.js. */
  function passosDe(frente) {
    if (frente.tipo === "minha") {
      return guardado.meus.map(function (meu) {
        return {
          id: meu.id,
          titulo: meu.titulo,
          detalhe: "",
          dono: "voce",
          estado: meu.estado,
          meu: true
        };
      });
    }
    return Array.isArray(frente.passos) ? frente.passos : [];
  }

  function todosPassos() {
    var tudo = [];
    frentes().forEach(function (frente) {
      passosDe(frente).forEach(function (passo) {
        tudo.push({ passo: passo, frente: frente });
      });
    });
    return tudo;
  }

  /* O estado que vale agora: o que o dono marcou, ou o inicial do arquivo
     de dados para quem nunca marcou nada. */
  function estadoDe(passo) {
    if (passo.meu) {
      return CICLO.indexOf(passo.estado) >= 0 ? passo.estado : "afazer";
    }
    var marcado = guardado.estados[passo.id];
    if (CICLO.indexOf(marcado) >= 0) { return marcado; }
    return CICLO.indexOf(passo.estado) >= 0 ? passo.estado : "afazer";
  }

  function definirEstado(passo, novo) {
    if (passo.meu) {
      for (var i = 0; i < guardado.meus.length; i++) {
        if (guardado.meus[i].id === passo.id) {
          guardado.meus[i].estado = novo;
          break;
        }
      }
    } else {
      guardado.estados[passo.id] = novo;
    }
    gravar();
  }

  /* Conta quantos passos há em cada situação. "seus" são os que dependem
     do dono e ainda não estão feitos. */
  function contar(passos) {
    var conta = { total: passos.length, feito: 0, fazendo: 0, afazer: 0, seus: 0 };
    passos.forEach(function (passo) {
      var estado = estadoDe(passo);
      conta[estado] = conta[estado] + 1;
      if (passo.dono === "voce" && estado !== "feito") { conta.seus = conta.seus + 1; }
    });
    return conta;
  }

  /* ------------------------------------------------------------------
     Anel de progresso: um círculo de SVG escrito na mão, sem biblioteca
     ------------------------------------------------------------------ */

  function anel(feitos, total, grande) {
    var raio = 20;
    var volta = 2 * Math.PI * raio;
    var parte = total > 0 ? (feitos / total) : 0;

    var svg = svgElemento("svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("class", "anel" + (grande ? " anel-grande" : ""));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", feitos + " de " + total + " passos prontos");

    var trilho = svgElemento("circle");
    trilho.setAttribute("class", "anel-trilho");
    trilho.setAttribute("cx", "24");
    trilho.setAttribute("cy", "24");
    trilho.setAttribute("r", String(raio));
    svg.appendChild(trilho);

    if (parte > 0) {
      var arco = svgElemento("circle");
      arco.setAttribute("class", "anel-arco" + (feitos === total ? " cheio" : ""));
      arco.setAttribute("cx", "24");
      arco.setAttribute("cy", "24");
      arco.setAttribute("r", String(raio));
      arco.setAttribute("stroke-dasharray", volta.toFixed(2));
      arco.setAttribute("stroke-dashoffset", (volta * (1 - parte)).toFixed(2));
      svg.appendChild(arco);
    }

    var texto = svgElemento("text");
    texto.setAttribute("class", "anel-texto");
    texto.setAttribute("x", "24");
    texto.setAttribute("y", "24");
    texto.setAttribute("text-anchor", "middle");
    texto.setAttribute("dominant-baseline", "central");
    texto.textContent = feitos + "/" + total;
    svg.appendChild(texto);

    return svg;
  }

  /* ------------------------------------------------------------------
     Uma linha de passo
     ------------------------------------------------------------------ */

  function linhaPasso(passo, frente, opcoes) {
    opcoes = opcoes || {};
    var estado = estadoDe(passo);

    var item = elemento("li", "passo");
    item.setAttribute("data-estado", estado);

    /* O círculo que cicla a fazer -> fazendo -> feito -> a fazer. */
    var circulo = elemento("button", "circulo");
    circulo.type = "button";
    circulo.setAttribute("data-foco", "circulo:" + passo.id);
    circulo.setAttribute("aria-label", "Mudar o estado de: " + passo.titulo + ". Agora está " + NOME_ESTADO[estado] + ".");

    var visto = svgElemento("svg");
    visto.setAttribute("viewBox", "0 0 24 24");
    visto.setAttribute("aria-hidden", "true");
    var risco = svgElemento("path");
    risco.setAttribute("d", "M5 13l4 4L19 7");
    visto.appendChild(risco);
    circulo.appendChild(visto);

    circulo.addEventListener("click", function () {
      var agora = estadoDe(passo);
      var proximo = CICLO[(CICLO.indexOf(agora) + 1) % CICLO.length];
      definirEstado(passo, proximo);
      focoPendente = "circulo:" + passo.id;
      desenhar();
    });
    item.appendChild(circulo);

    var corpo = elemento("div", "passo-corpo");
    corpo.appendChild(elemento("span", "passo-titulo", passo.titulo));
    if (passo.detalhe) {
      corpo.appendChild(elemento("span", "passo-detalhe", passo.detalhe));
    }

    var etiquetas = elemento("div", "etiquetas");

    /* Na capa a etiqueta diz de que frente o passo veio e leva até ela. */
    if (opcoes.mostrarFrente && frente) {
      var link = elemento("a", "etiqueta etiqueta-frente", frente.menu);
      link.href = frente.pagina;
      etiquetas.appendChild(link);
    }

    etiquetas.appendChild(
      passo.dono === "voce"
        ? elemento("span", "etiqueta etiqueta-voce", "depende de você")
        : elemento("span", "etiqueta", "eu cuido")
    );
    corpo.appendChild(etiquetas);
    item.appendChild(corpo);

    /* Só os objetivos escritos pelo dono podem ser apagados. */
    if (passo.meu) {
      var apagar = elemento("button", "apagar", "×");
      apagar.type = "button";
      apagar.setAttribute("aria-label", "Apagar: " + passo.titulo);
      apagar.addEventListener("click", function () {
        guardado.meus = guardado.meus.filter(function (meu) {
          return meu.id !== passo.id;
        });
        gravar();
        focoPendente = "novo";
        desenhar();
      });
      item.appendChild(apagar);
    }

    return item;
  }

  /* ------------------------------------------------------------------
     A capa
     ------------------------------------------------------------------ */

  function capaAberta() {
    return window.location.hash === "#objetivos";
  }

  function montarCapa(miolo) {
    var capa = (dados && dados.capa) ? dados.capa : {};

    /* A capa abre limpa: só o título e um botão. As informações aparecem
       depois do clique. Quem manda é o fim do endereço: com "#objetivos"
       a capa está aberta, sem ele está fechada. Assim o botão Voltar do
       navegador fecha de novo, e as frentes voltam direto para a capa
       aberta. */
    var aberta = capaAberta();
    document.body.classList.toggle("capa-fechada", !aberta);

    if (!aberta) {
      var entrada = elemento("section", "entrada");
      entrada.appendChild(elemento("h1", null, capa.titulo || "Studio Miura objetivos"));
      var entrar = elemento("a", "entrar", capa.botao || "Objetivos");
      entrar.href = "#objetivos";
      entrar.setAttribute("data-foco", "entrar");
      entrada.appendChild(entrar);
      miolo.appendChild(entrada);
      return;
    }

    var fechar = elemento("a", "voltar", "← Fechar");
    fechar.href = "#";
    fechar.setAttribute("data-foco", "fechar");
    fechar.addEventListener("click", function (evento) {
      /* Tira o "#objetivos" do endereço sem deixar um "#" solto. */
      evento.preventDefault();
      focoPendente = "entrar";
      if (window.history && window.history.pushState) {
        window.history.pushState(null, "", window.location.pathname + window.location.search);
        desenhar();
      } else {
        window.location.hash = "";
      }
    });
    miolo.appendChild(fechar);

    var abertura = elemento("header", "abertura");
    abertura.appendChild(elemento("h1", null, capa.titulo || "Studio Miura objetivos"));
    if (capa.abertura) { abertura.appendChild(elemento("p", null, capa.abertura)); }
    miolo.appendChild(abertura);

    /* Progresso geral. */
    var tudo = todosPassos().map(function (par) { return par.passo; });
    var conta = contar(tudo);
    var porcento = conta.total > 0 ? Math.round((conta.feito / conta.total) * 100) : 0;

    var geral = elemento("section", "geral");
    geral.setAttribute("aria-label", "Progresso geral");
    geral.appendChild(elemento("p", "geral-numero", porcento + "%"));
    geral.appendChild(elemento(
      "p",
      "geral-conta",
      conta.feito + " de " + conta.total + " passos prontos · " +
      conta.seus + " dependem de você · " +
      conta.fazendo + " em andamento"
    ));
    var barra = elemento("div", "barra-progresso");
    var cheio = elemento("span");
    cheio.style.width = porcento + "%";
    barra.appendChild(cheio);
    geral.appendChild(barra);
    miolo.appendChild(geral);

    /* Depende de você: os três primeiros que são dele e não estão feitos. */
    var seus = todosPassos().filter(function (par) {
      return par.passo.dono === "voce" && estadoDe(par.passo) !== "feito";
    }).slice(0, 3);

    var bloco = elemento("section", "bloco");
    var titulo = elemento("h2", "bloco-titulo");
    titulo.appendChild(document.createTextNode("Depende de você"));
    if (conta.seus > 0) {
      titulo.appendChild(elemento("span", "contagem", conta.seus + " no total"));
    }
    bloco.appendChild(titulo);

    if (seus.length === 0) {
      bloco.appendChild(elemento("p", "vazio", "Nada depende de você agora."));
    } else {
      var lista = elemento("ul", "passos");
      seus.forEach(function (par) {
        lista.appendChild(linhaPasso(par.passo, par.frente, { mostrarFrente: true }));
      });
      bloco.appendChild(lista);
    }
    miolo.appendChild(bloco);

    /* Um cartão por frente. */
    var cartoes = elemento("section", "cartoes");
    cartoes.setAttribute("aria-label", "As frentes");
    frentes().forEach(function (frente) {
      cartoes.appendChild(cartaoDeFrente(frente));
    });
    miolo.appendChild(cartoes);
  }

  function cartaoDeFrente(frente) {
    var passos = passosDe(frente);
    var conta = contar(passos);
    var daRotina = frente.tipo === "rotina" && window.ROTINA_TELA;
    if (daRotina) { conta = window.ROTINA_TELA.contagem(); }
    var daLista = frente.tipo === "pendencias" && window.PENDENCIAS_TELA;
    if (daLista) { conta = window.PENDENCIAS_TELA.contagem(); }
    var doCronograma = frente.tipo === "cronograma" && window.CRONOGRAMA_TELA;
    if (doCronograma) { conta = window.CRONOGRAMA_TELA.contagem(); }

    var cartao = elemento("a", "cartao");
    cartao.href = frente.pagina;

    cartao.appendChild(anel(conta.feito, conta.total));

    var corpo = elemento("div", "cartao-corpo");
    corpo.appendChild(elemento("h3", null, frente.titulo));
    if (frente.nota) { corpo.appendChild(elemento("p", "cartao-nota", frente.nota)); }

    var proximo = null;
    for (var i = 0; i < passos.length; i++) {
      if (estadoDe(passos[i]) !== "feito") { proximo = passos[i]; break; }
    }

    var destaque = elemento("p", "cartao-proximo");
    if (daRotina) {
      destaque.appendChild(elemento("span", "rotulo", "Hoje"));
      destaque.appendChild(document.createTextNode(conta.feito + " de " + conta.total + " do dia feitos"));
    } else if (daLista) {
      destaque.appendChild(elemento("span", "rotulo", "Esperando você"));
      destaque.appendChild(document.createTextNode(conta.abertos === 0 ? "Nada esperando você agora" : conta.abertos + (conta.abertos === 1 ? " item" : " itens")));
    } else if (doCronograma) {
      destaque.appendChild(elemento("span", "rotulo", "Postado"));
      destaque.appendChild(document.createTextNode(conta.feito + " de " + conta.total + " peças"));
    } else if (proximo) {
      destaque.appendChild(elemento("span", "rotulo", "Próximo passo"));
      destaque.appendChild(document.createTextNode(proximo.titulo));
    } else if (conta.total === 0) {
      destaque.appendChild(elemento("span", "rotulo", "Vazio"));
      destaque.appendChild(document.createTextNode("Nenhum objetivo escrito ainda"));
    } else {
      destaque.appendChild(elemento("span", "rotulo", "Pronto"));
      destaque.appendChild(document.createTextNode("Tudo desta frente está feito"));
    }
    corpo.appendChild(destaque);
    corpo.appendChild(elemento("p", "cartao-abrir", "Abrir →"));

    cartao.appendChild(corpo);
    return cartao;
  }

  /* ------------------------------------------------------------------
     A página de uma frente
     ------------------------------------------------------------------ */

  /* Os filtros. "Depende de você" mostra os que são dele e ainda não
     estão feitos, igual ao bloco da capa. */
  var FILTROS = [
    { chave: "tudo", nome: "Tudo", cabe: function () { return true; } },
    { chave: "voce", nome: "Depende de você", cabe: function (p) { return p.dono === "voce" && estadoDe(p) !== "feito"; } },
    { chave: "fazendo", nome: "Fazendo", cabe: function (p) { return estadoDe(p) === "fazendo"; } },
    { chave: "afazer", nome: "A fazer", cabe: function (p) { return estadoDe(p) === "afazer"; } },
    { chave: "feito", nome: "Feito", cabe: function (p) { return estadoDe(p) === "feito"; } }
  ];

  function montarFrente(miolo, frente) {
    var voltar = elemento("a", "voltar", "← Início");
    voltar.href = "index.html#objetivos";
    miolo.appendChild(voltar);

    var abertura = elemento("header", "abertura");
    abertura.appendChild(elemento("h1", null, frente.titulo));
    if (frente.nota) { abertura.appendChild(elemento("p", null, frente.nota)); }
    miolo.appendChild(abertura);

    var passos = passosDe(frente);
    var conta = contar(passos);

    var linha = elemento("div", "anel-linha");
    linha.appendChild(anel(conta.feito, conta.total, true));
    linha.appendChild(elemento(
      "p",
      "geral-conta",
      conta.feito + " de " + conta.total + " passos prontos · " +
      conta.seus + " dependem de você · " +
      conta.fazendo + " em andamento"
    ));
    miolo.appendChild(linha);

    /* Os filtros, cada um com a sua contagem. */
    var barraFiltros = elemento("div", "filtros");
    barraFiltros.setAttribute("role", "group");
    barraFiltros.setAttribute("aria-label", "Filtrar os passos");
    FILTROS.forEach(function (filtro) {
      var quantos = passos.filter(filtro.cabe).length;
      var botao = elemento("button", "filtro");
      botao.type = "button";
      botao.setAttribute("data-foco", "filtro:" + filtro.chave);
      botao.setAttribute("aria-pressed", filtro.chave === filtroAtual ? "true" : "false");
      botao.appendChild(document.createTextNode(filtro.nome + " "));
      botao.appendChild(elemento("span", "contagem", String(quantos)));
      botao.addEventListener("click", function () {
        filtroAtual = filtro.chave;
        focoPendente = "filtro:" + filtro.chave;
        desenhar();
      });
      barraFiltros.appendChild(botao);
    });
    miolo.appendChild(barraFiltros);

    var escolhido = FILTROS.filter(function (f) { return f.chave === filtroAtual; })[0] || FILTROS[0];
    var mostrados = passos.filter(escolhido.cabe);

    if (mostrados.length === 0) {
      miolo.appendChild(elemento("p", "vazio", "Nenhum passo neste filtro."));
    } else {
      var lista = elemento("ul", "passos");
      mostrados.forEach(function (passo) {
        lista.appendChild(linhaPasso(passo, frente, {}));
      });
      miolo.appendChild(lista);
    }
  }

  /* ------------------------------------------------------------------
     A minha lista
     ------------------------------------------------------------------ */

  function montarMinhaLista(miolo, frente) {
    var voltar = elemento("a", "voltar", "← Início");
    voltar.href = "index.html#objetivos";
    miolo.appendChild(voltar);

    var abertura = elemento("header", "abertura");
    abertura.appendChild(elemento("h1", null, frente.titulo));
    if (frente.nota) { abertura.appendChild(elemento("p", null, frente.nota)); }
    miolo.appendChild(abertura);

    var forma = elemento("form", "forma-novo");
    var campo = elemento("input");
    campo.type = "text";
    campo.id = "campo-novo";
    campo.setAttribute("data-foco", "novo");
    campo.setAttribute("placeholder", "O que você quer resolver?");
    campo.setAttribute("aria-label", "Escreva um objetivo novo");
    campo.setAttribute("maxlength", "200");
    campo.setAttribute("autocomplete", "off");

    var enviar = elemento("button", "botao", "Adicionar");
    enviar.type = "submit";

    forma.appendChild(campo);
    forma.appendChild(enviar);
    forma.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var titulo = campo.value.trim();
      if (!titulo) { return; }
      guardado.meus.push({
        id: novoId(),
        titulo: titulo,
        estado: "afazer",
        em: new Date().toISOString()
      });
      gravar();
      campo.value = "";
      focoPendente = "novo";
      desenhar();
    });
    miolo.appendChild(forma);

    var passos = passosDe(frente);
    if (passos.length === 0) {
      miolo.appendChild(elemento("p", "vazio", "A sua lista está vazia. Escreva o primeiro objetivo aí em cima."));
      return;
    }

    var conta = contar(passos);
    var linha = elemento("div", "anel-linha");
    linha.appendChild(anel(conta.feito, conta.total, true));
    linha.appendChild(elemento("p", "geral-conta", conta.feito + " de " + conta.total + " prontos"));
    miolo.appendChild(linha);

    var lista = elemento("ul", "passos");
    passos.forEach(function (passo) {
      lista.appendChild(linhaPasso(passo, frente, {}));
    });
    miolo.appendChild(lista);
  }

  /* Um id só para os objetivos escritos pelo dono, para não se confundir
     com os ids do arquivo de dados. */
  function novoId() {
    return "meu-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 100000).toString(36);
  }

  /* ------------------------------------------------------------------
     Desenhar a página
     ------------------------------------------------------------------ */

  function desenhar() {
    var miolo = document.getElementById("conteudo");
    if (!miolo) { return; }

    /* Guarda o que o dono já tinha escrito no campo, para não perder o
       texto quando a tela é redesenhada. */
    var antigo = document.getElementById("campo-novo");
    var textoDigitado = antigo ? antigo.value : "";

    miolo.textContent = "";

    var pagina = document.body.getAttribute("data-pagina");

    if (pagina === "index") {
      montarCapa(miolo);
    } else {
      var frente = acharFrente(pagina);
      if (!frente) {
        miolo.appendChild(elemento("p", "vazio", "Esta página aponta para uma frente que não existe em dados/objetivos.js."));
        return;
      }
      if (frente.tipo === "rotina") {
        /* A rotina tem tela própria, em assets/rotina.js. */
        if (window.ROTINA_TELA) {
          window.ROTINA_TELA.montar(miolo, frente, { elemento: elemento, anel: anel, redesenhar: desenhar });
        } else {
          miolo.appendChild(elemento("p", "aviso", "Não consegui carregar a tela da rotina (assets/rotina.js)."));
        }
      } else if (frente.tipo === "pendencias") {
        /* O que precisa ser feito tem tela própria, em assets/pendencias.js. */
        if (window.PENDENCIAS_TELA) {
          window.PENDENCIAS_TELA.montar(miolo, frente, { elemento: elemento, redesenhar: desenhar });
        } else {
          miolo.appendChild(elemento("p", "aviso", "Não consegui carregar a tela do que precisa ser feito (assets/pendencias.js)."));
        }
      } else if (frente.tipo === "cronograma") {
        /* O cronograma de postagens tem tela própria, em assets/cronograma.js. */
        if (window.CRONOGRAMA_TELA) {
          window.CRONOGRAMA_TELA.montar(miolo, frente, { elemento: elemento, anel: anel, redesenhar: desenhar });
        } else {
          miolo.appendChild(elemento("p", "aviso", "Não consegui carregar a tela do cronograma (assets/cronograma.js)."));
        }
      } else if (frente.tipo === "minha") {
        montarMinhaLista(miolo, frente);
      } else {
        montarFrente(miolo, frente);
      }
    }

    /* A linha discreta, uma vez por página, porque o dono precisa saber. */
    if (!(pagina === "index" && !capaAberta())) {
      miolo.appendChild(elemento("p", "nota-aparelho", "As marcações ficam guardadas neste aparelho."));
    }

    /* O aviso de que o aparelho nao deixou guardar, uma vez por pagina. */
    if (falhouGuardar) {
      var aviso = elemento("p", "aviso", "Não consegui guardar a marcação neste aparelho. As mudanças valem só enquanto a página estiver aberta.");
      aviso.setAttribute("role", "status");
      miolo.insertBefore(aviso, miolo.firstChild);
    }

    var campo = document.getElementById("campo-novo");
    if (campo && textoDigitado) { campo.value = textoDigitado; }

    /* Devolve o foco do teclado para onde ele estava. */
    if (focoPendente) {
      var alvo = miolo.querySelector('[data-foco="' + focoPendente + '"]');
      /* O que tinha o foco pode ter sumido: um passo marcado como feito sai
         do bloco da capa. Nesse caso o foco vai para o primeiro circulo que
         sobrou, para quem usa teclado nao voltar ao topo da pagina. */
      if (!alvo) { alvo = miolo.querySelector(".circulo"); }
      if (alvo) { alvo.focus(); }
      focoPendente = null;
    }
  }

  /* Marca no menu a página em que estamos. O menu é escrito à mão em cada
     arquivo .html para o site funcionar e ser conferido sem depender do JS. */
  function marcarMenu() {
    var pagina = document.body.getAttribute("data-pagina");
    var alvo = pagina === "index" ? "index.html" : null;
    if (!alvo) {
      var frente = acharFrente(pagina);
      if (frente) { alvo = frente.pagina; }
    }
    if (!alvo) { return; }
    var links = document.querySelectorAll(".menu a, .marca");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href");
      if (href === alvo && links[i].className.indexOf("marca") < 0) {
        links[i].setAttribute("aria-current", "page");
      } else {
        links[i].removeAttribute("aria-current");
      }
    }
  }

  /* O vídeo de fundo. É só jogar o arquivo na pasta "video" com o nome
     fundo.mp4 (ou fundo.webm). Se não houver arquivo, ou se o aparelho pediu
     menos movimento, não acontece nada e fica o campo desenhado do CSS. */
  function ligarVideoDeFundo() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }

    var video = document.createElement("video");
    video.className = "fundo-video";
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("aria-hidden", "true");
    video.setAttribute("tabindex", "-1");

    var arquivos = [
      { caminho: "video/fundo.mp4", tipo: "video/mp4" },
      { caminho: "video/fundo.webm", tipo: "video/webm" }
    ];
    var ultima = null;
    arquivos.forEach(function (arquivo) {
      var fonte = document.createElement("source");
      fonte.src = arquivo.caminho;
      fonte.type = arquivo.tipo;
      video.appendChild(fonte);
      ultima = fonte;
    });

    /* Nenhum dos arquivos abriu: tira o vídeo e fica o campo desenhado. */
    ultima.addEventListener("error", function () {
      if (video.parentNode) { video.parentNode.removeChild(video); }
    });

    /* Só aparece quando já tem imagem, para não piscar preto. */
    video.style.opacity = "0";
    video.style.transition = "opacity .6s ease";
    video.addEventListener("playing", function () { video.style.opacity = "1"; });

    document.body.insertBefore(video, document.body.firstChild);
  }

  function comecar() {
    ligarVideoDeFundo();
    if (!dados || !Array.isArray(dados.frentes)) {
      var miolo = document.getElementById("conteudo");
      if (miolo) {
        miolo.appendChild(elemento("p", "aviso", "Não consegui ler dados/objetivos.js. Confira o arquivo: pode ter ficado uma vírgula ou uma chave fora do lugar."));
      }
      return;
    }
    marcarMenu();
    desenhar();
    window.addEventListener("hashchange", function () {
      if (document.body.getAttribute("data-pagina") !== "index") { return; }
      focoPendente = capaAberta() ? "fechar" : "entrar";
      desenhar();
    });
    window.addEventListener("popstate", function () {
      if (document.body.getAttribute("data-pagina") === "index") { desenhar(); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", comecar);
  } else {
    comecar();
  }

}());
