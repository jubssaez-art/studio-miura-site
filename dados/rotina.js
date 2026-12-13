/* ==========================================================================
   A ROTINA E AS METAS
   ==========================================================================

   Este arquivo é a rotina do dia: as metas diárias, os horários, o foco de
   cada dia da semana, as metas do mês, as frentes de receita, os checklists
   e as regras. A página rotina.html lê tudo daqui.

   Para mudar um horário, um texto ou uma meta, troque o que está entre
   aspas. As mesmas regras do objetivos.js valem aqui: cada texto entre
   aspas duplas, vírgula depois de cada item, não apagar chaves nem
   colchetes.

   - "hora"  no formato "07:00". É por ela que a tela sabe o que é "agora".
   - "alvo"  o número a bater na meta do dia (5 anúncios, 10 grupos...).
   - "fixo": true  marca o horário que não pode ser remarcado.
   - "id"    não troque os que já existem: é por eles que o aparelho lembra
             o que foi marcado.

   Este projeto pode virar público: não escreva aqui nada que você não
   queira que outras pessoas leiam.
   ========================================================================== */

window.ROTINA = {
  "versao": "1.0",
  "atualizado": "2026-12-13",
  "estudio": {
    "nome": "Studio Miura",
    "o_que_faz": "Estúdio de beleza",
    "servicos": [
      "Depilação a laser",
      "Cabeleireiro",
      "Lash design",
      "Neo design de sobrancelha",
      "Design de sobrancelha"
    ],
    "objetivo_maior": "Ganhar dinheiro: encher a agenda do estúdio e abrir frentes novas de receita, sem depender da sorte do dia."
  },

  "metas_diarias": [
    {
      "id": "md-caminhada",
      "titulo": "Caminhada: 5 voltas",
      "alvo": 5,
      "unidade": "voltas",
      "hora": "19:50",
      "detalhe": "Toque no + a cada volta. Na quinta, a meta fecha sozinha.",
      "area": "pessoal"
    },
    {
      "id": "md-anuncios-variacoes",
      "titulo": "5 variações de anúncio",
      "alvo": 5,
      "unidade": "criativos",
      "hora": "09:30",
      "detalhe": "Mesma oferta, 5 roupas diferentes: foto antes/depois, vídeo curto do procedimento, depoimento de cliente, preço em destaque, texto de dor ('pelo encravado', 'sobrancelha falhada'). Quem varia mais, alcança mais barato.",
      "area": "anuncios"
    },
    {
      "id": "md-grupos-facebook",
      "titulo": "Divulgar em 10 grupos do Facebook",
      "alvo": 10,
      "unidade": "grupos",
      "hora": "09:00",
      "detalhe": "Todo dia às 9h, sem falta. Grupos da cidade, de bairro, de classificados, de mulheres, de mães, de desapego. Textos diferentes por grupo para não parecer spam.",
      "area": "anuncios"
    },
    {
      "id": "md-postagens",
      "titulo": "3 postagens (Instagram, TikTok, Facebook)",
      "alvo": 3,
      "unidade": "posts",
      "hora": "10:00",
      "detalhe": "1 feed + stories no Instagram, 1 vídeo no TikTok, 1 na página do Facebook. O conteúdo sai da gravação de ontem, não do nada.",
      "area": "conteudo"
    },
    {
      "id": "md-influencers",
      "titulo": "3 influencers contatados",
      "alvo": 3,
      "unidade": "contatos",
      "hora": "10:30",
      "detalhe": "Micro influencer da cidade (2 mil a 30 mil seguidores) vale mais que famoso de fora. Oferta: procedimento em troca de 1 reels + 3 stories marcando o estúdio. Anotar quem respondeu.",
      "area": "parcerias"
    },
    {
      "id": "md-gravacao",
      "titulo": "1 gravação de procedimento",
      "alvo": 1,
      "unidade": "gravação",
      "hora": "durante os atendimentos",
      "detalhe": "Sempre com autorização da cliente. Close da mão trabalhando, antes/depois, reação dela no fim. 30 segundos já dão um post. É o conteúdo que mais converte, e é de graça.",
      "area": "conteudo"
    },
    {
      "id": "md-anotar",
      "titulo": "Anotar o dia",
      "alvo": 1,
      "unidade": "registro",
      "hora": "20:30",
      "detalhe": "Quantos atendimentos, quanto entrou, de onde veio cada cliente (grupo, Instagram, indicação, anúncio pago), e o que ficou por fazer. Sem isso você não sabe o que funciona.",
      "area": "organizacao"
    }
  ],

  "rotina_dia_util": [
    { "hora": "07:00", "titulo": "Acordar", "detalhe": "Água antes do celular. Arrumar a cama: a primeira tarefa vencida do dia.", "area": "pessoal" },
    { "hora": "07:20", "titulo": "Café da manhã", "detalhe": "Sentado, sem rede social. 20 minutos.", "area": "pessoal" },
    { "hora": "08:40", "titulo": "Banho e pronto para o dia", "detalhe": "", "area": "pessoal" },
    { "hora": "09:00", "titulo": "Anúncios nos grupos do Facebook", "detalhe": "30 minutos, 10 grupos. Horário fixo, todo dia, inclusive quando não der vontade.", "area": "anuncios", "fixo": true },
    { "hora": "09:30", "titulo": "Criar as 5 variações de anúncio", "detalhe": "30 minutos. Usa foto e vídeo que você já gravou.", "area": "anuncios", "fixo": true },
    { "hora": "10:00", "titulo": "Publicar nas redes", "detalhe": "Instagram, TikTok e Facebook. 30 minutos.", "area": "conteudo", "fixo": true },
    { "hora": "10:30", "titulo": "Falar com influencers", "detalhe": "3 contatos novos + responder quem respondeu. 30 minutos.", "area": "parcerias", "fixo": true },
    { "hora": "11:00", "titulo": "Abrir o estúdio", "detalhe": "Checklist de abertura: limpeza, esterilização, aparelhos ligados, agenda do dia na mão, confirmar as clientes por WhatsApp.", "area": "estudio" },
    { "hora": "12:00", "titulo": "Almoço", "detalhe": "", "area": "pessoal" },
    { "hora": "13:00", "titulo": "Atendimentos", "detalhe": "Laser, cabelo, sobrancelha, lash. Entre um e outro: gravar um pedaço, mandar foto do resultado pra cliente (ela posta e marca o estúdio).", "area": "estudio" },
    { "hora": "18:00", "titulo": "Fechar o estúdio", "detalhe": "Checklist de fechamento: limpeza, esterilizar, desligar aparelhos, conferir estoque, separar o que precisa comprar.", "area": "estudio" },
    { "hora": "19:30", "titulo": "Casa", "detalhe": "Louça, uma área da casa por dia (não a casa inteira num dia só).", "area": "casa" },
    { "hora": "19:50", "titulo": "Caminhada: 5 voltas", "detalhe": "Cinco voltas no seu ritmo, com o celular no bolso. Conte as voltas na meta do dia; terminou a quinta, está feito.", "area": "pessoal" },
    { "hora": "20:30", "titulo": "Anotar o dia", "detalhe": "Números, de onde vieram os clientes, o que ficou pendente.", "area": "organizacao", "fixo": true },
    { "hora": "21:00", "titulo": "Programar o dia seguinte", "detalhe": "Deixar os posts de amanhã prontos e agendados, e a lista do dia escrita. Dormir sabendo o que vai fazer.", "area": "organizacao", "fixo": true },
    { "hora": "21:30", "titulo": "Livre", "detalhe": "Fim do expediente. Descanso também é parte da meta.", "area": "pessoal" }
  ],

  "semana": [
    { "dia": "Segunda", "foco": "Planejar a semana", "detalhe": "Ver os números da semana passada, decidir a oferta da semana, escolher o que vai ser gravado." },
    { "dia": "Terça", "foco": "Gravar em bloco", "detalhe": "Gravar material para a semana inteira de uma vez: 5 a 10 vídeos curtos. É o que te salva nos dias corridos." },
    { "dia": "Quarta", "foco": "Influencers em lote", "detalhe": "10 contatos em vez de 3. Montar uma lista de nomes da cidade e ir descendo." },
    { "dia": "Quinta", "foco": "Anúncios pagos", "detalhe": "Ver o que está rodando, matar o criativo que não vende, subir os que funcionaram." },
    { "dia": "Sexta", "foco": "Promoção do fim de semana", "detalhe": "Criativo de promoção, disparo nos grupos, stories com 'últimos horários'." },
    { "dia": "Sábado", "foco": "Atendimento + mercado", "detalhe": "Dia cheio de estúdio. Compras do mercado e do estúdio na mesma saída." },
    { "dia": "Domingo", "foco": "Descanso + 1 hora de planejamento", "detalhe": "Só uma hora: olhar a agenda da semana, ver o que falta, e desligar." }
  ],

  "metas_mensais": [
    { "titulo": "Vender os móveis parados", "detalhe": "Maca, cadeira e o que não é usado: fotografar com luz boa, medir, anunciar em OLX, Marketplace, Mercado Livre, grupos de desapego da cidade e grupos de profissionais da beleza (onde o comprador já sabe o que é uma maca). Preço: pesquisar 3 anúncios iguais e ficar 10% abaixo do mais barato se quiser girar rápido.", "area": "receita" },
    { "titulo": "Fechar o mês sabendo de onde veio cada cliente", "detalhe": "Somar as anotações diárias. O canal que mais trouxe cliente ganha mais tempo no mês seguinte.", "area": "organizacao" },
    { "titulo": "Uma frente nova de receita por mês", "detalhe": "Testar uma de cada vez, não todas juntas.", "area": "receita" }
  ],

  "frentes_de_receita": [
    { "titulo": "Pacotes e combos", "detalhe": "Laser em sessão avulsa rende pouco. Pacote de 6 ou 10 sessões garante a cliente e o caixa adiantado. Combo sobrancelha + lash, cabelo + sobrancelha." },
    { "titulo": "Fidelidade e retorno", "detalhe": "A cliente que já veio é a mais barata de trazer de volta. Lembrete de retorno no WhatsApp 25 dias depois do design, 30 dias depois do laser." },
    { "titulo": "Indicação", "detalhe": "Quem traz uma amiga ganha desconto na próxima. Custa menos que anúncio." },
    { "titulo": "Venda de produto", "detalhe": "Pós-laser, sérum de cílios, henna, produto de cabelo. Margem alta e a cliente já está na cadeira." },
    { "titulo": "Venda de móveis e equipamentos parados", "detalhe": "Maca, cadeira, o que está encostado. Dinheiro imediato e espaço livre." },
    { "titulo": "Aluguel de cadeira / parceria", "detalhe": "Horário vago do estúdio alugado para outra profissional da beleza. Receita fixa sem trabalho a mais." },
    { "titulo": "Ensinar", "detalhe": "Curso ou mentoria de design de sobrancelha e lash. Depois que a mão é boa, o conhecimento vende sozinho." }
  ],

  "checklists": {
    "abrir_estudio": [
      "Varrer e passar pano",
      "Esterilizar e separar o material do primeiro atendimento",
      "Ligar e conferir os aparelhos",
      "Confirmar as clientes do dia no WhatsApp",
      "Conferir se tem material para todos os atendimentos do dia"
    ],
    "fechar_estudio": [
      "Limpar as macas e as bancadas",
      "Esterilizar tudo que foi usado",
      "Desligar aparelhos e tirar da tomada",
      "Conferir estoque e anotar o que acabou",
      "Levar o lixo"
    ],
    "limpeza_profunda_semanal": [
      "Lavar o chão a fundo",
      "Limpar vidros e espelhos",
      "Organizar as gavetas e o armário de produtos",
      "Lavar toalhas e capas",
      "Conferir validade dos produtos"
    ],
    "casa": [
      "Louça todo dia",
      "Uma área por dia (segunda cozinha, terça banheiro, quarta quarto, quinta sala, sexta lavanderia)",
      "Roupa: lavar e guardar no mesmo dia",
      "Lixo na noite anterior à coleta"
    ],
    "mercado": [
      "Lista escrita antes de sair (sem lista, gasta mais)",
      "Comida da semana",
      "Produto de limpeza da casa",
      "Material do estúdio (o que foi anotado nos fechamentos)",
      "Nunca ir com fome"
    ]
  },

  "regras": [
    "O que não está escrito não existe. Anotou, vira tarefa; não anotou, vira esquecimento.",
    "9h da manhã é sagrado: grupos do Facebook, todo dia, chova ou faça sol.",
    "Grava hoje o que vai postar amanhã. Nunca grava e posta no mesmo minuto.",
    "Uma coisa de cada vez, no horário dela. Fora do horário, não é hora dela.",
    "Toda semana sai uma oferta nova, mesmo que seja pequena. Estúdio sem oferta some do feed.",
    "No fim do dia, anota de onde veio cada cliente. É o único jeito de saber o que dá dinheiro."
  ]
};
