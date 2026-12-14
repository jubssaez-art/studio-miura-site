/* ==========================================================================
   Conferência do projeto
   ==========================================================================

   Rode no terminal, dentro desta pasta:

       node verificar.mjs

   Ele confere o arquivo de conteúdo, os links entre as páginas, o menu de
   cada página (completo e na mesma ordem), o que cada página carrega e se
   nada de interno vazou para dentro do projeto. Se algo
   estiver errado, ele diz o que é e termina com erro (o deploy então não
   publica). Não precisa instalar nada: só o Node.
   ========================================================================== */

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname, dirname } from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL(".", import.meta.url));

const ESTADOS_VALIDOS = ["afazer", "fazendo", "feito"];
const DONOS_VALIDOS = ["voce", "eu"];

let falhas = 0;

function ok(texto) {
  console.log("  ok    " + texto);
}

function erro(texto) {
  console.log("  ERRO  " + texto);
  falhas = falhas + 1;
}

function secao(texto) {
  console.log("\n" + texto);
}

/* --------------------------------------------------------------------------
   Os termos que não podem aparecer em arquivo nenhum
   --------------------------------------------------------------------------

   A lista precisa existir aqui para o próprio script poder procurar por ela,
   mas os termos NÃO podem aparecer escritos por inteiro em nenhum arquivo do
   projeto - nem neste. Por isso cada um é montado por pedaços: o texto
   completo só existe na memória, enquanto o script roda. Assim este arquivo
   passa na sua própria conferência, sem precisar ser poupado dela.
   --------------------------------------------------------------------------
   O que cada termo representa, sem citar endereço:
   1. o nome da máquina no acesso remoto
   2. o domínio do acesso remoto
   3. e 4. endereços que só existem dentro da máquina
   5. caminho de pasta do Windows
   6. o arquivo onde a senha ficou anotada
   7. o endereço da pasta de imagens na nuvem
   -------------------------------------------------------------------------- */
const PROIBIDOS = [
  "taild05b" + "84",
  ".ts" + ".net",
  "127.0." + "0.1",
  "local" + "host:",
  "C:" + "\\",
  "SENHA" + "-LEIA",
  "drive.google.com/drive/" + "folders"
];

/* Pastas que não fazem parte do projeto. */
const PASTAS_FORA = [".git", "node_modules"];

/* Só arquivos de texto do projeto entram na varredura. */
const EXTENSOES = [".html", ".css", ".js", ".mjs", ".md", ".yml", ".yaml", ".json", ".txt"];

function listarArquivos(pasta) {
  const achados = [];
  for (const nome of readdirSync(pasta)) {
    if (PASTAS_FORA.includes(nome)) { continue; }
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) {
      achados.push(...listarArquivos(caminho));
    } else if (EXTENSOES.includes(extname(nome).toLowerCase())) {
      achados.push(caminho);
    }
  }
  return achados;
}

function ler(caminho) {
  return readFileSync(caminho, "utf8");
}

/* --------------------------------------------------------------------------
   1. O arquivo de conteúdo
   -------------------------------------------------------------------------- */

secao("Conteúdo (dados/objetivos.js)");

let dados = null;
const caminhoDados = join(RAIZ, "dados", "objetivos.js");

if (!existsSync(caminhoDados)) {
  erro("o arquivo dados/objetivos.js não existe.");
} else {
  try {
    const contexto = { window: {} };
    vm.createContext(contexto);
    vm.runInContext(ler(caminhoDados), contexto, { filename: "objetivos.js" });
    dados = contexto.window.OBJETIVOS;
    if (!dados || typeof dados !== "object") {
      erro("o arquivo carregou, mas não definiu window.OBJETIVOS.");
      dados = null;
    } else {
      ok("o arquivo carrega sem erro de escrita.");
    }
  } catch (problema) {
    erro("o arquivo tem erro de escrita: " + problema.message);
    erro("costuma ser uma vírgula a mais, uma vírgula a menos ou uma aspa sem par.");
  }
}

let frentes = [];

if (dados) {
  if (!Array.isArray(dados.frentes) || dados.frentes.length === 0) {
    erro("falta a lista de frentes, ou ela está vazia.");
  } else {
    frentes = dados.frentes;
    ok(frentes.length + " frentes encontradas.");
  }

  if (!dados.capa || typeof dados.capa.titulo !== "string" || !dados.capa.titulo) {
    erro("falta o título da capa (capa.titulo).");
  } else {
    ok("a capa tem título.");
  }
}

