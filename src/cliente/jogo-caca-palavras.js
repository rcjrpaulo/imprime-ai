// Caça-palavras online: arraste do começo ao fim da palavra, ou toque na primeira e na última letra.
import { iniciar, base, buscarJson } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';
import { celulasDaPalavra } from '../lib/caca-palavras.js';
import { hashTexto } from '../lib/rng.js';

const CORES = ['#e4572e', '#2f6fb7', '#2f9e6e', '#d99a06', '#7a58c7', '#d9488b', '#0f8a94', '#6c9a1f'];
const SVG = 'http://www.w3.org/2000/svg';

const SETAS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

const quadroHtml = (linhas, colunas) => `<p class="titulo-jogo"></p>
<div class="cpj"><div class="cpj-quadro" id="cpj-quadro"><div class="cpj-grade" role="grid" aria-label="Diagrama de letras"></div>
<svg viewBox="0 0 ${Number(colunas)} ${Number(linhas)}" preserveAspectRatio="none" aria-hidden="true"><g id="cpj-achadas"></g><line id="cpj-previa" stroke="#1e2a3a" stroke-opacity=".28" stroke-width=".74" stroke-linecap="round" visibility="hidden"/></svg></div>
<ul class="cpj-lista" aria-label="Palavras para encontrar"></ul></div>`;

function desenharGrade(elGrade, grade) {
  const botoes = [];
  grade.forEach((linha, l) =>
    linha.forEach((letra, c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = letra;
      b.dataset.l = l;
      b.dataset.c = c;
      b.setAttribute('aria-label', `${letra}, linha ${l + 1}, coluna ${c + 1}`);
      b.tabIndex = l === 0 && c === 0 ? 0 : -1;
      elGrade.appendChild(b);
      botoes.push(b);
    })
  );
  return botoes;
}

/** Ajusta o fim do risco para a direção válida mais próxima (horizontal, vertical ou diagonal), sem sair da grade. */
function reta(a, b, linhas, colunas) {
  const dl = b.l - a.l,
    dc = b.c - a.c;
  if (!dl && !dc) return { ...a, fl: a.l, fc: a.c, n: 1, pl: 0, pc: 0 };
  const ang = Math.round(Math.atan2(dl, dc) / (Math.PI / 4));
  const pl = [0, 1, 1, 1, 0, -1, -1, -1][(ang + 8) % 8],
    pc = [1, 1, 0, -1, -1, -1, 0, 1][(ang + 8) % 8];
  let n = Math.max(Math.abs(dl), Math.abs(dc));
  while (n > 0 && (a.l + pl * n < 0 || a.l + pl * n >= linhas || a.c + pc * n < 0 || a.c + pc * n >= colunas)) n--;
  return { ...a, fl: a.l + pl * n, fc: a.c + pc * n, n: n + 1, pl, pc };
}

/** O risco cobre a palavra inteira? Vale do começo para o fim e do fim para o começo. */
function cobre(risco, celulas) {
  if (celulas.length !== risco.n) return false;
  const ini = `${risco.l},${risco.c}`,
    fim = `${risco.fl},${risco.fc}`;
  const p0 = celulas[0].join(','),
    p1 = celulas[celulas.length - 1].join(',');
  return (p0 === ini && p1 === fim) || (p0 === fim && p1 === ini);
}

function marcaDaPalavra(celulas, cor) {
  const [l0, c0] = celulas[0],
    [l1, c1] = celulas[celulas.length - 1];
  const linha = document.createElementNS(SVG, 'line');
  const atributos = {
    x1: c0 + 0.5,
    y1: l0 + 0.5,
    x2: c1 + 0.5,
    y2: l1 + 0.5,
    stroke: cor,
    'stroke-opacity': 0.42,
    'stroke-width': 0.74,
    'stroke-linecap': 'round',
  };
  for (const [k, v] of Object.entries(atributos)) linha.setAttribute(k, v);
  return linha;
}

/** Lista de palavras e contagem. Devolve tentar(risco): marca a palavra se o risco cobrir uma que falta. */
function criarBusca(palco, palavras, ctx) {
  const lista = palco.querySelector('.cpj-lista'),
    gAchadas = palco.querySelector('#cpj-achadas');
  const itens = palavras.map(pal => {
    const li = document.createElement('li');
    li.textContent = pal.texto;
    li.dataset.chave = pal.chave;
    lista.appendChild(li);
    return { li, achada: false, celulas: celulasDaPalavra(pal) };
  });
  let achadas = 0;
  const progresso = () => ctx.info(`${achadas} de ${itens.length} palavras`);
  progresso();
  return risco => {
    const item = itens.find(it => !it.achada && cobre(risco, it.celulas));
    if (!item) return;
    item.achada = true;
    item.li.classList.add('achada');
    gAchadas.appendChild(marcaDaPalavra(item.celulas, CORES[achadas % CORES.length]));
    achadas++;
    progresso();
    if (achadas === itens.length) ctx.terminar(`Você encontrou as ${itens.length} palavras.`);
  };
}

/** Toque em duas letras: a primeira fica destacada (âncora) até a segunda. */
function criarToque(botaoDe, riscar) {
  let ancora = null;
  const soltar = () => {
    if (ancora) botaoDe(ancora).classList.remove('ancora');
    ancora = null;
  };
  const tocar = cel => {
    if (!ancora) {
      ancora = cel;
      botaoDe(cel).classList.add('ancora');
      return;
    }
    const a = ancora;
    soltar();
    if (a.l !== cel.l || a.c !== cel.c) riscar(a, cel);
  };
  return { tocar, soltar };
}

