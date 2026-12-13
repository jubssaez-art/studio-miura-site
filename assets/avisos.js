/* ==========================================================================
   Studio Miura objetivos - os avisos da rotina
   Na hora de cada item da rotina (dados/rotina.js), de segunda a sexta, o
   aparelho mostra uma notificação, a menos que o item já esteja marcado
   como feito. Funciona no celular e no computador, depois que você permite.

   Limite que nenhum site consegue contornar: o aviso só sai enquanto o site
   estiver aberto (no computador, basta deixar numa aba). Para tocar com
   tudo fechado, use o calendário (rotina.ics), que tem alarme em cada item.

   A página da rotina mostra o painel "Lembretes" com os botões. O vigia
   roda em todas as páginas.
   ========================================================================== */
(function () {
  "use strict";

  var LIGADO = "miura.avisos.ligado";
  var AVISADOS = "miura.avisos.feitos";
  var MARCAS = "studio-miura-rotina-v1";
  var JANELA = 10;   /* minutos depois do horário em que o aviso ainda sai */

  var rotina = window.ROTINA;
  var temAviso = "Notification" in window;
  var ehIphone = /iP(hone|ad|od)/.test(navigator.userAgent) ||
                 (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var instalado = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
                  window.navigator.standalone === true;
  var registro = null;

  function ler(chave) { try { return window.localStorage.getItem(chave); } catch (e) { return null; } }
  function gravar(chave, valor) { try { window.localStorage.setItem(chave, valor); } catch (e) { /* tanto faz */ } }

  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function chaveDia(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }
  function minutos(hora) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hora || ""));
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }
  /* O mesmo apelido que a tela da rotina usa para guardar o que foi feito. */
  function idHorario(item, i) { return "h-" + String(item.hora || "").replace(/[^0-9]/g, "") + "-" + i; }

  function horarios() { return (rotina && Array.isArray(rotina.rotina_dia_util)) ? rotina.rotina_dia_util : []; }

  function ligado() { return ler(LIGADO) === "1" && temAviso && Notification.permission === "granted"; }

  /* --- O ajudante (service worker) --------------------------------------- */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(function (r) { registro = r; }).catch(function () { registro = null; });
  }

  function mostrar(titulo, texto, etiqueta) {
    var opcoes = { body: texto, tag: etiqueta, icon: "assets/icone-192.png", badge: "assets/icone-192.png", renotify: true };
    if (registro && registro.showNotification) {
      return registro.showNotification(titulo, opcoes);
    }
    try { new Notification(titulo, opcoes); } catch (e) { /* o Android só aceita pelo ajudante */ }
    return Promise.resolve();
  }

  /* --- O vigia ----------------------------------------------------------- */
  function vigiar() {
    if (!ligado()) { return; }
    var agora = new Date();
    var dia = agora.getDay();
    if (dia === 0 || dia === 6) { return; }   /* a rotina hora a hora é de segunda a sexta */
    var hoje = chaveDia(agora);
    var m = agora.getHours() * 60 + agora.getMinutes();

    var marcas = {};
    try { marcas = JSON.parse(ler(MARCAS) || "{}") || {}; } catch (e) { marcas = {}; }
    var feitos = (marcas.dia === hoje && marcas.feitos) ? marcas.feitos : {};

    var avisados = {};
    try { avisados = JSON.parse(ler(AVISADOS) || "{}") || {}; } catch (e) { avisados = {}; }
    if (avisados.dia !== hoje) { avisados = { dia: hoje, ids: {} }; }

    horarios().forEach(function (item, i) {
      var h = minutos(item.hora);
      var id = idHorario(item, i);
      if (h === null || m < h || m >= h + JANELA) { return; }
      if (feitos[id] || avisados.ids[id]) { return; }
      avisados.ids[id] = true;
      var texto = item.detalhe || (item.fixo ? "Horário fixo." : "Hora de começar.");
      mostrar(item.hora + " · " + item.titulo, texto, id);
    });
    gravar(AVISADOS, JSON.stringify(avisados));
  }

  window.setInterval(vigiar, 20000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { vigiar(); } });
  window.setTimeout(vigiar, 1500);

  /* --- O painel "Lembretes", na página da rotina ------------------------- */
  function painel(el, aoMudar) {
    var caixa = el("section", "lembretes");
    caixa.appendChild(el("h2", "bloco-titulo", "Lembretes"));

    var situacao = el("p", "lembretes-situacao");
    var botoes = el("div", "lembretes-botoes");
    caixa.appendChild(situacao);
    caixa.appendChild(botoes);

    function botao(texto, classe, acao) {
      var b = el("button", classe, texto);
      b.type = "button";
      b.addEventListener("click", acao);
      botoes.appendChild(b);
      return b;
    }

    if (!temAviso) {
      situacao.textContent = ehIphone && !instalado
        ? "No iPhone, os avisos só funcionam com o site na tela de início: toque em Compartilhar → Adicionar à Tela de Início, abra por lá e volte aqui."
        : "Este navegador não mostra avisos. Use o calendário abaixo.";
    } else if (Notification.permission === "denied") {
      situacao.textContent = "Os avisos estão bloqueados neste navegador. Para liberar: toque no cadeado ao lado do endereço (ou em Configurações do site) → Notificações → Permitir.";
    } else if (ligado()) {
      situacao.textContent = "Avisos ligados neste aparelho. Na hora de cada item da rotina, de segunda a sexta, chega uma notificação, a não ser que você já tenha marcado o item. Funciona com o site aberto; no computador, basta deixar numa aba.";
      botao("Testar agora", "botao", function () {
        mostrar("Studio Miura · teste", "Assim chegam os avisos da rotina.", "teste");
      });
      botao("Desligar avisos", "filtro", function () { gravar(LIGADO, "0"); aoMudar(); });
    } else {
      situacao.textContent = "Receba uma notificação na hora de cada item da rotina, neste aparelho.";
      botao("Ativar avisos", "botao", function () {
        Notification.requestPermission().then(function (resposta) {
          if (resposta === "granted") {
            gravar(LIGADO, "1");
            mostrar("Avisos ligados", "Os avisos da rotina vão chegar na hora de cada item.", "ligou");
          }
          aoMudar();
        });
      });
    }

    var cal = el("div", "lembretes-calendario");
    cal.appendChild(el("p", "lembretes-situacao", "Para tocar mesmo com o site fechado, ponha a rotina no calendário do aparelho: cada item vira um evento de segunda a sexta, com alarme na hora."));
    var link = el("a", "filtro", "Pôr a rotina no calendário");
    link.href = "rotina.ics";
    link.setAttribute("download", "rotina-studio-miura.ics");
    cal.appendChild(link);
    cal.appendChild(el("p", "lembretes-dica", ehIphone
      ? "No iPhone: toque, depois em Adicionar Todos."
      : "No Android: abra o arquivo com o app de calendário. Se não abrir, importe em calendar.google.com → Configurações → Importar. No computador: abra o arquivo baixado."));
    caixa.appendChild(cal);
    return caixa;
  }

  window.MIURA_AVISOS = { painel: painel, vigiar: vigiar };
}());