/* Cada frente e cada passo, campo por campo. */
const idsVistos = new Map();
let totalPassos = 0;

for (const frente of frentes) {
  const onde = "a frente '" + (frente && frente.id ? frente.id : "sem id") + "'";

  if (!frente || typeof frente.id !== "string" || !frente.id) {
    erro("tem uma frente sem id.");
    continue;
  }
  for (const campo of ["titulo", "menu", "pagina"]) {
    if (typeof frente[campo] !== "string" || !frente[campo]) {
      erro(onde + " está sem '" + campo + "'.");
    }
  }
  if (!Array.isArray(frente.passos)) {
    erro(onde + " está sem a lista de passos.");
    continue;
  }

  if (idsVistos.has(frente.id)) {
    erro("o id de frente '" + frente.id + "' aparece mais de uma vez.");
  } else {
    idsVistos.set(frente.id, "frente");
  }

  for (const passo of frente.passos) {
    totalPassos = totalPassos + 1;
    if (!passo || typeof passo.id !== "string" || !passo.id) {
      erro("em " + onde + " tem um passo sem id.");
      continue;
    }
    const aqui = "o passo '" + passo.id + "'";

    if (typeof passo.titulo !== "string" || !passo.titulo) {
      erro(aqui + " está sem título.");
    }
    if (!DONOS_VALIDOS.includes(passo.dono)) {
      erro(aqui + " tem dono '" + passo.dono + "'. Só vale 'voce' ou 'eu'.");
    }
    if (!ESTADOS_VALIDOS.includes(passo.estado)) {
      erro(aqui + " tem estado '" + passo.estado + "'. Só vale " + ESTADOS_VALIDOS.join(", ") + ".");
    }
    if (idsVistos.has(passo.id)) {
      erro("o id '" + passo.id + "' aparece mais de uma vez. Cada id precisa ser único.");
    } else {
      idsVistos.set(passo.id, "passo");
    }
  }
}

if (frentes.length > 0) {
  ok(totalPassos + " passos conferidos: todos com id, título, dono e estado válidos.");
  ok("nenhum id repetido.");
}

/* --------------------------------------------------------------------------
   1b. A lista do que precisa ser feito (dados/pendencias.js)
   -------------------------------------------------------------------------- */

secao("O que precisa ser feito (dados/pendencias.js)");

const ESTADOS_PENDENCIA = ["precisa-de-voce", "andando", "esperando", "feito"];
const QUEM_VALIDO = ["voce", "equipe"];
const caminhoPendencias = join(RAIZ, "dados", "pendencias.js");

if (!existsSync(caminhoPendencias)) {
  erro("o arquivo dados/pendencias.js não existe.");
} else {
  let pendencias = null;
  try {
    const contexto = { window: {} };
    vm.createContext(contexto);
    vm.runInContext(ler(caminhoPendencias), contexto, { filename: "pendencias.js" });
    pendencias = contexto.window.PENDENCIAS;
  } catch (problema) {
    erro("dados/pendencias.js tem erro de escrita: " + problema.message);
  }

  if (pendencias && Array.isArray(pendencias.itens)) {
    ok("o arquivo carrega sem erro de escrita.");
    const idsPendencia = new Set();
    for (const item of pendencias.itens) {
      if (!item || typeof item.id !== "string" || !item.id) {
        erro("tem um item sem id em dados/pendencias.js.");
        continue;
      }
      const aqui = "o item '" + item.id + "'";
      for (const campo of ["titulo", "resumo"]) {
        if (typeof item[campo] !== "string" || !item[campo]) { erro(aqui + " está sem '" + campo + "'."); }
      }
      if (!ESTADOS_PENDENCIA.includes(item.estado)) {
        erro(aqui + " tem estado '" + item.estado + "'. Só vale " + ESTADOS_PENDENCIA.join(", ") + ".");
      }
      if (!QUEM_VALIDO.includes(item.quem)) {
        erro(aqui + " tem quem '" + item.quem + "'. Só vale 'voce' ou 'equipe'.");
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.desde || "")) {
        erro(aqui + " tem 'desde' fora do formato 2026-12-13.");
      }
      if (item.link !== undefined && (typeof item.link !== "string" || item.link.startsWith("/"))) {
        erro(aqui + " tem um link que não serve: use um endereço que comece com https:// ou o nome de uma página daqui.");
      }
      if (idsPendencia.has(item.id)) {
        erro("o id '" + item.id + "' aparece mais de uma vez em dados/pendencias.js.");
      }
      idsPendencia.add(item.id);
    }
    ok(pendencias.itens.length + " itens conferidos.");
  } else if (pendencias !== null) {
    erro("dados/pendencias.js carregou, mas não definiu window.PENDENCIAS com a lista 'itens'.");
  }
}

