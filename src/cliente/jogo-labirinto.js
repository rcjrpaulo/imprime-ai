// Labirinto online: arraste o dedo pelo caminho, use as setas do teclado ou os botões.
import { iniciar, base } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';
import { paredesLabirinto } from '../lib/desenho.js';
import { podeMover } from '../lib/labirinto.js';

const LADO = 10; // cada casa ocupa 10 × 10 no desenho
const DIRECOES = { cima: [-1, 0], baixo: [1, 0], esquerda: [0, -1], direita: [0, 1] };
const TECLAS = {
  ArrowUp: DIRECOES.cima,
  ArrowDown: DIRECOES.baixo,
  ArrowLeft: DIRECOES.esquerda,
  ArrowRight: DIRECOES.direita,
  w: DIRECOES.cima,
  s: DIRECOES.baixo,
  a: DIRECOES.esquerda,
  d: DIRECOES.direita,
};

function quadroHtml(lab, rotulo) {
  const { colunas, linhas, fim } = lab;
  const W = colunas * LADO,
    H = linhas * LADO;
  const esp = Math.max(0.9, Math.min(1.6, 22 / colunas));
  return `<p class="titulo-jogo">Labirinto ${rotulo.toLowerCase()}: leve a bolinha até a estrela</p>
<div class="lbj"><svg viewBox="-3 -3 ${W + 6} ${H + 6}" role="img" aria-label="Labirinto. Use as setas do teclado para mover a bolinha.">
<rect width="${W}" height="${H}" fill="#fff"/>
<text x="${fim[1] * 10 + 5}" y="${fim[0] * 10 + 5}" dy=".36em" text-anchor="middle" font-size="7.5" fill="#d99a06">★</text>
<polyline id="lbj-rastro" fill="none" stroke="#e4572e" stroke-opacity=".5" stroke-width="${esp * 2.2}" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${paredesLabirinto(lab)}" fill="none" stroke="#1e2a3a" stroke-width="${esp}" stroke-linecap="round" stroke-linejoin="round"/>
<circle id="lbj-bola" r="3.1" fill="#e4572e" stroke="#8f2c0f" stroke-width=".6"/></svg>
<div class="direcional" aria-label="Mover"><button type="button" class="cima" data-d="-1,0" aria-label="Para cima">▲</button><button type="button" class="esq" data-d="0,-1" aria-label="Para a esquerda">◀</button><button type="button" class="baixo" data-d="1,0" aria-label="Para baixo">▼</button><button type="button" class="dir" data-d="0,1" aria-label="Para a direita">▶</button></div></div>`;
}

/** A bolinha e o caminho feito. Voltar pelo mesmo caminho apaga o rastro. */
function criarTrilha({ casas, fim }) {
  const trilha = [[0, 0]];
  let passos = 0;
  const atual = () => trilha[trilha.length - 1];
  const chegou = () => atual()[0] === fim[0] && atual()[1] === fim[1];
  const ir = (nl, nc) => {
    const [l, c] = atual();
    if (!podeMover(casas, l, c, nl, nc)) return false;
    const ant = trilha[trilha.length - 2];
    if (ant && ant[0] === nl && ant[1] === nc) trilha.pop();
    else trilha.push([nl, nc]);
    passos++;
    return true;
  };
  /** Anda até a próxima bifurcação, como quem corre por um corredor. */
  const correr = (dl, dc) => {
    let [l, c] = atual();
    if (!ir(l + dl, c + dc)) return false;
    for (let i = 0; i < 200 && !chegou(); i++) {
      [l, c] = atual();
      const saidas = Object.values(DIRECOES).filter(([a, b]) => podeMover(casas, l, c, l + a, c + b));
      if (saidas.length !== 2 || !ir(l + dl, c + dc)) break;
    }
    return true;
  };
  /** Segue o dedo casa por casa, primeiro na direção em que ele está mais longe. */
  const seguir = (al, ac) => {
    for (let i = 0; i < 6; i++) {
      const [l, c] = atual();
      if (al === l && ac === c) break;
      const dl = Math.sign(al - l),
        dc = Math.sign(ac - c);
      const maior = Math.abs(al - l) >= Math.abs(ac - c);
      if (!((maior && dl && ir(l + dl, c)) || (dc && ir(l, c + dc)) || (!maior && dl && ir(l + dl, c)))) break;
    }
  };
  return { atual, chegou, correr, seguir, passos: () => passos, casas: () => trilha };
}

function ligarArrasto(svg, { linhas, colunas }, aoArrastar) {
  let arrastando = false;
  const casaDoPonto = e => {
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * (colunas * LADO + 6) - 3,
      y = ((e.clientY - r.top) / r.height) * (linhas * LADO + 6) - 3;
    return [Math.floor(y / LADO), Math.floor(x / LADO)];
  };
  svg.addEventListener('pointerdown', e => {
    arrastando = true;
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  svg.addEventListener('pointermove', e => {
    if (arrastando) aoArrastar(...casaDoPonto(e));
  });
  const soltar = () => {
    arrastando = false;
  };
  svg.addEventListener('pointerup', soltar);
  svg.addEventListener('pointercancel', soltar);
}

/** Teclado na página inteira, até o jogo sair da tela. */
function ligarTeclado(palco, svg, correr) {
  const aoTeclar = e => {
    if (!palco.isConnected || !palco.contains(svg)) {
      document.removeEventListener('keydown', aoTeclar);
      return;
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const d = TECLAS[e.key];
    if (d) {
      e.preventDefault();
      correr(...d);
    }
  };
  document.addEventListener('keydown', aoTeclar);
}

iniciar({
  jogo: 'labirinto',
  padrao: { nivel: 'medio' },
  doDia: () => ({ nivel: 'medio' }),
  montar(ctx) {
    const { opts, palco } = ctx;
    const { lab, nv } = ATIVIDADES.labirinto.gerar({ s: ctx.semente, nivel: opts.nivel });
    ctx.imprimir(`${base}/labirinto/#${new URLSearchParams({ s: ctx.semente, nivel: opts.nivel })}`);
    palco.innerHTML = quadroHtml(lab, nv.rotulo);
    const svg = palco.querySelector('svg'),
      rastro = palco.querySelector('#lbj-rastro'),
      bola = palco.querySelector('#lbj-bola');
    const trilha = criarTrilha(lab);
    const centro = n => n * LADO + LADO / 2;
    const pintar = () => {
      const [l, c] = trilha.atual();
      const passos = trilha.passos();
      bola.setAttribute('cx', centro(c));
      bola.setAttribute('cy', centro(l));
      rastro.setAttribute(
        'points',
        trilha
          .casas()
          .map(([a, b]) => `${centro(b)},${centro(a)}`)
          .join(' ')
      );
      ctx.info(`${passos} passo${passos === 1 ? '' : 's'}`);
      if (trilha.chegou())
        ctx.terminar(`Você chegou em ${passos} passos (o caminho mais curto tem ${lab.solucao.length - 1}).`);
    };
    const correr = (dl, dc) => {
      if (trilha.correr(dl, dc)) pintar();
    };
    palco.querySelector('.direcional').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) correr(...b.dataset.d.split(',').map(Number));
    });
    ligarTeclado(palco, svg, correr);
    ligarArrasto(svg, lab, (l, c) => {
      trilha.seguir(l, c);
      pintar();
    });
    pintar();
  },
});
