// Labirinto online: arraste o dedo pelo caminho, use as setas do teclado ou os botões.
import { iniciar, base } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';
import { paredesLabirinto } from '../lib/desenho.js';
import { podeMover } from '../lib/labirinto.js';

iniciar({
  jogo: 'labirinto',
  padrao: { nivel: 'medio' },
  doDia: () => ({ nivel: 'medio' }),
  montar(ctx) {
    const { opts, palco } = ctx;
    const { lab, nv } = ATIVIDADES.labirinto.gerar({ s: ctx.semente, nivel: opts.nivel });
    const { linhas, colunas, casas, fim } = lab;
    ctx.imprimir(`${base}/labirinto/#${new URLSearchParams({ s: ctx.semente, nivel: opts.nivel })}`);
    const W = colunas * 10,
      H = linhas * 10;
    const esp = Math.max(0.9, Math.min(1.6, 22 / colunas));
    palco.innerHTML = `<p class="titulo-jogo">Labirinto ${nv.rotulo.toLowerCase()}: leve a bolinha até a estrela</p>
<div class="lbj"><svg viewBox="-3 -3 ${W + 6} ${H + 6}" role="img" aria-label="Labirinto. Use as setas do teclado para mover a bolinha.">
<rect width="${W}" height="${H}" fill="#fff"/>
<text x="${fim[1] * 10 + 5}" y="${fim[0] * 10 + 5}" dy=".36em" text-anchor="middle" font-size="7.5" fill="#d99a06">★</text>
<polyline id="lbj-rastro" fill="none" stroke="#e4572e" stroke-opacity=".5" stroke-width="${esp * 2.2}" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${paredesLabirinto(lab)}" fill="none" stroke="#1e2a3a" stroke-width="${esp}" stroke-linecap="round" stroke-linejoin="round"/>
<circle id="lbj-bola" r="3.1" fill="#e4572e" stroke="#8f2c0f" stroke-width=".6"/></svg>
<div class="direcional" aria-label="Mover"><button type="button" class="cima" data-d="-1,0" aria-label="Para cima">▲</button><button type="button" class="esq" data-d="0,-1" aria-label="Para a esquerda">◀</button><button type="button" class="baixo" data-d="1,0" aria-label="Para baixo">▼</button><button type="button" class="dir" data-d="0,1" aria-label="Para a direita">▶</button></div></div>`;
    const svg = palco.querySelector('svg'),
      rastro = palco.querySelector('#lbj-rastro'),
      bola = palco.querySelector('#lbj-bola');
    const trilha = [[0, 0]];
    let passos = 0;
    const pintar = () => {
      const [l, c] = trilha[trilha.length - 1];
      bola.setAttribute('cx', c * 10 + 5);
      bola.setAttribute('cy', l * 10 + 5);
      rastro.setAttribute('points', trilha.map(([a, b]) => `${b * 10 + 5},${a * 10 + 5}`).join(' '));
      ctx.info(`${passos} passo${passos === 1 ? '' : 's'}`);
      if (l === fim[0] && c === fim[1])
        ctx.terminar(`Você chegou em ${passos} passos (o caminho mais curto tem ${lab.solucao.length - 1}).`);
    };
    const ir = (nl, nc) => {
      const [l, c] = trilha[trilha.length - 1];
      if (!podeMover(casas, l, c, nl, nc)) return false;
      const ant = trilha[trilha.length - 2];
      if (ant && ant[0] === nl && ant[1] === nc) trilha.pop();
      else trilha.push([nl, nc]);
      passos++;
      return true;
    };
    // Teclas e botões: anda até a próxima bifurcação, como quem corre por um corredor
    const correr = (dl, dc) => {
      let [l, c] = trilha[trilha.length - 1];
      if (!ir(l + dl, c + dc)) return;
      for (let i = 0; i < 200; i++) {
        [l, c] = trilha[trilha.length - 1];
        if (l === fim[0] && c === fim[1]) break;
        const saidas = [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ].filter(([a, b]) => podeMover(casas, l, c, l + a, c + b));
        if (saidas.length !== 2 || !podeMover(casas, l, c, l + dl, c + dc)) break;
        ir(l + dl, c + dc);
      }
      pintar();
    };
    palco.querySelector('.direcional').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) correr(...b.dataset.d.split(',').map(Number));
    });
    const teclas = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      w: [-1, 0],
      s: [1, 0],
      a: [0, -1],
      d: [0, 1],
    };
    const aoTeclar = e => {
      if (!palco.isConnected || !palco.contains(svg)) {
        document.removeEventListener('keydown', aoTeclar);
        return;
      }
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const d = teclas[e.key];
      if (d) {
        e.preventDefault();
        correr(...d);
      }
    };
    document.addEventListener('keydown', aoTeclar);
    // Arrasto: a bolinha segue o dedo, casa por casa
    let arrastando = false;
    const casaDoPonto = e => {
      const r = svg.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * (W + 6) - 3,
        y = ((e.clientY - r.top) / r.height) * (H + 6) - 3;
      return [Math.floor(y / 10), Math.floor(x / 10)];
    };
    svg.addEventListener('pointerdown', e => {
      arrastando = true;
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener('pointermove', e => {
      if (!arrastando) return;
      const [al, ac] = casaDoPonto(e);
      for (let i = 0; i < 6; i++) {
        const [l, c] = trilha[trilha.length - 1];
        if (al === l && ac === c) break;
        const dl = Math.sign(al - l),
          dc = Math.sign(ac - c);
        const maior = Math.abs(al - l) >= Math.abs(ac - c);
        if (!((maior && dl && ir(l + dl, c)) || (dc && ir(l, c + dc)) || (!maior && dl && ir(l + dl, c)))) break;
      }
      pintar();
    });
    const soltar = () => {
      arrastando = false;
    };
    svg.addEventListener('pointerup', soltar);
    svg.addEventListener('pointercancel', soltar);
    pintar();
  },
});
