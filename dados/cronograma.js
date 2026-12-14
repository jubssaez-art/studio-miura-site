/* ==========================================================================
   O CRONOGRAMA DE POSTAGENS
   ==========================================================================

   O conteúdo da página cronograma.html. A página lê tudo daqui: os 27 dias,
   a grade da semana, os roteiros de story e de reels, as regras, a captação
   e o que olhar no domingo.

   As mesmas regras do objetivos.js valem aqui: cada texto entre aspas
   duplas, vírgula depois de cada item, não apagar chaves nem colchetes.

   O QUE CADA CAMPO DE UM DIA QUER DIZER
   - "data"     o dia, no formato "2026-12-15". NÃO TROQUE a data de um dia
                que já existe: é por ela que o aparelho lembra o que foi
                marcado como postado.
   - "dia"      o dia da semana, por extenso.
   - "semana"   1 a 4: em que semana do cronograma o dia cai.
   - "peca"     o formato: Reels, Carrossel, Foto, Oferta, Só story ou
                Não posta.
   - "tema"     o assunto da peça.
   - "gancho"   a frase ou a ideia que abre a peça.
   - "roteiro"  qual roteiro usar (R1 a R10 são reels, S1 a S12 são
                stories), ou null quando não tem.

   O que está entre colchetes, como [n], [valor], [hora], [dia] e [qual], é
   lacuna de propósito: preencha na hora de postar. A página destaca.

   Este projeto é público: nada de valor em dinheiro, nome de cliente ou de
   parceira, endereço de máquina ou dado de acesso.
   ========================================================================== */