function ligarArrasto(palco, { linhas, colunas }, toque, riscar) {
  const quadro = palco.querySelector('#cpj-quadro'),
    elGrade = palco.querySelector('.cpj-grade'),
    previa = palco.querySelector('#cpj-previa');
  let arrasto = null;
  const celulaDoPonto = (x, y) => {
    const r = elGrade.getBoundingClientRect();
    const c = Math.min(colunas - 1, Math.max(0, Math.floor(((x - r.left) / r.width) * colunas)));
    const l = Math.min(linhas - 1, Math.max(0, Math.floor(((y - r.top) / r.height) * linhas)));
    return { l, c };
  };
  const desenharPrevia = r => {
    previa.setAttribute('x1', r.c + 0.5);
    previa.setAttribute('y1', r.l + 0.5);
    previa.setAttribute('x2', r.fc + 0.5);
    previa.setAttribute('y2', r.fl + 0.5);
    previa.setAttribute('visibility', 'visible');
  };
  quadro.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrasto = { ini: celulaDoPonto(e.clientX, e.clientY), moveu: false };
    quadro.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  quadro.addEventListener('pointermove', e => {
    if (!arrasto) return;
    const cel = celulaDoPonto(e.clientX, e.clientY);
    if (cel.l !== arrasto.ini.l || cel.c !== arrasto.ini.c) arrasto.moveu = true;
    if (arrasto.moveu) desenharPrevia(reta(arrasto.ini, cel, linhas, colunas));
  });
  quadro.addEventListener('pointerup', e => {
    if (!arrasto) return;
    const cel = celulaDoPonto(e.clientX, e.clientY);
    previa.setAttribute('visibility', 'hidden');
    const a = arrasto;
    arrasto = null;
    if (a.moveu && (cel.l !== a.ini.l || cel.c !== a.ini.c)) {
      toque.soltar();
      riscar(a.ini, cel);
    } else toque.tocar(a.ini);
  });
  quadro.addEventListener('pointercancel', () => {
    arrasto = null;
    previa.setAttribute('visibility', 'hidden');
  });
}

/** Teclado: setas andam pelo diagrama; Enter ou espaço marca a primeira e depois a última letra. */
function ligarTeclado(elGrade, { linhas, colunas }, botaoDe, toque) {
  elGrade.addEventListener('keydown', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const l = Number(b.dataset.l),
      c = Number(b.dataset.c);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toque.tocar({ l, c });
      return;
    }
    const mov = SETAS[e.key];
    if (!mov) return;
    e.preventDefault();
    b.tabIndex = -1;
    const alvo = botaoDe({
      l: Math.min(linhas - 1, Math.max(0, l + mov[0])),
      c: Math.min(colunas - 1, Math.max(0, c + mov[1])),
    });
    alvo.tabIndex = 0;
    alvo.focus();
  });
}

iniciar({
  jogo: 'caca-palavras',
  padrao: { tema: 'animais', nivel: 'medio', tam: 'm', lista: '' },
  async doDia(data) {
    const indice = await buscarJson('/dados/temas.json');
    const escolhido = indice[hashTexto(`tema-do-dia:${data}`) % indice.length];
    return { tema: escolhido.slug, nivel: 'medio', tam: 'm', lista: '' };
  },
  async montar(ctx) {
    const { opts, palco } = ctx;
    const dadosTema = opts.lista ? null : await buscarJson(`/dados/tema/${opts.tema}.json`);
    if (!ctx.atual()) return;
    const p = {
      ...ATIVIDADES['caca-palavras'].padrao,
      s: ctx.semente,
      nivel: opts.nivel,
      tam: opts.tam,
      lista: opts.lista || '',
    };
    const { jogo } = ATIVIDADES['caca-palavras'].gerar(p, { tema: dadosTema });
    ctx.imprimir(
      dadosTema
        ? `${base}/caca-palavras/${opts.tema}/#${new URLSearchParams({ s: ctx.semente, nivel: opts.nivel, tam: opts.tam })}`
        : `${base}/caca-palavras/#${new URLSearchParams({ s: ctx.semente, nivel: opts.nivel, tam: opts.tam, lista: opts.lista })}`
    );

    palco.innerHTML = quadroHtml(jogo.linhas, jogo.colunas);
    palco.querySelector('.titulo-jogo').textContent = dadosTema ? `Tema: ${dadosTema.titulo}` : 'Lista personalizada';
    const elGrade = palco.querySelector('.cpj-grade');
    elGrade.style.setProperty('--c', jogo.colunas);
    const botoes = desenharGrade(elGrade, jogo.grade);
    const botaoDe = ({ l, c }) => botoes[l * jogo.colunas + c];
    const tentar = criarBusca(palco, jogo.palavras, ctx);
    const riscar = (a, b) => tentar(reta(a, b, jogo.linhas, jogo.colunas));
    const toque = criarToque(botaoDe, riscar);
    ligarArrasto(palco, jogo, toque, riscar);
    ligarTeclado(elGrade, jogo, botaoDe, toque);
  },
});
