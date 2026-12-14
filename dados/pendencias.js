/* ==========================================================================
   O QUE PRECISA SER FEITO
   ==========================================================================

   Este arquivo é a lista do que está aberto e esperando alguém. A página
   pendencias.html lê tudo daqui. Quem põe e tira itens desta lista é o
   chat: o botão "Já resolvi" da página só marca no aparelho, não apaga
   nada daqui.

   As mesmas regras do objetivos.js valem aqui: cada texto entre aspas
   duplas, vírgula depois de cada item, não apagar chaves nem colchetes,
   e nada de aspas duplas dentro do texto.

   O QUE CADA CAMPO QUER DIZER
   - "id"      apelido curto, sem espaço e sem acento. NÃO TROQUE o id de um
               item que já existe: é por ele que o aparelho lembra o que foi
               marcado como resolvido.
   - "titulo"  o que precisa ser feito, como aparece grande na tela.
   - "resumo"  uma linha só, explicando o que falta.
   - "estado"  em que pé está:
                 "precisa-de-voce"  parado esperando você decidir ou fazer
                 "andando"          alguém já está fazendo
                 "esperando"        parado esperando outra pessoa ou prazo
                 "feito"            pronto (aparece recolhido, no fim)
   - "quem"    de quem é a vez: "voce" ou "equipe".
   - "desde"   desde quando está assim, no formato "2026-12-13".
   - "link"    opcional: um endereço para abrir. Sem link, o botão Abrir
               não aparece.

   PARA ACRESCENTAR UM ITEM
   Copie um bloco { ... } inteiro, cole depois do último (com vírgula entre
   os dois) e troque o id por um novo.

   Este projeto é público: só título e uma linha de resumo. Nada de valor
   em dinheiro, nome de cliente ou de parceira, endereço de máquina ou
   nome de arquivo de senha.
   ========================================================================== */

window.PENDENCIAS = {
  "versao": "1.0",
  "atualizado": "2026-12-13",
  "itens": [
    {
      "id": "reset-sistema",
      "titulo": "Decidir até onde vai o reset do sistema interno",
      "resumo": "O backup já foi feito e nada foi apagado. Falta você dizer o que o reset apaga e como as salas viram objetivos.",
      "estado": "precisa-de-voce",
      "quem": "voce",
      "desde": "2026-12-13"
    },
    {
      "id": "estilo-novo",
      "titulo": "Levar o estilo novo do site para o ar",
      "resumo": "O estilo novo, com tema claro e escuro, está pronto e separado. Falta você dizer se publica.",
      "estado": "precisa-de-voce",
      "quem": "voce",
      "desde": "2026-12-13"
    },
    {
      "id": "lembrete-9h",
      "titulo": "Lembrete diário das 9h",
      "resumo": "Quer ser cutucado todo dia às 9h com a lista do dia? Se sim, eu crio.",
      "estado": "precisa-de-voce",
      "quem": "voce",
      "desde": "2026-12-13"
    },
    {
      "id": "proposta-prazo",
      "titulo": "A proposta venceu em 13/12/2026",
      "resumo": "Os links estão no ar, mas o prazo acabou. Falta decidir: renovar, cobrar resposta ou encerrar.",
      "estado": "precisa-de-voce",
      "quem": "voce",
      "desde": "2026-12-13"
    },
    {
      "id": "verba-divulgacao",
      "titulo": "Confirmar o formato da campanha de divulgação",
      "resumo": "A análise está pronta e o painel já está preenchido. Falta você confirmar o formato.",
      "estado": "precisa-de-voce",
      "quem": "voce",
      "desde": "2026-12-13"
    }
  ]
};