window.CRONOGRAMA = {
  "versao": "1.0",
  "atualizado": "2026-12-14",
  "cobre": {
    "de": "2026-12-15",
    "ate": "2027-01-10"
  },
  "resumo": "5 posts por semana · 3 em vídeo · story todo dia · 3 posts no grupo",
  "semanas": [
    {
      "numero": 1,
      "titulo": "Semana 1",
      "resumo": "última semana cheia antes do Natal"
    },
    {
      "numero": 2,
      "titulo": "Semana 2",
      "resumo": "semana do Natal, o volume cai, fica leve"
    },
    {
      "numero": 3,
      "titulo": "Semana 3",
      "resumo": "virada, todo mundo decidindo coisa"
    },
    {
      "numero": 4,
      "titulo": "Semana 4",
      "resumo": "janeiro é o mês da decisão"
    }
  ],
  "dias": [
    {
      "data": "2026-12-15",
      "dia": "terça",
      "semana": 1,
      "peca": "Reels",
      "tema": "Como funciona o laser, sem enrolação",
      "gancho": "Não é mágica, é física: o laser acha o pelo pela cor",
      "roteiro": "R1"
    },
    {
      "data": "2026-12-16",
      "dia": "quarta",
      "semana": 1,
      "peca": "Carrossel",
      "tema": "“Dói?” — e a verdade sobre isso",
      "gancho": "Dói menos que a cera. Quem já fez as duas sabe",
      "roteiro": "R2"
    },
    {
      "data": "2026-12-17",
      "dia": "quinta",
      "semana": 1,
      "peca": "Reels",
      "tema": "Axila: 4 sessões, o que muda de verdade",
      "gancho": "Sessão 1 do lado da 4, com a data em cada",
      "roteiro": "R3"
    },
    {
      "data": "2026-12-18",
      "dia": "sexta",
      "semana": 1,
      "peca": "Oferta",
      "tema": "Chegar no Natal sem se preocupar com isso",
      "gancho": "Amanhã tem [n] horários",
      "roteiro": null
    },
    {
      "data": "2026-12-19",
      "dia": "sábado",
      "semana": 1,
      "peca": "Reels",
      "tema": "O sábado do estúdio em 30 segundos",
      "gancho": "Corte rápido, música, sem falar",
      "roteiro": "R10"
    },
    {
      "data": "2026-12-20",
      "dia": "domingo",
      "semana": 1,
      "peca": "Foto",
      "tema": "Por que eu escolhi trabalhar com isso",
      "gancho": "Pessoal, sem venda nenhuma",
      "roteiro": null
    },
    {
      "data": "2026-12-21",
      "dia": "segunda",
      "semana": 2,
      "peca": "Foto",
      "tema": "Horários que ainda abrem antes do Natal",
      "gancho": "Prova e agenda juntas",
      "roteiro": null
    },
    {
      "data": "2026-12-22",
      "dia": "terça",
      "semana": 2,
      "peca": "Reels",
      "tema": "Sobrancelha antes da ceia, 40 minutos",
      "gancho": "Dá tempo",
      "roteiro": "R9"
    },
    {
      "data": "2026-12-23",
      "dia": "quarta",
      "semana": 2,
      "peca": "Carrossel",
      "tema": "Presente que não é bobagem: vale-presente",
      "gancho": "Só publicar se o vale existir. Se não, pula o dia",
      "roteiro": null
    },
    {
      "data": "2026-12-24",
      "dia": "quinta",
      "semana": 2,
      "peca": "Só story",
      "tema": "Boa véspera, estúdio fechado",
      "gancho": "Sem venda nenhuma",
      "roteiro": "S11"
    },
    {
      "data": "2026-12-25",
      "dia": "sexta",
      "semana": 2,
      "peca": "Não posta",
      "tema": "Natal",
      "gancho": "—",
      "roteiro": null
    },
    {
      "data": "2026-12-26",
      "dia": "sábado",
      "semana": 2,
      "peca": "Reels",
      "tema": "Primeira coisa de 2027: começar o tratamento",
      "gancho": "Quem começa em janeiro chega no carnaval com 2 sessões",
      "roteiro": "R8"
    },
    {
      "data": "2026-12-27",
      "dia": "domingo",
      "semana": 2,
      "peca": "Foto",
      "tema": "A conta da cera em um ano",
      "gancho": "Soma mês a mês na tela e compara com o pacote",
      "roteiro": "R4"
    },
    {
      "data": "2026-12-28",
      "dia": "segunda",
      "semana": 3,
      "peca": "Foto",
      "tema": "O resultado de quem começou em 2026",
      "gancho": "Prova do ano inteiro",
      "roteiro": null
    },
    {
      "data": "2026-12-29",
      "dia": "terça",
      "semana": 3,
      "peca": "Reels",
      "tema": "Quantas sessões você vai precisar (depende)",
      "gancho": "Quem te prometeu definitivo em 3 sessões mentiu",
      "roteiro": "R8"
    },
    {
      "data": "2026-12-30",
      "dia": "quarta",
      "semana": 3,
      "peca": "Carrossel",
      "tema": "Pele morena pode fazer laser?",
      "gancho": "Derruba a objeção que mais trava",
      "roteiro": "R6"
    },
    {
      "data": "2026-12-31",
      "dia": "quinta",
      "semana": 3,
      "peca": "Só story",
      "tema": "Boa virada",
      "gancho": "Leve",
      "roteiro": "S11"
    },
    {
      "data": "2027-01-01",
      "dia": "sexta",
      "semana": 3,
      "peca": "Foto",
      "tema": "O que eu quero para o estúdio em 2027",
      "gancho": "Pessoal",
      "roteiro": null
    },
    {
      "data": "2027-01-02",
      "dia": "sábado",
      "semana": 3,
      "peca": "Reels",
      "tema": "Agenda de janeiro aberta",
      "gancho": "O primeiro empurrão do ano",
      "roteiro": "R10"
    },
    {
      "data": "2027-01-03",
      "dia": "domingo",
      "semana": 3,
      "peca": "Foto",
      "tema": "Homem também faz, e quase ninguém fala disso",
      "gancho": "Nuca, costas, barba",
      "roteiro": "R7"
    },
    {
      "data": "2027-01-04",
      "dia": "segunda",
      "semana": 4,
      "peca": "Foto",
      "tema": "Começou o ano, começa o tratamento",
      "gancho": "Agenda",
      "roteiro": null
    },
    {
      "data": "2027-01-05",
      "dia": "terça",
      "semana": 4,
      "peca": "Reels",
      "tema": "Carnaval é 9 de fevereiro. Dá para fazer quantas?",
      "gancho": "A conta honesta: duas",
      "roteiro": "R3"
    },
    {
      "data": "2027-01-06",
      "dia": "quarta",
      "semana": 4,
      "peca": "Carrossel",
      "tema": "Encravado: por que volta sempre",
      "gancho": "A dor mais comum de todas",
      "roteiro": "R5"
    },
    {
      "data": "2027-01-07",
      "dia": "quinta",
      "semana": 4,
      "peca": "Reels",
      "tema": "Duas áreas na mesma vinda",
      "gancho": "Combo e tempo de cadeira",
      "roteiro": "R9"
    },
    {
      "data": "2027-01-08",
      "dia": "sexta",
      "semana": 4,
      "peca": "Oferta",
      "tema": "Pacote de janeiro",
      "gancho": "Só com o [valor] que você confirmar",
      "roteiro": null
    },
    {
      "data": "2027-01-09",
      "dia": "sábado",
      "semana": 4,
      "peca": "Reels",
      "tema": "Sábado cheio, de novo",
      "gancho": "Prova social por volume",
      "roteiro": "R10"
    },
    {
      "data": "2027-01-10",
      "dia": "domingo",
      "semana": 4,
      "peca": "Foto",
      "tema": "Caixinha: o que você quer saber sobre laser",
      "gancho": "Alimenta a semana seguinte",
      "roteiro": "S8"
    }
  ],
  "depois": "Quando os 27 dias acabarem, a grade continua igual — só entram temas novos. Não mude dia nem horário: o ganho vem da repetição.",
  "grade": [
    {
      "dia": "Segunda",
      "feed": "Foto 11h30 — abre a semana com resultado de cliente",
      "stories": "Agenda da semana · processo de um atendimento · enquete",
      "extra": "Grupo 20h"
    },
    {
      "dia": "Terça",
      "feed": "Reels 19h30 — técnico, como funciona de verdade",
      "stories": "Chegando · regulagem da ponteira · dúvida do direct",
      "extra": "—"
    },
    {
      "dia": "Quarta",
      "feed": "Carrossel 11h30 — derruba uma objeção",
      "stories": "Café e o primeiro horário · antes e depois · caixinha",
      "extra": "Grupo 7h30"
    },
    {
      "dia": "Quinta",
      "feed": "Reels 19h30 — antes e depois com a conta junto",
      "stories": "Quantas pessoas passam hoje · bastidor · vaga de amanhã",
      "extra": "Status se abrir buraco"
    },
    {
      "dia": "Sexta",
      "feed": "Oferta 11h30 — combo para quem vem no sábado",
      "stories": "O que sobrou · cliente saindo · quantos restam amanhã",
      "extra": "Grupo 20h"
    },
    {
      "dia": "Sábado",
      "feed": "Reels 9h30 — o dia cheio em corte rápido",
      "stories": "Abrindo · três atendimentos · resultado final",
      "extra": "—"
    },
    {
      "dia": "Domingo",
      "feed": "Foto 19h — leve, autoridade ou bastidor seu",
      "stories": "Planejamento da semana · abre a agenda da próxima",
      "extra": "De manhã não posta"
    }
  ],
  "conta_semana": [
    {
      "numero": "5",
      "texto": "posts no feed"
    },
    {
      "numero": "3",
      "texto": "deles em vídeo"
    },
    {
      "numero": "19",
      "texto": "stories"
    },
    {
      "numero": "3",
      "texto": "no grupo"
    }
  ],
  "horarios": [
    {
      "nome": "Story manhã",
      "hora": "8h — 9h",
      "porque": "celular antes do trabalho"
    },
    {
      "nome": "Story meio",
      "hora": "12h — 13h",
      "porque": "almoço, pico do dia"
    },
    {
      "nome": "Story noite",
      "hora": "19h — 21h",
      "porque": "é quando se decide o dia seguinte"
    },
    {
      "nome": "Feed seg–sex",
      "hora": "11h30",
      "porque": "pega o almoço já posicionado"
    },
    {
      "nome": "Feed sábado",
      "hora": "9h30",
      "porque": "sábado é cedo ou nada"
    },
    {
      "nome": "Feed domingo",
      "hora": "19h",
      "porque": "domingo à noite se planeja a semana"
    },
    {
      "nome": "Grupo do Facebook",
      "hora": "7h30 e 20h",
      "porque": "no horário comercial o grupo está morto"
    },
    {
      "nome": "Status do WhatsApp",
      "hora": "—",
      "porque": "na hora em que o horário vagar"
    }
  ],
  "story": [
    {
      "id": "S1",
      "nome": "Abre o dia",
      "filmar": "A sala arrumada, o aparelho ligado",
      "tela": "Hoje tem [n] horários"
    },
    {
      "id": "S2",
      "nome": "Agenda da semana",
      "filmar": "O caderno ou a tela da agenda",
      "tela": "Essa semana ainda abre [dia]"
    },
    {
      "id": "S3",
      "nome": "Processo",
      "filmar": "A ponteira passando, 8 segundos",
      "tela": "Área: [qual]. Tempo: [n] minutos"
    },
    {
      "id": "S4",
      "nome": "Antes e depois",
      "filmar": "A foto do antes do lado do depois",
      "tela": "[n] sessões, [n] dias entre elas"
    },
    {
      "id": "S5",
      "nome": "Regulagem",
      "filmar": "Você ajustando o aparelho",
      "tela": "Regulo pelo tom da pele, por isso a avaliação vem antes"
    },
    {
      "id": "S6",
      "nome": "Vaga de hoje",
      "filmar": "Nada, só texto",
      "tela": "Abriu [hora]. Primeira que chamar leva"
    },
    {
      "id": "S7",
      "nome": "Enquete",
      "filmar": "Enquete de duas opções",
      "tela": "Qual você faria primeiro: axila ou virilha?"
    },
    {
      "id": "S8",
      "nome": "Caixinha",
      "filmar": "Caixinha de perguntas",
      "tela": "Pergunta o que você tem vergonha de perguntar"
    },
    {
      "id": "S9",
      "nome": "Cliente saindo",
      "filmar": "O resultado, com autorização",
      "tela": "Terceira sessão dela"
    },
    {
      "id": "S10",
      "nome": "Dúvida do direct",
      "filmar": "Print sem o nome",
      "tela": "Me perguntaram isso hoje"
    },
    {
      "id": "S11",
      "nome": "Bastidor seu",
      "filmar": "Café, trajeto, limpeza",
      "tela": "Nada de venda"
    },
    {
      "id": "S12",
      "nome": "Fecha o dia",
      "filmar": "A sala vazia, luz baixa",
      "tela": "Amanhã abre às [hora]"
    }
  ],
  "ritmo_story": "Ritmo do dia: manhã S1 ou S2 · meio S3, S4 ou S5 · noite S6, S7, S8 ou S12.",
  "reels": [
    {
      "id": "R1",
      "nome": "Não é mágica",
      "gancho": "Laser não é mágica, é física",
      "desenvolvimento": "O pelo escuro absorve a luz, o bulbo esquenta e para de produzir",
      "pedido": "Quer saber se o seu pelo responde? Manda foto no direct"
    },
    {
      "id": "R2",
      "nome": "Dói?",
      "gancho": "Todo mundo me pergunta se dói",
      "desenvolvimento": "Compara com a cera e mostra o resfriamento da ponteira",
      "pedido": "Faz um teste de uma área pequena"
    },
    {
      "id": "R3",
      "nome": "4 sessões",
      "gancho": "Essa é a sessão 1. Essa é a 4",
      "desenvolvimento": "Lado a lado, com a data em cada uma",
      "pedido": "A sua primeira abre [dia]"
    },
    {
      "id": "R4",
      "nome": "A conta da cera",
      "gancho": "Quanto você gastou de cera esse ano?",
      "desenvolvimento": "Soma mês a mês na tela e compara com o pacote",
      "pedido": "Faz a conta e me chama"
    },
    {
      "id": "R5",
      "nome": "Encravado",
      "gancho": "Se encrava e volta sempre, o problema não é a sua pele",
      "desenvolvimento": "A cera quebra o pelo, o laser tira o bulbo",
      "pedido": "Me conta qual área encrava mais"
    },
    {
      "id": "R6",
      "nome": "Pele morena",
      "gancho": "Já te disseram que você não pode fazer laser?",
      "desenvolvimento": "Tom de pele, comprimento de onda e a regulagem",
      "pedido": "Vem fazer a avaliação, é rápida"
    },
    {
      "id": "R7",
      "nome": "Homem faz",
      "gancho": "Nuca, costas e barba. E ninguém fala disso",
      "desenvolvimento": "Mostra área masculina e o tempo curto",
      "pedido": "Marca no fim do expediente"
    },
    {
      "id": "R8",
      "nome": "Quantas sessões",
      "gancho": "Quem te prometeu definitivo em 3 sessões mentiu",
      "desenvolvimento": "Depende de hormônio, cor do pelo e área",
      "pedido": "Prefiro te falar a verdade antes"
    },
    {
      "id": "R9",
      "nome": "Duas áreas",
      "gancho": "Você veio para a axila. Em 10 minutos acabou",
      "desenvolvimento": "Mostra o que mais cabe na mesma vinda",
      "pedido": "Aproveita a vinda"
    },
    {
      "id": "R10",
      "nome": "Sábado cheio",
      "gancho": "Sem fala: música e corte rápido",
      "desenvolvimento": "Cinco atendimentos em 20 segundos",
      "pedido": "Sábado lota. Marca o seu"
    }
  ],
  "arquitetura_reels": "Sempre a mesma arquitetura: 3 segundos de gancho, 15 a 25 de desenvolvimento, 5 de pedido.",
  "regras": [
    {
      "titulo": "Toda peça termina em uma ação.",
      "texto": "Chamar no WhatsApp, comentar uma palavra, responder a enquete. Post sem pedido não traz agendamento."
    },
    {
      "titulo": "Proporção 7 · 2 · 1.",
      "texto": "A cada dez peças: 7 de valor ou prova, 2 de oferta, 1 de pessoa. Oferta demais mata o alcance."
    },
    {
      "titulo": "Nunca duas ofertas seguidas.",
      "texto": "Entre uma e outra entra pelo menos uma de prova."
    },
    {
      "titulo": "Story todo dia, sem exceção.",
      "texto": "Dia sem story é dia que o algoritmo esquece você."
    },
    {
      "titulo": "Feed cinco vezes por semana.",
      "texto": "Três deles em vídeo."
    },
    {
      "titulo": "Preço só em peça de oferta.",
      "texto": "Nas outras, chama no direct. Preço em peça educativa derruba o salvamento."
    },
    {
      "titulo": "Nunca prometer definitivo.",
      "texto": "Depende de hormônio, tom de pele e cor do pelo. Quem promete cria cliente brava na terceira sessão."
    },
    {
      "titulo": "Antes e depois sempre com a conta.",
      "texto": "Quantas sessões, qual área, quanto tempo entre elas. Sem isso parece propaganda falsa."
    },
    {
      "titulo": "Tudo na vertical, 9:16.",
      "texto": "Nada gravado deitado."
    },
    {
      "titulo": "Nenhuma cliente sem autorização.",
      "texto": "Na dúvida, grava só a área, sem rosto."
    }
  ],
  "captacao": {
    "titulo": "Em todo atendimento, grave três coisas",
    "itens": [
      "10 segundos do processo",
      "a foto do antes (sempre, mesmo que nunca use)",
      "a foto do depois na mesma luz e no mesmo ângulo"
    ],
    "nota": "Numa semana de agenda cheia isso vira mais de 60 clipes. Um sábado bem gravado alimenta duas semanas. Sem isso o cronograma trava na terceira semana — é o que acontece com todo mundo que começa animado."
  },
  "metricas": {
    "itens": [
      "Quantas pessoas chamaram no WhatsApp vindas de rede social",
      "Quantas dessas marcaram",
      "Qual peça teve mais salvamento (vale mais que curtida)",
      "Quantos dias postou story — a meta é 7 de 7"
    ],
    "leitura": [
      "Chamou muito e marcou pouco: o problema está no atendimento do WhatsApp, não no post.",
      "Nem chamou: o problema é o pedido no fim da peça."
    ]
  }
};
