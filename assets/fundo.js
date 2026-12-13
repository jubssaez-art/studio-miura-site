/* ==========================================================================
   Studio Miura objetivos - o fundo em 3D
   Um campo de capim alto num dia de vento, neblina e chuva, como no vídeo de
   referência. Cada folha de capim é uma peça 3D de verdade (dezenas de
   milhares delas), dobrada pelo vento a cada quadro pela placa de vídeo
   (WebGL). Por cima vêm a neblina que anda e a chuva.

   No canto fica a guerreira: o gatinho do vídeo, recortado, se mexendo
   (assets/guerreira.webm, com assets/guerreira.png de reserva).

   Este arquivo é só enfeite: se o aparelho não tiver WebGL, o site funciona
   igual e aparece o fundo parado do estilo.css. Quem pediu menos movimento
   no aparelho recebe a cena parada.
   ========================================================================== */
(function () {
  "use strict";

  /* --- Ajustes fáceis de mexer ------------------------------------------- */
  var FOLHAS = 110000;          /* quantas folhas de capim (menos = mais leve) */
  var PIXELS = 8300000;         /* teto de nitidez: 8300000 é 4K cheio */
  var QUADROS_POR_SEGUNDO = 60;
  var VENTO = 1.0;              /* 0.5 = brisa, 1 = como no vídeo, 1.6 = vendaval */
  var NEBLINA = 1.0;            /* 0.6 = dia mais aberto, 1 = como no vídeo, 1.5 = fechado */
  var CHUVA = 1400;             /* quantos riscos de chuva (0 = sem chuva) */
  var ALTURA_DO_OLHO = 1.5;     /* em metros: mais alto = vê o campo mais de longe */
  var ALCANCE = 46;             /* até onde vai o capim 3D, em metros */

  var parado = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* --- A guerreira no canto ----------------------------------------------
     O vídeo dela toca escondido e cada quadro é copiado para um <canvas>.
     Assim o navegador não põe botões de vídeo (tela flutuante, avançar)
     em cima do gatinho. */
  (function guerreira() {
    function imagem() {
      var img = document.createElement("img");
      img.className = "guerreira";
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      img.src = "assets/guerreira.png";
      return img;
    }
    if (parado) { document.body.insertBefore(imagem(), document.body.firstChild); return; }

    var quadro = document.createElement("canvas");
    quadro.className = "guerreira";
    quadro.width = 300; quadro.height = 544;
    quadro.setAttribute("aria-hidden", "true");
    var pincel = quadro.getContext("2d");

    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true"); v.setAttribute("tabindex", "-1");
    v.setAttribute("disablepictureinpicture", ""); v.setAttribute("disableremoteplayback", "");
    v.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-9";

    /* reserva: a foto parada, enquanto o vídeo não chega ou se ele falhar */
    var reserva = new Image();
    reserva.onload = function () { if (!pintou) { pincel.drawImage(reserva, 0, 0, quadro.width, quadro.height); } };
    reserva.src = "assets/guerreira.png";

    var pintou = false;
    function pintar() {
      if (v.readyState >= 2 && v.videoWidth) {
        if (quadro.width !== v.videoWidth) { quadro.width = v.videoWidth; quadro.height = v.videoHeight; }
        pincel.clearRect(0, 0, quadro.width, quadro.height);
        pincel.drawImage(v, 0, 0);
        pintou = true;
      }
      if (v.requestVideoFrameCallback) { v.requestVideoFrameCallback(pintar); }
      else { window.requestAnimationFrame(pintar); }
    }

    v.addEventListener("error", function () {
      if (v.parentNode) { v.parentNode.removeChild(v); }
    });
    v.src = "assets/guerreira.webm";
    document.body.insertBefore(quadro, document.body.firstChild);
    document.body.appendChild(v);
    var tocando = v.play();
    if (tocando && tocando.catch) { tocando.catch(function () {}); }
    pintar();
  }());

  /* --- WebGL -------------------------------------------------------------- */
  var tela = document.createElement("canvas");
  var gl = null;
  try {
    var opcoes = { antialias: true, alpha: false, depth: true, powerPreference: "high-performance" };
    gl = tela.getContext("webgl", opcoes) || tela.getContext("experimental-webgl", opcoes);
  } catch (erro) { gl = null; }
  if (!gl) { return; }
  var inst = gl.getExtension("ANGLE_instanced_arrays");
  if (!inst) { return; }

  var COMUM = [
    "precision highp float;",
    "uniform float uTempo;",
    "uniform float uNeblina;",
    "const vec3 NEVOA = vec3(0.655, 0.675, 0.690);",
    "float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }",
    "float ruido(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0 - 2.0*f);",
    "  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }",
    "float fbm(vec2 p){ float a = 0.5; float s = 0.0; for(int i = 0; i < 4; i++){ s += a*ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p; a *= 0.5; } return s/0.9375; }",
    /* O vento: rajadas largas mais ondas curtas, andando para a direita. */
    "float rajada(vec2 p){",
    "  float g = ruido(p*0.085 - uTempo*vec2(0.55, 0.14));",
    "  float o = ruido(p*0.34 - uTempo*vec2(1.35, 0.36) + 7.0);",
    "  return 0.68*g + 0.32*o;",
    "}",
    "float bruma(float dist){ return 1.0 - exp(-dist*0.050*uNeblina); }"
  ].join("\n");

  /* --- 1. O céu, as serras sumidas e o chão ao longe ---------------------- */
  var V_TELA = "attribute vec2 p; varying vec2 vUv; void main(){ vUv = p; gl_Position = vec4(p, 0.9999, 1.0); }";

  var F_FUNDO = COMUM + "\n" + [
    "varying vec2 vUv;",
    "uniform vec3 uOlho; uniform vec3 uFrente; uniform vec3 uLado; uniform vec3 uCima; uniform vec2 uTan;",
    "uniform float uCastelo;",        /* para que lado do horizonte ele fica */
    "float caixa(vec2 p, vec2 c, vec2 m){ vec2 d = abs(p - c) - m; return smoothstep(0.014, -0.014, max(d.x, d.y)); }",
    "float telhado(vec2 p, vec2 c, float meia, float alt){ float d = max(abs(p.x - c.x)*alt/meia + (p.y - c.y) - alt, c.y - p.y); return smoothstep(0.014, -0.014, d*0.6); }",
    /* O castelo, desenhado em silhueta sobre um morro: muralha com ameias,
       quatro torres de telhado pontudo e a torre de menagem. Devolve em
       .x quanto é pedra, em .y quanto é telhado e em .z as janelas acesas. */
    "vec3 castelo(vec2 p){",
    "  float b = 0.40;",
    "  float ameia = 0.065*step(0.5, fract(p.x*6.5));",
    "  float pedra = caixa(p, vec2(0.0, b + 0.24 + ameia*0.5), vec2(1.50, 0.24 + ameia*0.5));",
    "  pedra = max(pedra, caixa(p, vec2(-1.50, b + 0.44), vec2(0.20, 0.44)));",
    "  pedra = max(pedra, caixa(p, vec2(1.50, b + 0.40), vec2(0.20, 0.40)));",
    "  pedra = max(pedra, caixa(p, vec2(-0.72, b + 0.50), vec2(0.15, 0.50)));",
    "  pedra = max(pedra, caixa(p, vec2(0.86, b + 0.38), vec2(0.13, 0.38)));",
    "  float am2 = 0.06*step(0.5, fract(p.x*7.5 + 0.2));",
    "  pedra = max(pedra, caixa(p, vec2(0.12, b + 0.58 + am2*0.5), vec2(0.42, 0.58 + am2*0.5)));",
    "  pedra = max(pedra, caixa(p, vec2(0.36, b + 0.74), vec2(0.12, 0.74)));",
    "  float telha = telhado(p, vec2(-1.50, b + 0.88), 0.27, 0.46);",
    "  telha = max(telha, telhado(p, vec2(1.50, b + 0.80), 0.27, 0.44));",
    "  telha = max(telha, telhado(p, vec2(-0.72, b + 1.00), 0.21, 0.40));",
    "  telha = max(telha, telhado(p, vec2(0.86, b + 0.76), 0.19, 0.34));",
    "  telha = max(telha, telhado(p, vec2(0.36, b + 1.48), 0.18, 0.38));",
    "  float luz = caixa(p, vec2(0.02, b + 0.80), vec2(0.022, 0.050)) + caixa(p, vec2(0.24, b + 0.62), vec2(0.022, 0.050))",
    "    + caixa(p, vec2(-0.72, b + 0.74), vec2(0.020, 0.045)) + caixa(p, vec2(1.50, b + 0.55), vec2(0.020, 0.045))",
    "    + caixa(p, vec2(0.0, b + 0.13), vec2(0.075, 0.13));",
    "  return vec3(pedra, telha, luz);",
    "}",
    "void main(){",
    "  vec3 rd = normalize(uFrente + uLado*vUv.x*uTan.x + uCima*vUv.y*uTan.y);",
    "  vec3 col;",
    "  float az = atan(rd.x, rd.z);",
    "  if(rd.y > 0.0){",
    "    vec2 c = rd.xz/(rd.y + 0.16);",
    "    float n1 = fbm(c*0.9 + uTempo*vec2(0.020, 0.006));",
    "    float n2 = fbm(c*2.6 + uTempo*vec2(0.045, 0.012) + 4.0);",
    "    float nuv = n1*0.7 + n2*0.3;",
    "    col = mix(vec3(0.600, 0.625, 0.655), vec3(0.800, 0.815, 0.835), smoothstep(0.30, 0.75, nuv));",
    "    col = mix(col, vec3(0.500, 0.525, 0.560), smoothstep(0.55, 0.95, n2)*0.35);",
    "    col = mix(col, NEVOA, exp(-rd.y*7.0/uNeblina));",
    /* serras e arvoredo, quase apagados pela neblina */
    "    float s1 = 0.020 + 0.050*fbm(vec2(az*2.2, 3.0));",
    "    float s2 = 0.006 + 0.026*fbm(vec2(az*6.0, 9.0)) + 0.006*ruido(vec2(az*60.0, 1.0));",
    "    col = mix(col, mix(NEVOA, vec3(0.42, 0.46, 0.47), 0.20/uNeblina), smoothstep(s1 + 0.004, s1 - 0.004, rd.y));",
    /* o castelo no morro, entre as serras de trás e o arvoredo da frente */
    "    vec2 pc = vec2((az - uCastelo)/0.075, (rd.y + 0.010)/0.075);",
    "    if(abs(pc.x) < 4.2 && pc.y < 2.5){",
    "      float morro = 0.66*exp(-pc.x*pc.x/4.6) + 0.06*fbm(vec2(pc.x*2.5, 2.0)) - 0.05;",
    "      vec3 k = castelo(pc);",
    "      float sumindo = clamp(0.62/uNeblina, 0.0, 1.0);",
    "      vec3 pedraCor = vec3(0.335, 0.350, 0.375)*(0.86 + 0.24*fbm(pc*vec2(9.0, 5.0)));",
    "      pedraCor *= 0.92 + 0.14*smoothstep(-0.2, 0.2, sin(pc.x*9.0 + 1.0));",
    "      pedraCor = mix(pedraCor, NEVOA, 0.30*smoothstep(1.1, 0.35, pc.y));",
    "      col = mix(col, mix(NEVOA, pedraCor, sumindo), k.x);",
    "      col = mix(col, mix(NEVOA, vec3(0.250, 0.215, 0.215), sumindo), k.y);",
    "      col = mix(col, vec3(0.98, 0.80, 0.52), clamp(k.z, 0.0, 1.0)*k.x*0.55*(0.8 + 0.2*sin(uTempo*2.3 + pc.x*5.0)));",
    "      col = mix(col, mix(NEVOA, vec3(0.300, 0.350, 0.305), clamp(0.66/uNeblina, 0.0, 1.0)), smoothstep(morro + 0.02, morro - 0.02, pc.y));",
    "    }",
    "    col = mix(col, mix(NEVOA, vec3(0.30, 0.35, 0.31), 0.34/uNeblina), smoothstep(s2 + 0.003, s2 - 0.003, rd.y));",
    "  } else {",
    "    float t = uOlho.y/max(-rd.y, 0.0005);",
    "    vec2 g = uOlho.xz + rd.xz*t;",
    "    float w = rajada(g);",
    "    vec3 chao = mix(vec3(0.150, 0.190, 0.105), vec3(0.330, 0.385, 0.240), 0.25 + 0.6*w);",
    "    chao *= 0.80 + 0.40*fbm(g*0.6);",
    "    chao = mix(vec3(0.050, 0.065, 0.030), chao, smoothstep(2.0, 20.0, t));",
    "    col = mix(chao, NEVOA, bruma(t));",
    "  }",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  /* --- 2. O capim --------------------------------------------------------- */
  var V_CAPIM = COMUM + "\n" + [
    "attribute vec2 aV;",          /* lado (-1..1) e altura na folha (0..1) */
    "attribute vec4 aI;",          /* x, z, e dois sorteios */
    "attribute vec2 aJ;",          /* mais dois sorteios */
    "uniform mat4 uVP; uniform vec3 uOlho; uniform vec3 uLado; uniform float uVento;",
    "varying float vT; varying float vLado; varying float vBruma; varying float vVar; varying float vRaj; varying float vSeco;",
    "void main(){",
    "  vec3 base = vec3(aI.x, 0.0, aI.y);",
    "  float dist = length(base.xz - uOlho.xz);",
    "  float t = aV.y;",
    "  float alt = (0.50 + 0.62*aI.z)*(0.85 + 0.30*ruido(base.xz*0.22));",
    "  float larg = (0.011 + 0.010*aI.w)*(1.0 + dist*0.20);",
    "  float g = rajada(base.xz);",
    "  float a = (0.22 + 1.05*g)*uVento + 0.16*uVento*(0.4 + g)*sin(uTempo*(5.0 + 3.0*aJ.x) + aJ.y*6.283);",
    "  a = max(a, 0.05);",
    "  float s = a*t;",
    "  vec2 dirVento = normalize(vec2(1.0, 0.26) + 0.35*vec2(cos(aJ.y*6.283), sin(aJ.y*6.283)));",
    "  float deita = alt*(1.0 - cos(s))/a;",
    "  float sobe = alt*sin(s)/a;",
    "  vec3 pos = base + vec3(dirVento.x*deita, sobe, dirVento.y*deita);",
    "  vec2 torto = vec2(cos(aJ.x*6.283), sin(aJ.x*6.283));",
    "  pos.xz += torto*0.16*alt*t*t;",
    "  vec3 solta = vec3(torto.x, 0.0, torto.y);",
    "  vec3 dirLarg = normalize(mix(solta, uLado, 0.62));",
    "  pos += dirLarg*aV.x*larg*(1.0 - pow(t, 1.7));",
    "  vT = t; vLado = aV.x; vVar = aI.w; vRaj = g; vSeco = aJ.x;",
    "  vBruma = bruma(length(pos - uOlho));",
    "  gl_Position = uVP*vec4(pos, 1.0);",
    "}"
  ].join("\n");

  var F_CAPIM = [
    "precision highp float;",
    "const vec3 NEVOA = vec3(0.655, 0.675, 0.690);",
    "varying float vT; varying float vLado; varying float vBruma; varying float vVar; varying float vRaj; varying float vSeco;",
    "void main(){",
    "  vec3 raiz = vec3(0.060, 0.080, 0.035);",
    "  vec3 meio = vec3(0.185, 0.245, 0.120);",
    "  vec3 ponta = vec3(0.385, 0.440, 0.285);",
    "  vec3 col = mix(raiz, meio, smoothstep(0.0, 0.50, vT));",
    "  col = mix(col, ponta, smoothstep(0.40, 1.0, vT));",
    "  col = mix(col, vec3(0.470, 0.440, 0.270)*(0.35 + 0.65*vT), step(0.80, vSeco)*0.75);",
    "  col *= 0.66 + 0.60*vVar;",
    /* a folha é arredondada: mais clara no meio, mais escura nas bordas */
    "  float miolo = 1.0 - abs(vLado);",
    "  col *= 0.80 + 0.26*miolo;",
    /* folha deitada pela rajada pega a luz do céu e brilha molhada */
    "  col += vec3(0.085, 0.095, 0.080)*vRaj*vT;",
    "  col += vec3(0.50, 0.54, 0.56)*pow(miolo, 5.0)*0.16*vT*(0.3 + vRaj);",
    "  col = mix(col, NEVOA, vBruma);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  /* --- 3. A neblina que anda, por cima do capim --------------------------- */
  var F_NEVOA = COMUM + "\n" + [
    "varying vec2 vUv;",
    "uniform float uHorizonte;",
    "void main(){",
    "  float y = vUv.y - uHorizonte;",
    "  float faixa = smoothstep(-0.62, -0.05, y)*(1.0 - smoothstep(0.02, 0.30, y));",
    "  float n = fbm(vec2(vUv.x*1.6 - uTempo*0.060, y*4.5 + uTempo*0.012));",
    "  float m = fbm(vec2(vUv.x*3.8 - uTempo*0.130, y*9.0) + 5.0);",
    "  float a = faixa*smoothstep(0.34, 0.78, n*0.65 + m*0.35)*0.50*uNeblina;",
    "  vec2 q = vUv*0.5; float canto = dot(q, q);",
    "  gl_FragColor = vec4(mix(NEVOA, vec3(0.05, 0.06, 0.07), smoothstep(0.25, 0.60, canto)), clamp(a + smoothstep(0.22, 0.62, canto)*0.42*(1.0 - a), 0.0, 1.0));",
    "}"
  ].join("\n");

  /* --- 4. A chuva --------------------------------------------------------- */
  var V_CHUVA = [
    "precision highp float;",
    "attribute vec4 aR;",          /* três sorteios e a ponta (0 ou 1) */
    "uniform mat4 uVP; uniform vec3 uOlho; uniform vec3 uFrente; uniform float uTempo; uniform float uVento;",
    "varying float vA;",
    "void main(){",
    "  vec3 caixa = vec3(26.0, 9.0, 24.0);",
    "  vec3 vel = vec3(5.5*uVento, -10.5, 1.4*uVento)*(0.75 + 0.5*aR.z);",
    "  vec3 p = mod(aR.xyz*caixa + vel*uTempo, caixa) - vec3(13.0, 1.0, 1.0);",
    "  vec3 mundo = uOlho + vec3(p.x, p.y - uOlho.y + 0.2, p.z + 1.2);",
    "  mundo -= normalize(vel)*aR.w*(0.30 + 0.35*aR.x);",
    "  float d = length(mundo - uOlho);",
    "  vA = (0.07 + 0.24*smoothstep(22.0, 3.0, d))*(1.0 - aR.w*0.85);",
    "  gl_Position = uVP*vec4(mundo, 1.0);",
    "}"
  ].join("\n");

  var F_CHUVA = "precision mediump float; varying float vA; void main(){ gl_FragColor = vec4(0.90, 0.92, 0.94, vA); }";

  function programa(vs, fs, atributos) {
    function sombreador(tipo, texto) {
      var s = gl.createShader(tipo);
      gl.shaderSource(s, texto);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        if (window.console) { window.console.warn("fundo.js: " + gl.getShaderInfoLog(s)); }
        return null;
      }
      return s;
    }
    var a = sombreador(gl.VERTEX_SHADER, vs), b = sombreador(gl.FRAGMENT_SHADER, fs);
    if (!a || !b) { return null; }
    var p = gl.createProgram();
    gl.attachShader(p, a); gl.attachShader(p, b);
    atributos.forEach(function (nome, lugar) { gl.bindAttribLocation(p, lugar, nome); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      if (window.console) { window.console.warn("fundo.js: " + gl.getProgramInfoLog(p)); }
      return null;
    }
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  }

  var pFundo = programa(V_TELA, F_FUNDO, ["p"]);
  var pCapim = programa(V_CAPIM, F_CAPIM, ["aV", "aI", "aJ"]);
  var pNevoa = programa(V_TELA, F_NEVOA, ["p"]);
  var pChuva = programa(V_CHUVA, F_CHUVA, ["aR"]);
  if (!pFundo || !pCapim || !pNevoa || !pChuva) { return; }

  /* Sorteio com semente: o campo sai igual toda vez. */
  function sorteador(semente) {
    var s = semente >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* --- A câmera ----------------------------------------------------------- */
  var FOV = 52 * Math.PI / 180;       /* abertura vertical */
  var INCLINA = -0.105;               /* olhando um pouco para baixo */
  var olho = [0, ALTURA_DO_OLHO, 0];
  var frente = [0, Math.sin(INCLINA), Math.cos(INCLINA)];
  var lado = [1, 0, 0];
  var cima = [0, Math.cos(INCLINA), -Math.sin(INCLINA)];
  var VP = new Float32Array(16);
  var tanY = Math.tan(FOV / 2), tanX = tanY;

  function matrizes(aspecto, balanco) {
    tanX = tanY * aspecto;
    /* um balanço mínimo, de quem está em pé no vento */
    olho[0] = 0.05 * Math.sin(balanco * 0.31);
    olho[1] = ALTURA_DO_OLHO + 0.018 * Math.sin(balanco * 0.47 + 1.0);
    var perto = 0.1, longe = 400;
    var f = 1 / tanY;
    /* vista: eixos lado/cima/-frente */
    var ex = -(lado[0] * olho[0] + lado[1] * olho[1] + lado[2] * olho[2]);
    var ey = -(cima[0] * olho[0] + cima[1] * olho[1] + cima[2] * olho[2]);
    var ez = (frente[0] * olho[0] + frente[1] * olho[1] + frente[2] * olho[2]);
    var V = [lado[0], cima[0], -frente[0], 0, lado[1], cima[1], -frente[1], 0, lado[2], cima[2], -frente[2], 0, ex, ey, ez, 1];
    var P = [f / aspecto, 0, 0, 0, 0, f, 0, 0, 0, 0, (longe + perto) / (perto - longe), -1, 0, 0, 2 * longe * perto / (perto - longe), 0];
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        VP[c * 4 + r] = P[r] * V[c * 4] + P[4 + r] * V[c * 4 + 1] + P[8 + r] * V[c * 4 + 2] + P[12 + r] * V[c * 4 + 3];
      }
    }
  }

  /* --- A geometria -------------------------------------------------------- */
  var triTela = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triTela);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  /* uma folha: 4 andares, afinando até a ponta */
  var ANDARES = 4;
  var folha = [];
  for (var k = 0; k < ANDARES; k++) {
    var t0 = k / ANDARES, t1 = (k + 1) / ANDARES;
    if (k < ANDARES - 1) {
      folha.push(-1, t0, 1, t0, 1, t1, -1, t0, 1, t1, -1, t1);
    } else {
      folha.push(-1, t0, 1, t0, 0, t1);
    }
  }
  var VERT_FOLHA = folha.length / 2;
  var bufFolha = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufFolha);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(folha), gl.STATIC_DRAW);

  var bufCampo = gl.createBuffer();
  var plantadas = 0;
  function plantar(aspecto) {
    var acaso = sorteador(4242);
    var dados = new Float32Array(FOLHAS * 6);
    var meia = Math.tan(FOV / 2) * Math.max(aspecto, 0.6) * 1.12;
    for (var i = 0; i < FOLHAS; i++) {
      /* mais folhas perto, menos longe (onde a neblina já esconde) */
      var u = acaso();
      var z = 0.9 + (ALCANCE - 0.9) * Math.pow(u, 1.35);
      var x = (acaso() * 2 - 1) * (z * meia + 1.4);
      var o = i * 6;
      dados[o] = x; dados[o + 1] = z;
      dados[o + 2] = acaso(); dados[o + 3] = acaso(); dados[o + 4] = acaso(); dados[o + 5] = acaso();
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufCampo);
    gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
    plantadas = FOLHAS;
  }

  var bufChuva = gl.createBuffer();
  (function () {
    var acaso = sorteador(99);
    var d = new Float32Array(Math.max(1, CHUVA) * 8);
    for (var i = 0; i < CHUVA; i++) {
      var a = acaso(), b = acaso(), c = acaso();
      d.set([a, b, c, 0, a, b, c, 1], i * 8);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufChuva);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
  }());

  /* --- Só entra na página depois de tudo ter dado certo ------------------- */
  tela.className = "fundo-cena";
  tela.setAttribute("aria-hidden", "true");
  document.body.insertBefore(tela, document.body.firstChild);

  var orcamento = PIXELS, usar = FOLHAS, aspectoAtual = 1;
  /* No celular a cena já começa mais leve, para não esquentar o aparelho. */
  if (Math.min(window.innerWidth, window.innerHeight) < 700) {
    orcamento = Math.min(orcamento, 2600000);
    usar = Math.min(usar, 48000);
  }

  function comuns(prog, tempo) {
    gl.useProgram(prog.p);
    if (prog.u.uTempo) { gl.uniform1f(prog.u.uTempo, tempo); }
    if (prog.u.uNeblina) { gl.uniform1f(prog.u.uNeblina, NEBLINA); }
    if (prog.u.uVento) { gl.uniform1f(prog.u.uVento, VENTO); }
    if (prog.u.uOlho) { gl.uniform3fv(prog.u.uOlho, olho); }
    if (prog.u.uFrente) { gl.uniform3fv(prog.u.uFrente, frente); }
    if (prog.u.uLado) { gl.uniform3fv(prog.u.uLado, lado); }
    if (prog.u.uCima) { gl.uniform3fv(prog.u.uCima, cima); }
    if (prog.u.uTan) { gl.uniform2f(prog.u.uTan, tanX, tanY); }
    /* o castelo fica a meio caminho entre o centro e a borda esquerda, em
       qualquer formato de tela (no celular em pé o campo de visão é estreito) */
    if (prog.u.uCastelo) { gl.uniform1f(prog.u.uCastelo, (aspectoAtual < 1 ? -0.16 : -0.52) * Math.atan(tanX)); }
    if (prog.u.uVP) { gl.uniformMatrix4fv(prog.u.uVP, false, VP); }
  }

  function desenhar(segundos) {
    var tempo = segundos * (0.6 + 0.4 * VENTO);
    matrizes(aspectoAtual, segundos);

    /* 1. céu e chão ao longe */
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    comuns(pFundo, tempo);
    gl.bindBuffer(gl.ARRAY_BUFFER, triTela);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    /* 2. capim */
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    comuns(pCapim, tempo);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufFolha);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufCampo);
    gl.enableVertexAttribArray(1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16);
    inst.vertexAttribDivisorANGLE(1, 1);
    inst.vertexAttribDivisorANGLE(2, 1);
    inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, VERT_FOLHA, Math.min(usar, plantadas));
    inst.vertexAttribDivisorANGLE(1, 0);
    inst.vertexAttribDivisorANGLE(2, 0);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);

    /* 3. neblina por cima */
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    comuns(pNevoa, tempo);
    gl.uniform1f(pNevoa.u.uHorizonte, Math.tan(-INCLINA) / tanY);
    gl.bindBuffer(gl.ARRAY_BUFFER, triTela);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    /* 4. chuva */
    if (CHUVA > 0) {
      comuns(pChuva, segundos);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufChuva);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, CHUVA * 2);
    }
  }

  function medir() {
    var L = window.innerWidth, A = window.innerHeight;
    var fator = Math.min(window.devicePixelRatio || 1, Math.sqrt(orcamento / Math.max(1, L * A)));
    tela.width = Math.max(2, Math.round(L * fator));
    tela.height = Math.max(2, Math.round(A * fator));
    gl.viewport(0, 0, tela.width, tela.height);
    var aspecto = L / Math.max(1, A);
    if (Math.abs(aspecto - aspectoAtual) > 0.01 || !plantadas) { aspectoAtual = aspecto; plantar(aspecto); }
    if (parado) { desenhar(12); }
  }

  var ultimo = 0, pedido = 0, soma = 0, contados = 0;
  function laco(agora) {
    pedido = window.requestAnimationFrame(laco);
    if (agora - ultimo < 1000 / QUADROS_POR_SEGUNDO - 3) { return; }
    /* Mede a folga: se os quadros estão demorando, alivia sozinho, primeiro
       na nitidez e depois na quantidade de capim. */
    if (ultimo) {
      var demora = agora - ultimo;
      if (demora < 400) {
        soma += demora; contados += 1;
        if (contados >= 30) {
          if (soma / contados > 40) {
            if (orcamento > 2200000) { orcamento *= 0.6; medir(); }
            else if (usar > 30000) { usar = Math.round(usar * 0.7); }
            else if (orcamento > 500000) { orcamento *= 0.6; medir(); }
          }
          soma = 0; contados = 0;
        }
      }
    }
    ultimo = agora;
    desenhar(agora / 1000);
  }

  var espera = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(espera);
    espera = window.setTimeout(medir, 120);
  });

  /* Aba escondida não gasta bateria. */
  document.addEventListener("visibilitychange", function () {
    if (parado) { return; }
    window.cancelAnimationFrame(pedido);
    ultimo = 0; soma = 0; contados = 0;
    if (!document.hidden) { pedido = window.requestAnimationFrame(laco); }
  });

  medir();
  if (!parado) { pedido = window.requestAnimationFrame(laco); }
}());
