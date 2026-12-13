/* ==========================================================================
   Gera o rotina.ics (o calendário com alarmes) a partir de dados/rotina.js.
   O GitHub roda isto sozinho antes de publicar, então o calendário do site
   sempre bate com a rotina. Para gerar no computador: node gerar-calendario.mjs
   ========================================================================== */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const RAIZ = dirname(fileURLToPath(import.meta.url));
const contexto = { window: {} };
vm.createContext(contexto);
vm.runInContext(readFileSync(join(RAIZ, "dados", "rotina.js"), "utf8"), contexto);
const rotina = contexto.window.ROTINA;
const itens = (rotina && rotina.rotina_dia_util) || [];

const dois = (n) => String(n).padStart(2, "0");
function minutos(hora) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hora || ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}
function hhmm(min) { return dois(Math.floor(min / 60)) + dois(min % 60) + "00"; }
function texto(s) {
  return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}
/* As linhas do .ics não podem passar de 75 bytes: quebra e continua com espaço. */
function dobrar(linha) {
  const partes = [];
  let atual = "";
  for (const letra of linha) {
    if (Buffer.byteLength(atual + letra, "utf8") > (partes.length ? 74 : 75)) { partes.push(atual); atual = ""; }
    atual += letra;
  }
  partes.push(atual);
  return partes.join("\r\n ");
}

/* Começa na segunda-feira desta semana, fixo, para o arquivo não mudar à toa. */
const SEGUNDA = "20261214";
const carimbo = "20261214T000000Z";

const linhas = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Studio Miura//Rotina//PT-BR",
  "CALSCALE:GREGORIAN",
  "METHOD:PUBLISH",
  "X-WR-CALNAME:Rotina Studio Miura",
  "X-WR-TIMEZONE:America/Sao_Paulo",
  "BEGIN:VTIMEZONE",
  "TZID:America/Sao_Paulo",
  "BEGIN:STANDARD",
  "DTSTART:19700101T000000",
  "TZOFFSETFROM:-0300",
  "TZOFFSETTO:-0300",
  "TZNAME:-03",
  "END:STANDARD",
  "END:VTIMEZONE"
];

itens.forEach((item, i) => {
  const ini = minutos(item.hora);
  if (ini === null) { return; }
  const prox = itens.slice(i + 1).map((x) => minutos(x.hora)).find((x) => x !== null && x > ini);
  const fim = Math.min(prox || ini + 30, ini + 120, 23 * 60 + 59);
  const id = "h-" + String(item.hora).replace(/[^0-9]/g, "") + "-" + i + "@studio-miura-rotina";
  linhas.push(
    "BEGIN:VEVENT",
    "UID:" + id,
    "DTSTAMP:" + carimbo,
    "DTSTART;TZID=America/Sao_Paulo:" + SEGUNDA + "T" + hhmm(ini),
    "DTEND;TZID=America/Sao_Paulo:" + SEGUNDA + "T" + hhmm(fim),
    "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    "SUMMARY:" + texto(item.titulo),
    "DESCRIPTION:" + texto(item.detalhe),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + texto(item.titulo),
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT"
  );
});
linhas.push("END:VCALENDAR");

writeFileSync(join(RAIZ, "rotina.ics"), linhas.map(dobrar).join("\r\n") + "\r\n", "utf8");
console.log("rotina.ics gerado com " + itens.length + " horários.");
