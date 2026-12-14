/* ==========================================================================
   O CONTEÚDO DO SITE
   ==========================================================================

   Este é o único arquivo que você precisa mexer para mudar o que aparece
   no site. Não é preciso saber programar: só trocar o texto entre as aspas.

   REGRAS SIMPLES
   - Cada texto fica entre aspas duplas: "assim".
   - Depois de cada item vem uma vírgula.
   - Não apague as chaves { } nem os colchetes [ ].
   - Não use aspas duplas dentro do texto. Se precisar de aspas, use 'simples'.
   - Nada de interno entra aqui: endereço de acesso, caminho de máquina ou
     senha não podem aparecer neste arquivo. Este projeto pode virar público.

   O QUE CADA CAMPO QUER DIZER
   - id       apelido curto, sem espaço e sem acento. NÃO TROQUE os ids que
              já existem: eles valem em outro painel. Só invente id novo para
              passo novo.
   - titulo   o nome da frente ou do passo, como aparece grande na tela.
   - menu     como a frente aparece na barra do topo (texto curto).
   - nota     a linha que explica a frente, logo abaixo do nome.
   - pagina   o arquivo .html daquela frente.
   - detalhe  a explicação em cinza embaixo do título do passo.
   - dono     "voce" (depende do Juliano) ou "eu" (quem cuida é a produção).
   - estado   como o passo começa para quem nunca marcou nada:
              "afazer" (não começou), "fazendo" (em andamento) ou "feito".

   PARA ACRESCENTAR UM PASSO
   Copie o bloco comentado que está no fim deste arquivo, cole dentro da
   lista "passos" da frente que você quiser e tire as barras de comentário.

   PARA CRIAR UMA FRENTE NOVA
   Além de acrescentar o bloco aqui, é preciso criar o arquivo .html dela.
   O passo a passo está no README.md.
   ========================================================================== */

