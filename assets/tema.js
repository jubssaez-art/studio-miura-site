/* ==========================================================================
   O TEMA: campo claro ou sala de armas
   ==========================================================================

   O site começa do jeito que o aparelho pede (claro de dia, escuro de
   noite, se o sistema estiver assim). O botão da tocha, lá no topo, troca
   na mão, e a escolha fica guardada neste aparelho.

   Este arquivo roda antes da página aparecer, de propósito: assim a tela
   já nasce no tema certo, sem piscar branco antes de escurecer.
   ========================================================================== */

(function () {
  "use strict";

  var CHAVE = "miura.tema.v1";

  function guardado() {
    try {
      var valor = window.localStorage.getItem(CHAVE);
      return valor === "claro" || valor === "escuro" ? valor : null;
    } catch (erro) {
      /* Navegador com armazenamento bloqueado: segue sem guardar. */
      return null;
    }
  }

  function guardar(tema) {
    try {
      window.localStorage.setItem(CHAVE, tema);
    } catch (erro) {
      /* Não dá para guardar: o tema vale só nesta visita. */
    }
  }

  function aplicar(tema) {
    var raiz = document.documentElement;
    if (tema === "claro") {
      raiz.setAttribute("data-theme", "light");
    } else if (tema === "escuro") {
      raiz.setAttribute("data-theme", "dark");
    } else {
      raiz.removeAttribute("data-theme");
    }
  }

  function doSistema() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "escuro"
      : "claro";
  }

  function agora() {
    return guardado() || doSistema();
  }

  /* Antes de tudo: deixa a página já no tema certo. */
  aplicar(guardado());

  function ligarBotao() {
    var botao = document.getElementById("tocha");
    if (!botao) { return; }

    function contar() {
      botao.setAttribute(
        "title",
        agora() === "escuro" ? "Acender o campo (tema claro)" : "Entrar na sala de armas (tema escuro)"
      );
    }

    botao.addEventListener("click", function () {
      var proximo = agora() === "escuro" ? "claro" : "escuro";
      guardar(proximo);
      aplicar(proximo);
      contar();
    });

    contar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ligarBotao);
  } else {
    ligarBotao();
  }
}());