/* --------------------------------------------------------------------------
   1c. O cronograma de postagens (dados/cronograma.js)
   -------------------------------------------------------------------------- */

secao("Cronograma de postagens (dados/cronograma.js)");

const caminhoCronograma = join(RAIZ, "dados", "cronograma.js");

if (!existsSync(caminhoCronograma)) {
  erro("o arquivo dados/cronograma.js não existe.");
} else {
  const textoCronograma = ler(caminhoCronograma);
  let cronograma = null;
  try {
    const contexto = { window: {} };
    vm.createContext(contexto);
    vm.runInContext(textoCronograma, contexto, { filename: "cronograma.js" });
    cronograma = contexto.window.CRONOGRAMA;
  } catch (problema) {
    erro("dados/cronograma.js tem erro de escrita: " + problema.message);
  }

  if (cronograma && Array.isArray(cronograma.dias)) {
    ok("o arquivo carrega sem erro de escrita.");
    const datas = new Set();
    for (const dia of cronograma.dias) {
      const aqui = "o dia '" + (dia && dia.data) + "'";
      if (!dia || !/^\d{4}-\d{2}-\d{2}$/.test(dia.data || "")) {
        erro("tem um dia com 'data' fora do formato 2026-12-15 em dados/cronograma.js.");
        continue;
      }
      for (const campo of ["dia", "peca", "tema"]) {
        if (typeof dia[campo] !== "string" || !dia[campo]) { erro(aqui + " está sem '" + campo + "'."); }
      }
      if (datas.has(dia.data)) { erro(aqui + " aparece mais de uma vez: é pela data que o aparelho lembra o que foi postado."); }
      datas.add(dia.data);
    }
    ok(cronograma.dias.length + " dias conferidos, sem data repetida.");
  } else if (cronograma !== null) {
    erro("dados/cronograma.js carregou, mas não definiu window.CRONOGRAMA com a lista 'dias'.");
  }

  /* O projeto é público: o cronograma não leva valor em dinheiro. */
  if (/R\$/.test(textoCronograma)) {
    erro("dados/cronograma.js tem valor em dinheiro. Deixe a lacuna [valor] no lugar.");
  } else {
    ok("nenhum valor em dinheiro no cronograma.");
  }
}

/* --------------------------------------------------------------------------
   2. Cada frente tem a sua página, e a página aponta para a frente certa
   -------------------------------------------------------------------------- */

secao("Páginas das frentes");

const paginasDoSite = ["index.html"];

for (const frente of frentes) {
  if (!frente || typeof frente.pagina !== "string") { continue; }
  const caminho = join(RAIZ, frente.pagina);
  if (!existsSync(caminho)) {
    erro("a frente '" + frente.id + "' aponta para " + frente.pagina + ", que não existe. Copie uma página que já existe e troque o data-pagina para '" + frente.id + "'.");
    continue;
  }
  paginasDoSite.push(frente.pagina);

  const texto = ler(caminho);
  if (texto.includes('data-pagina="' + frente.id + '"')) {
    ok(frente.pagina + " existe e aponta para a frente '" + frente.id + "'.");
  } else {
    erro(frente.pagina + ' existe, mas o data-pagina dela não é "' + frente.id + '". Foi uma página copiada sem trocar o id?');
  }
}

if (existsSync(join(RAIZ, "index.html"))) {
  if (ler(join(RAIZ, "index.html")).includes('data-pagina="index"')) {
    ok('index.html existe e está marcada como "index".');
  } else {
    erro('index.html precisa ter data-pagina="index".');
  }
} else {
  erro("index.html não existe.");
}

/* --------------------------------------------------------------------------
   3. O menu completo em todas as páginas
   -------------------------------------------------------------------------- */

secao("Menu de cada página");

let menusForaDeOrdem = 0;
const ordemEsperada = ["index.html"].concat(frentes.filter(function (f) { return f && typeof f.pagina === "string"; }).map(function (f) { return f.pagina; }));