window.OBJETIVOS = {

  /* O texto da capa (index.html). */
  capa: {
    titulo: "A campanha do studio",
    abertura: "Dezesseis batalhas tomam o studio inteiro. Marque as que já caíram e veja qual é a de agora."
  },

  /* As frentes, na ordem em que aparecem no menu e na capa. */
  frentes: [

    {
      /* Esta frente é diferente das outras: é a rotina do dia. O conteúdo
         dela não fica aqui, fica em dados/rotina.js. Por isso tem
         "tipo": "rotina" e a lista de passos vazia. Não apague essas linhas. */
      id: "rotina",
      titulo: "Rotina do dia",
      menu: "Rotina",
      nota: "O dia hora a hora, as metas e os checklists.",
      pagina: "rotina.html",
      tipo: "rotina",
      passos: []
    },

    {
      /* Também é diferente: a lista do que está aberto e esperando você.
         O conteúdo fica em dados/pendencias.js. Por isso tem "tipo":
         "pendencias" e a lista de passos vazia. Não apague essas linhas. */
      id: "pendencias",
      titulo: "O que precisa ser feito",
      menu: "Precisa fazer",
      nota: "O que está aberto e esperando você.",
      pagina: "pendencias.html",
      tipo: "pendencias",
      passos: []
    },

    {
      /* Também é diferente: o cronograma de postagens. O conteúdo fica em
         dados/cronograma.js. Por isso tem "tipo": "cronograma" e a lista
         de passos vazia. Não apague essas linhas. */
      id: "cronograma",
      titulo: "Cronograma de postagens",
      menu: "Cronograma",
      nota: "O que postar em cada dia, a grade da semana e os roteiros.",
      pagina: "cronograma.html",
      tipo: "cronograma",
      passos: []
    },

    {
      id: "sistemas",
      titulo: "Sistemas e acesso",
      menu: "Sistemas",
      nota: "O que te deixa trabalhar de qualquer lugar.",
      pagina: "sistemas.html",
      passos: [
        {
          id: "s-habblaud",
          titulo: "Painel do escritório na versão nova",
          detalhe: "Rodando na máquina do studio, com as alterações próprias do dono preservadas na mesclagem.",
          dono: "eu",
          estado: "feito"
        },
        {
          id: "s-tailscale",
          titulo: "Acesso remoto ao painel, com login",
          detalhe: "O painel abre de fora, só nos aparelhos autorizados.",
          dono: "eu",
          estado: "feito"
        },
        {
          id: "s-studio",
          titulo: "Pasta do studio no celular, com senha",
          detalhe: "A página de índice da pasta abre no celular, com senha na frente, e os arquivos de acesso ficam bloqueados.",
          dono: "eu",
          estado: "feito"
        },
        {
          id: "s-cli",
          titulo: "Comando de linha do studio",
          detalhe: "Ler o estado, acompanhar, mandar evento e servir a pasta. Projeto próprio, com testes.",
          dono: "eu",
          estado: "feito"
        },
        {
          id: "s-iphone",
          titulo: "Ligar o acesso remoto no iPhone",
          detalhe: "O aparelho aparece offline há semanas. Sem isso, nenhum endereço de fora abre no celular.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "s-senha",
          titulo: "Guardar a senha da pasta e me pedir para apagar o arquivo",
          detalhe: "Ela está num arquivo na máquina, só para você copiar. Eu nunca abri.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "s-autostart",
          titulo: "Decidir se o painel sobe junto com o Windows",
          detalhe: "Hoje ele depende do atalho. Em 13 de dezembro os serviços estavam fora do ar e eu subi de novo na mão.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "s-mod",
          titulo: "Rodar a instalação dos mods do painel",
          detalhe: "Sem ela, responder e mandar mensagem pelo escritório não funcionam de verdade.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "s-google",
          titulo: "Conectar o Google para eu ler a pasta de imagens",
          detalhe: "A pasta não é pública, então hoje eu não consigo entrar nela.",
          dono: "voce",
          estado: "afazer"
        }
      ]
    },

    {
      id: "conteudo",
      titulo: "Conteúdo e redes",
      menu: "Conteúdo",
      nota: "O que já está pronto esperando para ir ao ar.",
      pagina: "conteudo.html",
      passos: [
        {
          id: "c-fila",
          titulo: "Escolher o que sobe nesta semana",
          detalhe: "Tem 64 posts montados, numerados de 01 a 64.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "c-calendario",
          titulo: "Definir a frequência de postagem",
          detalhe: "Quantos por semana e em que dias. Com isso eu monto o calendário e a automação.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "c-catalogo",
          titulo: "Dizer o que falta no catálogo de cabelo",
          detalhe: "A pasta já existe. Preço, foto, descrição: diga o que está faltando.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "c-whatsapp",
          titulo: "Revisar o atendente de WhatsApp",
          detalhe: "A automação já está montada, com painel próprio. Precisa ver se as respostas estão como você quer.",
          dono: "voce",
          estado: "afazer"
        }
      ]
    },

    {
      id: "corex",
      titulo: "CoreX IA",
      menu: "CoreX IA",
      nota: "O estúdio de criação com IA em corex.art: imagem, vídeo e voz.",
      pagina: "corex.html",
      passos: [
        {
          id: "x-prioridade",
          titulo: "Dizer o que o corex.art precisa primeiro",
          detalhe: "Página de vendas, preços, portfólio ou formulário de pedido. Eu começo pelo que você apontar.",
          dono: "voce",
          estado: "afazer"
        },
        {
          id: "x-pacotes",
          titulo: "Fechar os pacotes e os preços",
          detalhe: "O que entra em cada pacote de imagem, vídeo e voz, e quanto custa.",
          dono: "voce",
          estado: "afazer"
        }
      ]
    },

    {
      id: "loja",
      titulo: "Loja física e vitrine",
      menu: "Loja",
      nota: "O que o cliente vê quando passa na frente.",
      pagina: "loja.html",
      passos: [
        {
          id: "l-vitrine",
          titulo: "Dizer o que a vitrine precisa",
          detalhe: "Já tem LEDs e criativos prontos. Diga o que vai na tela e eu organizo o material.",
          dono: "voce",
          estado: "afazer"
        }
      ]
    },

    {
      /* Esta frente é diferente das outras: ela começa vazia e os passos
         são os que o dono escreve na própria página. Por isso tem
         "tipo": "minha". Não apague essa linha. */
      id: "minha-lista",
      titulo: "Minha lista",
      menu: "Minha lista",
      nota: "Escreva aqui o que quiser. Fica guardado neste aparelho.",
      pagina: "minha-lista.html",
      tipo: "minha",
      passos: []
    }

  ]

};

/* ==========================================================================
   EXEMPLO DE PASSO NOVO

   Copie as linhas de dentro do bloco abaixo, cole dentro de "passos" da
   frente que você quiser (logo depois de uma vírgula) e tire as barras.

   {
     id: "c-reels",
     titulo: "Gravar três reels da loja",
     detalhe: "Um de vitrine, um de atendimento e um de antes e depois.",
     dono: "voce",
     estado: "afazer"
   }

   Lembre: o id precisa ser diferente de todos os outros do site. Para
   conferir se ficou tudo certo, rode no terminal: node verificar.mjs
   ========================================================================== */
