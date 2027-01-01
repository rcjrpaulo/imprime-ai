// Online maze: drag your finger along the path, use the arrow keys or the buttons.
import { startGame, base } from './game-common.js';
import { ACTIVITIES } from '../lib/activities.js';
import { mazeWalls } from '../lib/drawing.js';
import { canMove } from '../lib/maze.js';

const SIDE = 10; // each cell takes up 10 × 10 in the drawing
const DIRECTIONS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
const KEYS = {
  ArrowUp: DIRECTIONS.up,
  ArrowDown: DIRECTIONS.down,
  ArrowLeft: DIRECTIONS.left,
  ArrowRight: DIRECTIONS.right,
  w: DIRECTIONS.up,
  s: DIRECTIONS.down,
  a: DIRECTIONS.left,
  d: DIRECTIONS.right,
};

function boardHtml(maze, label) {
  const { columns, rows, end } = maze;
  const W = columns * SIDE,
    H = rows * SIDE;
  const stroke = Math.max(0.9, Math.min(1.6, 22 / columns));
  return `<p class="game-title">Labirinto ${label.toLowerCase()}: leve a bolinha até a estrela</p>
<div class="mzg"><svg viewBox="-3 -3 ${W + 6} ${H + 6}" role="img" aria-label="Labirinto. Use as setas do teclado para mover a bolinha.">
<rect width="${W}" height="${H}" fill="#fff"/>
<text x="${end[1] * 10 + 5}" y="${end[0] * 10 + 5}" dy=".36em" text-anchor="middle" font-size="7.5" fill="#d99a06">★</text>
<polyline id="mzg-trail" fill="none" stroke="#e4572e" stroke-opacity=".5" stroke-width="${stroke * 2.2}" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${mazeWalls(maze)}" fill="none" stroke="#1e2a3a" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>
<circle id="mzg-ball" r="3.1" fill="#e4572e" stroke="#8f2c0f" stroke-width=".6"/></svg>
<div class="dpad" aria-label="Mover"><button type="button" class="up" data-d="-1,0" aria-label="Para cima">▲</button><button type="button" class="left" data-d="0,-1" aria-label="Para a esquerda">◀</button><button type="button" class="down" data-d="1,0" aria-label="Para baixo">▼</button><button type="button" class="right" data-d="0,1" aria-label="Para a direita">▶</button></div></div>`;
}

/** The ball and the path taken. Going back along the same path erases the trail. */
function createTrail({ cells, end }) {
  const trail = [[0, 0]];
  let steps = 0;
  const current = () => trail[trail.length - 1];
  const arrived = () => current()[0] === end[0] && current()[1] === end[1];
  const goTo = (nl, nc) => {
    const [l, c] = current();
    if (!canMove(cells, l, c, nl, nc)) return false;
    const previous = trail[trail.length - 2];
    if (previous && previous[0] === nl && previous[1] === nc) trail.pop();
    else trail.push([nl, nc]);
    steps++;
    return true;
  };
  /** Walks to the next fork, like someone running down a corridor. */
  const run = (dl, dc) => {
    let [l, c] = current();
    if (!goTo(l + dl, c + dc)) return false;
    for (let i = 0; i < 200 && !arrived(); i++) {
      [l, c] = current();
      const exits = Object.values(DIRECTIONS).filter(([a, b]) => canMove(cells, l, c, l + a, c + b));
      if (exits.length !== 2 || !goTo(l + dl, c + dc)) break;
    }
    return true;
  };
  /** Follows the finger cell by cell, first in the direction in which it is farther away. */
  const follow = (tl, tc) => {
    for (let i = 0; i < 6; i++) {
      const [l, c] = current();
      if (tl === l && tc === c) break;
      const dl = Math.sign(tl - l),
        dc = Math.sign(tc - c);
      const rowFirst = Math.abs(tl - l) >= Math.abs(tc - c);
      if (!((rowFirst && dl && goTo(l + dl, c)) || (dc && goTo(l, c + dc)) || (!rowFirst && dl && goTo(l + dl, c))))
        break;
    }
  };
  return { current, arrived, run, follow, steps: () => steps, cells: () => trail };
}

function bindDrag(svg, { rows, columns }, onDrag) {
  let dragging = false;
  const cellAtPoint = e => {
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * (columns * SIDE + 6) - 3,
      y = ((e.clientY - r.top) / r.height) * (rows * SIDE + 6) - 3;
    return [Math.floor(y / SIDE), Math.floor(x / SIDE)];
  };
  svg.addEventListener('pointerdown', e => {
    dragging = true;
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  svg.addEventListener('pointermove', e => {
    if (dragging) onDrag(...cellAtPoint(e));
  });
  const release = () => {
    dragging = false;
  };
  svg.addEventListener('pointerup', release);
  svg.addEventListener('pointercancel', release);
}

/** Keyboard on the whole page, until the game leaves the screen. */
function bindKeyboard(stage, svg, run) {
  const onKey = e => {
    if (!stage.isConnected || !stage.contains(svg)) {
      document.removeEventListener('keydown', onKey);
      return;
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const d = KEYS[e.key];
    if (d) {
      e.preventDefault();
      run(...d);
    }
  };
  document.addEventListener('keydown', onKey);
}

startGame({
  game: 'labirinto',
  defaults: { nivel: 'medio' },
  ofTheDay: () => ({ nivel: 'medio' }),
  render(ctx) {
    const { opts, stage } = ctx;
    const { maze, settings } = ACTIVITIES.labirinto.generate({ s: ctx.seed, nivel: opts.nivel });
    ctx.print(`${base}/labirinto/#${new URLSearchParams({ s: ctx.seed, nivel: opts.nivel })}`);
    stage.innerHTML = boardHtml(maze, settings.label);
    const svg = stage.querySelector('svg'),
      trailLine = stage.querySelector('#mzg-trail'),
      ball = stage.querySelector('#mzg-ball');
    const trail = createTrail(maze);
    const center = n => n * SIDE + SIDE / 2;
    const paint = () => {
      const [l, c] = trail.current();
      const steps = trail.steps();
      ball.setAttribute('cx', center(c));
      ball.setAttribute('cy', center(l));
      trailLine.setAttribute(
        'points',
        trail
          .cells()
          .map(([a, b]) => `${center(b)},${center(a)}`)
          .join(' ')
      );
      ctx.info(`${steps} passo${steps === 1 ? '' : 's'}`);
      if (trail.arrived())
        ctx.finish(`Você chegou em ${steps} passos (o caminho mais curto tem ${maze.solution.length - 1}).`);
    };
    const run = (dl, dc) => {
      if (trail.run(dl, dc)) paint();
    };
    stage.querySelector('.dpad').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) run(...b.dataset.d.split(',').map(Number));
    });
    bindKeyboard(stage, svg, run);
    bindDrag(svg, maze, (l, c) => {
      trail.follow(l, c);
      paint();
    });
    paint();
  },
});
