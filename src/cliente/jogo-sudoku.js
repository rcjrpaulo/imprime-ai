// Sudoku online com teclado numérico na tela, destaque de conflitos e progresso salvo no aparelho.
import { iniciar, base, guardar } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';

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
    const { n, bl, bc } = sud;
    ctx.imprimir(
      `${base}/sudoku/#${new URLSearchParams({ s: ctx.semente, tam: String(n), nivel: sud.nivel, q: '1' })}`
    );
    const chave = `imprimeai:sudoku:${ctx.semente}:${n}:${sud.nivel}`;
    const salvo = guardar.ler(chave);
    // O progresso salvo é conferido antes de usar: só números inteiros de 0 a n, na quantidade certa.
    const valido = v => (Number.isInteger(v) && v >= 0 && v <= n ? v : 0);
    const valores =
      Array.isArray(salvo) && salvo.length === n * n
        ? sud.enunciado.map((v, i) => v || valido(salvo[i]))
        : sud.enunciado.slice();
    let sel = valores.findIndex(v => !v);

    palco.innerHTML = `<p class="titulo-jogo">Sudoku ${n} × ${n}, nível ${{ facil: 'fácil', medio: 'médio', dificil: 'difícil' }[sud.nivel]}</p>
<div class="sdj"><div class="sdj-grade" role="grid" aria-label="Sudoku"></div>
<div class="teclado" aria-label="Números"></div></div>`;
    const elGrade = palco.querySelector('.sdj-grade'),
      teclado = palco.querySelector('.teclado');
    elGrade.style.setProperty('--n', n);
    teclado.style.setProperty('--t', n === 6 ? 4 : 5);
    const casas = valores.map((_, i) => {
      const b = document.createElement('button');
      const l = Math.floor(i / n),
        c = i % n;
      b.type = 'button';
      b.dataset.i = i;
      if (sud.enunciado[i]) b.classList.add('dada');
      if ((c + 1) % bc === 0 && c < n - 1) b.classList.add('bd');
      if ((l + 1) % bl === 0 && l < n - 1) b.classList.add('bb');
      elGrade.appendChild(b);
      return b;
    });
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

    const bloco = i => Math.floor(Math.floor(i / n) / bl) * bl + Math.floor((i % n) / bc);
    const mesmaArea = (a, b) => Math.floor(a / n) === Math.floor(b / n) || a % n === b % n || bloco(a) === bloco(b);
    function pintar() {
      let vazias = 0,
        conflitos = 0;
      casas.forEach((b, i) => {
        const v = valores[i];
        b.textContent = v || '';
        const conflito = v && valores.some((o, j) => j !== i && o === v && mesmaArea(i, j));
        b.classList.toggle('conflito', !!conflito);
        b.classList.toggle('sel', i === sel);
        b.classList.toggle('vizinha', sel >= 0 && i !== sel && mesmaArea(i, sel));
        b.classList.toggle('igual', sel >= 0 && i !== sel && v && v === valores[sel]);
        b.setAttribute(
          'aria-label',
          `Linha ${Math.floor(i / n) + 1}, coluna ${(i % n) + 1}: ${v || 'vazia'}${sud.enunciado[i] ? ' (fixa)' : ''}`
        );
        if (!v) vazias++;
        if (conflito) conflitos++;
      });
      ctx.info(
        vazias
          ? `Faltam ${vazias} casa${vazias === 1 ? '' : 's'}`
          : conflitos
            ? 'Há números repetidos: confira as casas em vermelho'
            : 'Completo!'
      );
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
        const novo = sel + mov;
        if (novo >= 0 && novo < n * n && !(Math.abs(mov) === 1 && Math.floor(novo / n) !== Math.floor(sel / n))) {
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
