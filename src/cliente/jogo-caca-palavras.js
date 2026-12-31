// Caça-palavras online: arraste do começo ao fim da palavra, ou toque na primeira e na última letra.
import { iniciar, base, buscarJson } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';
import { celulasDaPalavra } from '../lib/caca-palavras.js';
import { hashTexto } from '../lib/rng.js';

const CORES = ['#e4572e', '#2f6fb7', '#2f9e6e', '#d99a06', '#7a58c7', '#d9488b', '#0f8a94', '#6c9a1f'];
const SVG = 'http://www.w3.org/2000/svg';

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
    const { linhas, colunas, grade, palavras } = jogo;
    ctx.imprimir(
      dadosTema
        ? `${base}/caca-palavras/${opts.tema}/#${new URLSearchParams({ s: ctx.semente, nivel: opts.nivel, tam: opts.tam })}`
        : `${base}/caca-palavras/#${new URLSearchParams({ s: ctx.semente, nivel: opts.nivel, tam: opts.tam, lista: opts.lista })}`
    );

    palco.innerHTML = `<p class="titulo-jogo"></p>
<div class="cpj"><div class="cpj-quadro" id="cpj-quadro"><div class="cpj-grade" role="grid" aria-label="Diagrama de letras"></div>
<svg viewBox="0 0 ${Number(colunas)} ${Number(linhas)}" preserveAspectRatio="none" aria-hidden="true"><g id="cpj-achadas"></g><line id="cpj-previa" stroke="#1e2a3a" stroke-opacity=".28" stroke-width=".74" stroke-linecap="round" visibility="hidden"/></svg></div>
<ul class="cpj-lista" aria-label="Palavras para encontrar"></ul></div>`;
    palco.querySelector('.titulo-jogo').textContent = dadosTema ? `Tema: ${dadosTema.titulo}` : 'Lista personalizada';
    const elGrade = palco.querySelector('.cpj-grade'),
      quadro = palco.querySelector('#cpj-quadro');
    elGrade.style.setProperty('--c', colunas);
    const previa = palco.querySelector('#cpj-previa'),
      gAchadas = palco.querySelector('#cpj-achadas'),
      lista = palco.querySelector('.cpj-lista');
    const botoes = [];
    for (let l = 0; l < linhas; l++)
      for (let c = 0; c < colunas; c++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = grade[l][c];
        b.dataset.l = l;
        b.dataset.c = c;
        b.setAttribute('aria-label', `${grade[l][c]}, linha ${l + 1}, coluna ${c + 1}`);
        b.tabIndex = l === 0 && c === 0 ? 0 : -1;
        elGrade.appendChild(b);
        botoes.push(b);
      }
    const itens = palavras.map(pal => {
      const li = document.createElement('li');
      li.textContent = pal.texto;
      li.dataset.chave = pal.chave;
      lista.appendChild(li);
      return { ...pal, li, achada: false, celulas: celulasDaPalavra(pal) };
    });
    let achadas = 0;
    const progresso = () => ctx.info(`${achadas} de ${itens.length} palavras`);
    progresso();

    const reta = (a, b) => {
      // Ajusta o fim para a direção válida mais próxima (horizontal, vertical ou diagonal)
      const dl = b.l - a.l,
        dc = b.c - a.c;
      if (!dl && !dc) return { ...a, fl: a.l, fc: a.c, n: 1, pl: 0, pc: 0 };
      const ang = Math.round(Math.atan2(dl, dc) / (Math.PI / 4));
      const pl = [0, 1, 1, 1, 0, -1, -1, -1][(ang + 8) % 8],
        pc = [1, 1, 0, -1, -1, -1, 0, 1][(ang + 8) % 8];
      let n = Math.max(Math.abs(dl), Math.abs(dc));
      while (n > 0 && (a.l + pl * n < 0 || a.l + pl * n >= linhas || a.c + pc * n < 0 || a.c + pc * n >= colunas)) n--;
      return { ...a, fl: a.l + pl * n, fc: a.c + pc * n, n: n + 1, pl, pc };
    };
    const tentar = (a, b) => {
      const r = reta(a, b);
      const ini = `${r.l},${r.c}`,
        fimCel = `${r.fl},${r.fc}`;
      const item = itens.find(
        it =>
          !it.achada &&
          it.celulas.length === r.n &&
          (() => {
            const p0 = it.celulas[0].join(','),
              p1 = it.celulas[it.celulas.length - 1].join(',');
            return (p0 === ini && p1 === fimCel) || (p0 === fimCel && p1 === ini);
          })()
      );
      if (!item) return false;
      item.achada = true;
      achadas++;
      item.li.classList.add('achada');
      const [l0, c0] = item.celulas[0],
        [l1, c1] = item.celulas[item.celulas.length - 1];
      const ln = document.createElementNS(SVG, 'line');
      for (const [k, v] of Object.entries({
        x1: c0 + 0.5,
        y1: l0 + 0.5,
        x2: c1 + 0.5,
        y2: l1 + 0.5,
        stroke: CORES[(achadas - 1) % CORES.length],
        'stroke-opacity': 0.42,
        'stroke-width': 0.74,
        'stroke-linecap': 'round',
      }))
        ln.setAttribute(k, v);
      gAchadas.appendChild(ln);
      progresso();
      if (achadas === itens.length) ctx.terminar(`Você encontrou as ${itens.length} palavras.`);
      return true;
    };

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
    let arrasto = null,
      ancora = null;
    const soltarAncora = () => {
      if (ancora) botoes[ancora.l * colunas + ancora.c].classList.remove('ancora');
      ancora = null;
    };
    const toque = cel => {
      if (!ancora) {
        ancora = cel;
        botoes[cel.l * colunas + cel.c].classList.add('ancora');
        return;
      }
      const a = ancora;
      soltarAncora();
      if (a.l !== cel.l || a.c !== cel.c) tentar(a, cel);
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
      if (arrasto.moveu) desenharPrevia(reta(arrasto.ini, cel));
    });
    const fimArrasto = e => {
      if (!arrasto) return;
      const cel = celulaDoPonto(e.clientX, e.clientY);
      previa.setAttribute('visibility', 'hidden');
      const a = arrasto;
      arrasto = null;
      if (a.moveu && (cel.l !== a.ini.l || cel.c !== a.ini.c)) {
        soltarAncora();
        tentar(a.ini, cel);
      } else toque(a.ini);
    };
    quadro.addEventListener('pointerup', fimArrasto);
    quadro.addEventListener('pointercancel', () => {
      arrasto = null;
      previa.setAttribute('visibility', 'hidden');
    });
    // Teclado: setas andam pelo diagrama; Enter ou espaço marca a primeira e depois a última letra
    elGrade.addEventListener('keydown', e => {
      const b = e.target.closest('button');
      if (!b) return;
      let l = Number(b.dataset.l),
        c = Number(b.dataset.c);
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toque({ l, c });
        return;
      }
      const mov = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      if (!mov) return;
      e.preventDefault();
      l = Math.min(linhas - 1, Math.max(0, l + mov[0]));
      c = Math.min(colunas - 1, Math.max(0, c + mov[1]));
      b.tabIndex = -1;
      const alvo = botoes[l * colunas + c];
      alvo.tabIndex = 0;
      alvo.focus();
    });
  },
});