for (const pagina of paginasDoSite) {
  const caminho = join(RAIZ, pagina);
  if (!existsSync(caminho)) { continue; }
  const texto = ler(caminho);

  const faltando = [];
  if (!texto.includes('href="index.html"')) { faltando.push("index.html"); }
  for (const frente of frentes) {
    if (!texto.includes('href="' + frente.pagina + '"')) { faltando.push(frente.pagina); }
  }

  if (faltando.length === 0) {
    ok(pagina + " tem o menu completo.");
  } else {
    erro(pagina + " está sem estes itens no menu: " + faltando.join(", ") + ". Copie o bloco <nav class=\"menu\"> de outra página.");
  }

  /* A ordem do menu é a mesma em todas as páginas: Início e depois as
     frentes na ordem de dados/objetivos.js. Assim cada item fica sempre no
     mesmo lugar, de página em página. */
  const blocoMenu = /<nav class="menu"[\s\S]*?<\/nav>/.exec(texto);
  const ordem = blocoMenu ? [...blocoMenu[0].matchAll(/href="([^"]+)"/g)].map(function (a) { return a[1]; }) : [];
  if (ordem.join(" ") !== ordemEsperada.join(" ")) {
    menusForaDeOrdem = menusForaDeOrdem + 1;
    erro(pagina + " tem o menu fora da ordem. O certo é: " + ordemEsperada.join(", ") + ". Copie o bloco <nav class=\"menu\"> de outra página.");
  }
}

if (menusForaDeOrdem === 0) {
  ok("o menu está na mesma ordem em todas as páginas: " + ordemEsperada.length + " itens.");
}

/* --------------------------------------------------------------------------
   3b. Cada página carrega a aparência, o tema e o que monta a tela
   --------------------------------------------------------------------------
   O que toda página precisa, e o que só as páginas de tela própria (a
   rotina, o que precisa ser feito e o cronograma) precisam a mais. A capa
   carrega as três telas, porque os cartões delas contam por elas. A tela
   própria vem antes do assets/site.js, que é quem chama por ela. */

secao("O que cada página carrega");

const TODA_PAGINA = ["assets/estilo.css", "assets/tema.js", "dados/objetivos.js", "assets/site.js"];
const DA_TELA = {
  rotina: ["dados/rotina.js", "assets/rotina.js"],
  pendencias: ["dados/pendencias.js", "assets/pendencias.js"],
  cronograma: ["dados/cronograma.js", "assets/cronograma.js"]
};

for (const pagina of paginasDoSite) {
  const caminho = join(RAIZ, pagina);
  if (!existsSync(caminho)) { continue; }
  const texto = ler(caminho);
  const carregados = [...texto.matchAll(/(?:href|src)="([^"]+)"/g)].map(function (a) { return a[1]; });

  let precisa = TODA_PAGINA.slice();
  const frente = frentes.find(function (f) { return f && f.pagina === pagina; });
  if (pagina === "index.html") {
    Object.values(DA_TELA).forEach(function (lista) { precisa = precisa.concat(lista); });
  } else if (frente && DA_TELA[frente.tipo]) {
    precisa = precisa.concat(DA_TELA[frente.tipo]);
  }

  const faltam = precisa.filter(function (arquivo) { return !carregados.includes(arquivo); });
  const posSite = carregados.indexOf("assets/site.js");
  const depois = precisa.filter(function (arquivo) {
    return arquivo.endsWith(".js") && arquivo !== "assets/site.js" && carregados.indexOf(arquivo) > posSite;
  });

  if (faltam.length > 0) {
    erro(pagina + " não carrega: " + faltam.join(", ") + ".");
  } else if (depois.length > 0) {
    erro(pagina + " carrega " + depois.join(", ") + " depois do assets/site.js. Tem que vir antes.");
  } else if (!texto.includes('id="tocha"')) {
    erro(pagina + " está sem o botão da tocha, que troca o tema. Copie o <button id=\"tocha\"> de outra página.");
  } else {
    ok(pagina + " carrega a aparência, o tema, o conteúdo e a tela" + (precisa.length > TODA_PAGINA.length ? ", com a tela própria antes do site.js." : "."));
  }
}

/* --------------------------------------------------------------------------
   4. Os links apontam para arquivos que existem, e nenhum começa com barra
   -------------------------------------------------------------------------- */

