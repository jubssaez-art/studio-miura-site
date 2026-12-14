# Site de objetivos do Studio Miura

Um site com os objetivos do studio, separados por frente de trabalho. Dá para
marcar cada passo como **a fazer**, **fazendo** ou **feito**, e escrever a sua
própria lista.

> Nada de interno entra neste projeto: endereço de acesso remoto, caminho de
> pasta da máquina, nome de arquivo de senha ou senha mesmo. Ele pode virar
> público a qualquer momento.

## Como abrir a pasta

Abra o VS Code, vá em **Arquivo → Abrir pasta** e escolha a pasta deste
projeto. Pronto: os arquivos aparecem na coluna da esquerda.

## Como ver o site

Dois cliques no arquivo `index.html` e ele abre no navegador. É o mesmo site
que fica publicado — não tem instalação, não tem nada para compilar, não
precisa de internet (só as letras bonitas vêm de fora).

Depois de mudar alguma coisa, volte ao navegador e aperte **F5** para ver.

## Claro e escuro

O site tem dois temas: o campo na névoa (claro) e a sala de armas (escuro).
Ele começa do jeito que o aparelho pede, e o botão da tocha, no canto do
topo, troca na mão. A escolha fica guardada no aparelho. As cores dos dois
temas estão no começo de `assets/estilo.css`.

## Como mudar um texto

Todo o conteúdo do site está num arquivo só:

```
dados/objetivos.js
```

Abra ele no VS Code e troque o texto que está entre aspas. Ele tem instruções
no começo e é o único arquivo que você precisa mexer no dia a dia. As páginas
leem tudo dali, então o texto nunca está escrito em dois lugares.

## Como acrescentar um passo

No mesmo arquivo `dados/objetivos.js`, ache a frente onde o passo deve entrar
e copie o bloco de exemplo que está lá no fim do arquivo. Cada passo tem:

- `id` — um apelido curto e único (não repita um que já existe)
- `titulo` — o nome que aparece na tela
- `detalhe` — a explicação em cinza
- `dono` — `"voce"` se depende de você, `"eu"` se é comigo
- `estado` — `"afazer"`, `"fazendo"` ou `"feito"`

## Como criar uma frente nova

Acrescentar uma frente em `dados/objetivos.js` também exige criar o arquivo
`.html` dela na mão. São três passos:

1. Copie uma página que já existe (por exemplo `loja.html`) e salve com o nome
   novo, igual ao que você escreveu no campo `pagina` da frente.
2. Dentro do arquivo novo, troque o `data-pagina="loja"` pelo `id` da frente
   nova, e o texto do `<title>`.
3. Em **todas** as páginas, acrescente uma linha no bloco `<nav class="menu">`
   apontando para o arquivo novo, igual às que já estão lá, na mesma
   posição em que a frente está em `dados/objetivos.js`.

Depois rode a conferência (abaixo): ela diz na hora se esqueceu algum passo.

## Como conferir se está tudo certo

No VS Code, abra o terminal (**Terminal → Novo terminal**) e rode:

```
node verificar.mjs
```

Ele confere o arquivo de conteúdo, os links, o menu de cada página (completo
e na mesma ordem em todas), se cada página carrega a aparência, o tema e a
tela dela, e se nada de interno vazou para dentro do projeto. Se estiver tudo certo, ele diz
"Tudo certo. Pode publicar."

## Como publicar

Dê commit e push na branch padrão (`main`). O GitHub publica sozinho: ele roda
a conferência e, se ela passar, coloca o site no ar. Se a conferência achar
erro, nada vai ao ar e o site publicado continua o de antes.

## O que precisa ser feito

A página `pendencias.html` mostra o que está aberto e esperando você, com o
que precisa de você em primeiro lugar. O botão **Já resolvi** só marca no seu
aparelho: para o item sair da lista, avise no chat, que tira ele de
`dados/pendencias.js` e publica.

## Cronograma de postagens

A página `cronograma.html` mostra o que postar em cada um dos 27 dias, a grade
da semana, os roteiros de story e de reels e as regras, em abas. O botão
**Marcar como postado** só marca no seu aparelho. O que está entre colchetes,
como `[n]` ou `[valor]`, é lacuna de propósito: preencha na hora de postar.
O conteúdo fica em `dados/cronograma.js`. Este projeto é público: valor em
dinheiro não entra lá.

## Os arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | a capa, com o progresso geral e os cartões das frentes |
| `sistemas.html` e as outras | uma página por frente |
| `dados/objetivos.js` | **o conteúdo** — é aqui que você mexe |
| `rotina.html` | a rotina do dia: horários, metas, checklists, semana, mês e regras |
| `dados/rotina.js` | **o conteúdo da rotina** — horários, metas e listas |
| `assets/rotina.js` | o que monta a tela da rotina e guarda o que foi marcado |
| `pendencias.html` | o que precisa ser feito: o que está aberto e esperando você |
| `dados/pendencias.js` | **a lista do que precisa ser feito** — quem mexe nela é o chat |
| `assets/pendencias.js` | o que monta essa lista e guarda o "Já resolvi" deste aparelho |
| `cronograma.html` | o cronograma de postagens: os 27 dias, a grade, os roteiros e as regras |
| `dados/cronograma.js` | **o conteúdo do cronograma** — dias, temas, ganchos e roteiros |
| `assets/cronograma.js` | o que monta o cronograma e guarda o "Marcar como postado" deste aparelho |
| `assets/estilo.css` | as cores dos dois temas e a aparência |
| `assets/tema.js` | o botão da tocha: troca entre claro e escuro e lembra a escolha |
| `assets/site.js` | o que monta as páginas a partir do conteúdo |
| `assets/fundo.js` | **parado**: o fundo em 3D do estilo antigo. Nenhuma página carrega ele hoje |
| `assets/guerreira.png` | **parado**: o gatinho guerreiro do estilo antigo. Nenhuma página mostra ele hoje |
| `video/` | **parado**: a pasta do vídeo de fundo do estilo antigo (veja o LEIA-ME de lá) |
| `assets/avisos.js` | os avisos da rotina: notificação na hora de cada item |
| `sw.js` | o ajudante do navegador que mostra as notificações |
| `gerar-calendario.mjs` | gera o `rotina.ics` (calendário com alarmes); o GitHub roda sozinho ao publicar |
| `verificar.mjs` | a conferência do projeto |

As marcações ficam guardadas no próprio aparelho, no navegador. Marcar no
computador não muda o que aparece no celular.
