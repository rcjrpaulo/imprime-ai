// Online sudoku with a numeric keypad on the screen, highlighted conflicts and progress saved on the device.
import { startGame, base, storage } from './game-common.js';
import { ACTIVITIES } from '../lib/activities.js';

const LABELS = { facil: 'fácil', medio: 'médio', dificil: 'difícil' };

/** The saved progress is checked before use: only whole numbers from 0 to n, in the right quantity. */
function initialValues(saved, { n, puzzle }) {
  const valid = v => (Number.isInteger(v) && v >= 0 && v <= n ? v : 0);
  return Array.isArray(saved) && saved.length === n * n ? puzzle.map((v, i) => v || valid(saved[i])) : puzzle.slice();
}

function drawGrid(gridEl, { n, bl, bc, puzzle }) {
  gridEl.style.setProperty('--n', n);
  return puzzle.map((given, i) => {
    const b = document.createElement('button');
    const l = Math.floor(i / n),
      c = i % n;
    b.type = 'button';
    b.dataset.i = i;
    if (given) b.classList.add('given');
    if ((c + 1) % bc === 0 && c < n - 1) b.classList.add('edge-right');
    if ((l + 1) % bl === 0 && l < n - 1) b.classList.add('edge-bottom');
    gridEl.appendChild(b);
    return b;
  });
}

function drawKeypad(keypad, n) {
  keypad.style.setProperty('--t', n === 6 ? 4 : 5);
  for (let v = 0; v <= n; v++) {
    const t = document.createElement('button');
    t.type = 'button';
    t.dataset.v = (v + 1) % (n + 1); // 1..n and, last, 0 (erase)
    if (t.dataset.v === '0') {
      t.className = 'wide';
      t.textContent = 'Apagar';
    } else t.textContent = t.dataset.v;
    keypad.appendChild(t);
  }
}

/** Two cells in the same row, column or block cannot have the same number. */
function createNeighbourhood({ n, bl, bc }) {
  const block = i => Math.floor(Math.floor(i / n) / bl) * bl + Math.floor((i % n) / bc);
  return (a, b) => Math.floor(a / n) === Math.floor(b / n) || a % n === b % n || block(a) === block(b);
}

function message(empty, conflicts) {
  if (empty) return `Faltam ${empty} casa${empty === 1 ? '' : 's'}`;
  return conflicts ? 'Há números repetidos: confira as casas em vermelho' : 'Completo!';
}

/** Cell the arrow leads to, or the same one when it would leave the grid (or the row, with the side arrows). */
function neighbourCell(sel, move, n) {
  const updated = sel + move;
  const changedRow = Math.abs(move) === 1 && Math.floor(updated / n) !== Math.floor(sel / n);
  return updated >= 0 && updated < n * n && !changedRow ? updated : sel;
}

startGame({
  game: 'sudoku',
  defaults: { tam: '9', nivel: 'facil' },
  ofTheDay(date) {
    const day = new Date(`${date}T12:00:00`).getDay();
    return { tam: '9', nivel: day === 0 || day === 6 ? 'dificil' : day <= 2 ? 'facil' : 'medio' };
  },
  render(ctx) {
    const { opts, stage } = ctx;
    const [sudoku] = ACTIVITIES.sudoku.generate({ s: ctx.seed, tam: opts.tam, nivel: opts.nivel, q: '1' });
    const { n } = sudoku;
    ctx.print(`${base}/sudoku/#${new URLSearchParams({ s: ctx.seed, tam: String(n), nivel: sudoku.level, q: '1' })}`);
    const key = `imprimeai:sudoku:${ctx.seed}:${n}:${sudoku.level}`;
    const values = initialValues(storage.read(key), sudoku);
    let sel = values.findIndex(v => !v);

    stage.innerHTML = `<p class="game-title">Sudoku ${n} × ${n}, nível ${LABELS[sudoku.level]}</p>
<div class="sdg"><div class="sdg-grid" role="grid" aria-label="Sudoku"></div>
<div class="keypad" aria-label="Números"></div></div>`;
    const gridEl = stage.querySelector('.sdg-grid'),
      keypad = stage.querySelector('.keypad');
    const cells = drawGrid(gridEl, sudoku);
    drawKeypad(keypad, n);
    const sameArea = createNeighbourhood(sudoku);

    function paintCell(b, i) {
      const v = values[i];
      const other = sel >= 0 && i !== sel;
      const conflict = !!v && values.some((o, j) => j !== i && o === v && sameArea(i, j));
      b.textContent = v || '';
      b.classList.toggle('conflict', conflict);
      b.classList.toggle('selected', i === sel);
      b.classList.toggle('peer', other && sameArea(i, sel));
      b.classList.toggle('same', other && !!v && v === values[sel]);
      b.setAttribute(
        'aria-label',
        `Linha ${Math.floor(i / n) + 1}, coluna ${(i % n) + 1}: ${v || 'vazia'}${sudoku.puzzle[i] ? ' (fixa)' : ''}`
      );
      return conflict;
    }
    function paint() {
      const conflicts = cells.map(paintCell).filter(Boolean).length;
      const empty = values.filter(v => !v).length;
      ctx.info(message(empty, conflicts));
      if (!empty && !conflicts && values.every((v, i) => v === sudoku.solution[i]))
        ctx.finish(`Sudoku ${n} × ${n} resolvido.`);
    }
    function put(v) {
      if (sel < 0 || sudoku.puzzle[sel]) return;
      values[sel] = v;
      storage.write(key, values);
      paint();
    }
    gridEl.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      sel = Number(b.dataset.i);
      paint();
    });
    keypad.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) put(Number(b.dataset.v));
    });
    // On this game's board, not on the stage: the stage stays on the screen when another game starts.
    stage.querySelector('.sdg').addEventListener('keydown', e => {
      if (sel < 0) return;
      const move = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (move) {
        const updated = neighbourCell(sel, move, n);
        if (updated !== sel) {
          sel = updated;
          paint();
          cells[sel].focus();
        }
        e.preventDefault();
      } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= n) {
        put(Number(e.key));
        e.preventDefault();
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        put(0);
        e.preventDefault();
      }
    });
    paint();
  },
});
