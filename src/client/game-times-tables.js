// Timed times table drill: 20 questions, numeric keypad on the screen, answer checked right away.
import { startGame, storage, formatTime } from './game-common.js';
import { createRng } from '../lib/rng.js';
import { drawFact } from '../lib/arithmetic.js';

const TOTAL = 20;

const DEFAULT_TABLES = [2, 3, 4, 5, 6, 7, 8, 9];

/** Tables requested in the address: from 1 to 10, without repeating. With none valid, it is 2 to 9. */
function parseTables(text) {
  const numbers = String(text)
    .split(',')
    .map(Number)
    .filter(n => n >= 1 && n <= 10);
  const tables = [...new Set(numbers)].sort((a, b) => a - b);
  return tables.length ? tables : DEFAULT_TABLES;
}

function drillName(tables) {
  if (tables.length === 1) return `Tabuada do ${tables[0]}`;
  return tables.join(',') === DEFAULT_TABLES.join(',') ? 'Tabuadas do 2 ao 9' : `Tabuadas do ${tables.join(', ')}`;
}

function drawQuestions(tables, seed) {
  const rng = createRng(`treino:${seed}:${tables.join(',')}`);
  const questions = [];
  for (let i = 0; i < TOTAL; i++) questions.push(drawFact(tables, rng, questions[i - 1]));
  return questions;
}

const boardHtml = (tables, mode) => `<div class="ttg"><p class="game-title">${drillName(tables)}: ${TOTAL} perguntas</p>
${mode === 'free' ? `<fieldset class="no-border"><legend class="sr-only">Tabuadas do treino</legend><div class="ttg-tables">${Array.from({ length: 10 }, (_, i) => `<label><input type="checkbox" value="${i + 1}"${tables.includes(i + 1) ? ' checked' : ''}>${i + 1}</label>`).join('')}</div></fieldset>` : ''}
<div class="ttg-bar" aria-hidden="true"><i></i></div>
<p class="ttg-question" aria-live="polite"><span id="ttg-sum"></span> = <span class="ttg-answer" id="ttg-answer"></span></p>
<p class="ttg-feedback" id="ttg-feedback" role="status"></p>
<div class="keypad" aria-label="Números">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}<button type="button" data-v="erase" aria-label="Apagar">⌫</button><button type="button" data-v="0">0</button><button type="button" data-v="ok" aria-label="Confirmar">OK</button></div>
<ul class="ttg-errors" id="ttg-errors" aria-label="Contas para revisar"></ul></div>`;

/** Compares with the record stored on this device, saves it if it improved and returns the message. */
function checkRecord(tables, seconds) {
  const key = `imprimeai:tabuada:record:${tables.join(',')}`;
  const saved = storage.read(key);
  const record = typeof saved === 'number' && Number.isFinite(saved) && saved > 0 && saved < 86400 ? saved : 0;
  if (record && seconds >= record) return ` Seu recorde: ${formatTime(record)}.`;
  storage.write(key, Math.round(seconds * 10) / 10);
  return ' Novo recorde neste aparelho!';
}

function listErrors(errorsEl, errors) {
  errorsEl.textContent = '';
  for (const t of new Set(errors.map(f => `${f.a} × ${f.b} = ${f.result}`))) {
    const li = document.createElement('li');
    li.textContent = t;
    errorsEl.appendChild(li);
  }
}

/** Keyboard on the whole page, until the game leaves the screen. */
function bindKeyboard(sumEl, key) {
  const onKey = e => {
    if (!sumEl.isConnected) {
      document.removeEventListener('keydown', onKey);
      return;
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
    if (/^[0-9]$/.test(e.key)) key(e.key);
    else if (e.key === 'Backspace') key('erase');
    else if (e.key === 'Enter') key('ok');
  };
  document.addEventListener('keydown', onKey);
}

/** In the free game, checking other tables starts a new drill. */
function bindChoice(boxes) {
  boxes.addEventListener('change', () => {
    const checked = [...boxes.querySelectorAll('input:checked')].map(i => i.value);
    if (!checked.length) return;
    location.hash = new URLSearchParams({
      tab: checked.join(','),
      s: Math.random().toString(36).slice(2, 8),
    }).toString();
  });
}

startGame({
  game: 'tabuada',
  defaults: { tab: '2,3,4,5,6,7,8,9' },
  ofTheDay: () => ({ tab: '2,3,4,5,6,7,8,9' }),
  render(ctx) {
    const { stage } = ctx;
    const tables = parseTables(ctx.opts.tab);
    const questions = drawQuestions(tables, ctx.seed);
    stage.innerHTML = boardHtml(tables, ctx.mode);
    const sumEl = stage.querySelector('#ttg-sum'),
      answerEl = stage.querySelector('#ttg-answer'),
      feedbackEl = stage.querySelector('#ttg-feedback');
    const bar = stage.querySelector('.ttg-bar i');
    let index = 0,
      typed = '',
      hits = 0,
      locked = false;
    const errors = [];

    const show = () => {
      const f = questions[index];
      sumEl.textContent = `${f.a} × ${f.b}`;
      answerEl.textContent = typed;
      bar.style.width = `${(index / TOTAL) * 100}%`;
      ctx.info(`Pergunta ${Math.min(index + 1, TOTAL)} de ${TOTAL}`);
    };
    const next = () => {
      index++;
      typed = '';
      locked = false;
      feedbackEl.textContent = '';
      feedbackEl.className = 'ttg-feedback';
      if (index >= TOTAL) return finish();
      show();
    };
    const finish = () => {
      bar.style.width = '100%';
      sumEl.textContent = '✓';
      answerEl.textContent = '';
      const message =
        hits === TOTAL ? checkRecord(tables, ctx.seconds()) : ' Revise as contas que aparecem abaixo e tente de novo.';
      listErrors(stage.querySelector('#ttg-errors'), errors);
      ctx.finish(`${hits} de ${TOTAL} certas.${message}`);
    };
    const check = () => {
      if (locked || typed === '') return;
      const f = questions[index];
      locked = true;
      if (Number(typed) === f.result) {
        hits++;
        feedbackEl.textContent = 'Certo!';
        feedbackEl.className = 'ttg-feedback right-answer';
        setTimeout(next, 280);
      } else {
        errors.push(f);
        feedbackEl.textContent = `${f.a} × ${f.b} = ${f.result}`;
        feedbackEl.className = 'ttg-feedback wrong-answer';
        setTimeout(next, 1500);
      }
    };
    const key = v => {
      if (locked || index >= TOTAL) return;
      if (v === 'erase') typed = typed.slice(0, -1);
      else if (v === 'ok') return check();
      else if (typed.length < 3) typed += v;
      answerEl.textContent = typed;
      // Checks by itself when the number of digits matches the answer's
      if (typed.length >= String(questions[index].result).length) check();
    };
    stage.querySelector('.keypad').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) key(b.dataset.v);
    });
    bindKeyboard(sumEl, key);
    const boxes = stage.querySelector('.ttg-tables');
    if (boxes) bindChoice(boxes);
    show();
  },
});
