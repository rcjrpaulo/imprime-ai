// Sudoku online com teclado numérico na tela, destaque de conflitos e progresso salvo no aparelho.
import { iniciar, base, guardar } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';

const ROTULOS = { facil: 'fácil', medio: 'médio', dificil: 'difícil' };

/** O progresso salvo é conferido antes de usar: só números inteiros de 0 a n, na quantidade certa. */
function valoresIniciais(salvo, { n, enunciado }) {
  const valido = v => (Number.isInteger(v) && v >= 0 && v <= n ? v : 0);
  return Array.isArray(salvo) && salvo.length === n * n
    ? enunciado.map((v, i) => v || valido(salvo[i]))
    : enunciado.slice();
}

function desenharGrade(elGrade, { n, bl, bc, enunciado }) {
  elGrade.style.setProperty('--n', n);
  return enunciado.map((dada, i) => {
    const b = document.createElement('button');
    const l = Math.floor(i / n),
      c = i % n;
    b.type = 'button';
    b.dataset.i = i;
    if (dada) b.classList.add('dada');
    if ((c + 1) % bc === 0 && c < n - 1) b.classList.add('bd');
    if ((l + 1) % bl === 0 && l < n - 1) b.classList.add('bb');
    elGrade.appendChild(b);
    return b;
  });
}

function desenharTeclado(teclado, n) {
  teclado.style.setProperty('--t', n === 6 ? 4 : 5);
  for (let v = 0; v <= n; v++) {
    const t = document.createElement('button');
    t.type = 'button';
    t.dataset.v = (v + 1) % (n + 1); // 1..n e, por último, 0 (apagar)
    if (t.dataset.v === '0') {
      t.className = 'larga';
      t.textContent = 'Apagar';
    } else t.textContent = t.dataset.v;
    teclado.appendChild(t);
  }
}

/** Duas casas na mesma linha, coluna ou bloco não podem ter o mesmo número. */
function criarVizinhanca({ n, bl, bc }) {
  const bloco = i => Math.floor(Math.floor(i / n) / bl) * bl + Math.floor((i % n) / bc);
  return (a, b) => Math.floor(a / n) === Math.floor(b / n) || a % n === b % n || bloco(a) === bloco(b);
}

function recado(vazias, conflitos) {
  if (vazias) return `Faltam ${vazias} casa${vazias === 1 ? '' : 's'}`;
  return conflitos ? 'Há números repetidos: confira as casas em vermelho' : 'Completo!';
}

/** Casa para onde a seta leva, ou a mesma quando sairia da grade (ou da linha, nas setas de lado). */
function casaAoLado(sel, mov, n) {
  const novo = sel + mov;
  const trocouDeLinha = Math.abs(mov) === 1 && Math.floor(novo / n) !== Math.floor(sel / n);
  return novo >= 0 && novo < n * n && !trocouDeLinha ? novo : sel;
}

iniciar({
  jogo: 'sudoku',
  padrao: { tam: '9', nivel: 'facil' },
  doDia(data) {
    const dia = new Date(`${data}T12:00:00`).getDay();
    return { tam: '9', nivel: dia === 0 || dia === 6 ? 'dificil' : dia <= 2 ? 'facil' : 'medio' };
  },
  montar(ctx) {
    const { opts, palco } = ctx;
    const [sud] = ATIVIDADES.sudoku.gerar({ s: ctx.semente, tam: opts.tam, nivel: opts.nivel, q: '1' });
    const { n } = sud;
    ctx.imprimir(
      `${base}/sudoku/#${new URLSearchParams({ s: ctx.semente, tam: String(n), nivel: sud.nivel, q: '1' })}`
    );
    const chave = `imprimeai:sudoku:${ctx.semente}:${n}:${sud.nivel}`;
    const valores = valoresIniciais(guardar.ler(chave), sud);
    let sel = valores.findIndex(v => !v);

    palco.innerHTML = `<p class="titulo-jogo">Sudoku ${n} × ${n}, nível ${ROTULOS[sud.nivel]}</p>
<div class="sdj"><div class="sdj-grade" role="grid" aria-label="Sudoku"></div>
<div class="teclado" aria-label="Números"></div></div>`;
    const elGrade = palco.querySelector('.sdj-grade'),
      teclado = palco.querySelector('.teclado');
    const casas = desenharGrade(elGrade, sud);
    desenharTeclado(teclado, n);
    const mesmaArea = criarVizinhanca(sud);

    function pintarCasa(b, i) {
      const v = valores[i];
      const outra = sel >= 0 && i !== sel;
      const conflito = !!v && valores.some((o, j) => j !== i && o === v && mesmaArea(i, j));
      b.textContent = v || '';
      b.classList.toggle('conflito', conflito);
      b.classList.toggle('sel', i === sel);
      b.classList.toggle('vizinha', outra && mesmaArea(i, sel));
      b.classList.toggle('igual', outra && !!v && v === valores[sel]);
      b.setAttribute(
        'aria-label',
        `Linha ${Math.floor(i / n) + 1}, coluna ${(i % n) + 1}: ${v || 'vazia'}${sud.enunciado[i] ? ' (fixa)' : ''}`
      );
      return conflito;
    }
    function pintar() {
      const conflitos = casas.map(pintarCasa).filter(Boolean).length;
      const vazias = valores.filter(v => !v).length;
      ctx.info(recado(vazias, conflitos));
      if (!vazias && !conflitos && valores.every((v, i) => v === sud.solucao[i]))
        ctx.terminar(`Sudoku ${n} × ${n} resolvido.`);
    }
    function por(v) {
      if (sel < 0 || sud.enunciado[sel]) return;
      valores[sel] = v;
      guardar.gravar(chave, valores);
      pintar();
    }
    elGrade.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      sel = Number(b.dataset.i);
      pintar();
    });
    teclado.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) por(Number(b.dataset.v));
    });
    // No quadro deste jogo, e não no palco: o palco continua na tela quando começa outro jogo.
    palco.querySelector('.sdj').addEventListener('keydown', e => {
      if (sel < 0) return;
      const mov = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (mov) {
        const novo = casaAoLado(sel, mov, n);
        if (novo !== sel) {
          sel = novo;
          pintar();
          casas[sel].focus();
        }
        e.preventDefault();
      } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= n) {
        por(Number(e.key));
        e.preventDefault();
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        por(0);
        e.preventDefault();
      }
    });
    pintar();
  },
});