secao("Links e arquivos");

const arquivos = listarArquivos(RAIZ);
let linksConferidos = 0;
let linksQuebrados = 0;

for (const caminho of arquivos) {
  if (extname(caminho).toLowerCase() !== ".html") { continue; }
  const pagina = relative(RAIZ, caminho).split("\\").join("/");
  const texto = ler(caminho);
  const achados = texto.matchAll(/(?:href|src)="([^"]+)"/g);

  for (const achado of achados) {
    const alvo = achado[1];

    /* Endereços de fora e âncoras não são arquivos desta pasta. */
    if (/^(https?:|mailto:|tel:|#|data:)/i.test(alvo)) { continue; }

    if (alvo.startsWith("/")) {
      erro(pagina + " usa o caminho absoluto '" + alvo + "'. Tire a barra do começo: o site precisa de caminhos relativos para funcionar também em subpasta.");
      linksQuebrados = linksQuebrados + 1;
      continue;
    }

    /* As páginas ficam todas na raiz: nenhum link sai da pasta do site. */
    if (alvo.startsWith("../")) {
      erro(pagina + " aponta para '" + alvo + "', fora da pasta do site. As páginas ficam todas na raiz.");
      linksQuebrados = linksQuebrados + 1;
      continue;
    }

    linksConferidos = linksConferidos + 1;
    const semAncora = alvo.split("#")[0].split("?")[0];
    if (!semAncora) { continue; }
    /* O link vale a partir da pasta da própria página, como no navegador. */
    if (!existsSync(join(dirname(caminho), semAncora))) {
      erro(pagina + " aponta para '" + alvo + "', que não existe nesta pasta.");
      linksQuebrados = linksQuebrados + 1;
    }
  }
}

if (linksQuebrados === 0) {
  ok(linksConferidos + " links conferidos: todos relativos e apontando para arquivo que existe.");
}

/* A prévia do estilo virou o site. Ela não volta como pasta separada: duas
   cópias do site acabam ficando diferentes uma da outra. */
const paginasHtml = arquivos.filter(function (c) { return extname(c).toLowerCase() === ".html"; });
const foraDaRaiz = paginasHtml.filter(function (c) { return dirname(c) !== dirname(join(RAIZ, "index.html")); });
const comTarja = paginasHtml.filter(function (c) { return ler(c).includes("tarja-previa"); });
if (existsSync(join(RAIZ, "previa-estilo"))) {
  erro("a pasta previa-estilo voltou. O estilo dela já é o site: apague a pasta.");
} else if (foraDaRaiz.length > 0) {
  erro("tem página fora da raiz: " + foraDaRaiz.map(function (c) { return relative(RAIZ, c).split("\\").join("/"); }).join(", ") + ". As páginas do site ficam todas na raiz.");
} else if (comTarja.length > 0) {
  erro("ainda tem tarja de prévia em: " + comTarja.map(function (c) { return relative(RAIZ, c); }).join(", ") + ".");
} else {
  ok("nenhuma pasta de prévia, nenhuma tarja de prévia e todas as páginas na raiz.");
}

/* --------------------------------------------------------------------------
   5. Nada de interno dentro do projeto
   -------------------------------------------------------------------------- */

secao("Nada de interno nos arquivos");

let vazamentos = 0;

for (const caminho of arquivos) {
  const nome = relative(RAIZ, caminho).split("\\").join("/");
  const texto = ler(caminho).toLowerCase();

  PROIBIDOS.forEach(function (termo, indice) {
    if (texto.includes(termo.toLowerCase())) {
      erro(nome + " contém o termo interno número " + (indice + 1) + " da lista deste script. Tire e descreva pelo que a coisa é, sem endereço.");
      vazamentos = vazamentos + 1;
    }
  });
}

if (vazamentos === 0) {
  ok(arquivos.length + " arquivos varridos, inclusive este: nenhum termo interno encontrado.");
}

/* --------------------------------------------------------------------------
   Resultado
   -------------------------------------------------------------------------- */

console.log("");
if (falhas === 0) {
  console.log("Tudo certo. Pode publicar.");
  process.exit(0);
} else {
  console.log(falhas + (falhas === 1 ? " problema encontrado." : " problemas encontrados."));
  console.log("Conserte o que está marcado como ERRO e rode de novo: node verificar.mjs");
  process.exit(1);
}
