// Base of the online games: "daily challenge" x "free game" mode, timer, streak of days
// (localStorage) and state in the # of the address to share exactly the same game.
import { newSeed, localDate, dailySeed } from '../lib/rng.js';
import { recordDay, currentStreak } from '../lib/dates.js';
import {
  parseParams,
  parseJson,
  cleanSeed,
  cleanSlug,
  cleanCode,
  cleanText,
  validStreak,
  LIMITS,
} from '../lib/sanitize.js';
import { readStored } from './legacy-data.js';

export const base = document.documentElement.dataset.base || '';
export const $ = id => document.getElementById(id);
export const readHash = () => parseParams(location.hash.slice(1));

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60),
    s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const storage = {
  read: key => parseJson(readStored(key)),
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* private mode */
    }
  },
};
export { storage };

/** Only fetches data files of the site itself (fixed path, without "..", same origin). */
export async function fetchJson(path) {
  if (!/^\/data\/(themes|theme\/[a-z0-9-]{1,60})\.json$/.test(path)) throw new Error('Tema desconhecido');
  const r = await fetch(`${base}${path}`, { credentials: 'omit' });
  if (!r.ok) throw new Error(`Não foi possível carregar ${path}`);
  return r.json();
}

/** Free game options that came in the address: only the ones the game knows, always cleaned. */
function linkOptions(h, defaults) {
  const opts = { ...defaults };
  for (const k of Object.keys(defaults)) {
    if (typeof h[k] !== 'string') continue;
    if (k === 'lista') opts[k] = cleanText(h[k], LIMITS.lista);
    else if (k === 'tema') opts[k] = cleanSlug(h[k], defaults.tema);
    else opts[k] = cleanCode(h[k], defaults[k]);
  }
  return opts;
}

/** With a code in the address it is a free game; without one, it is the daily challenge. */
async function chooseGame(def) {
  const h = readHash();
  const seed = cleanSeed(h.s);
  if (seed) return { mode: 'free', opts: linkOptions(h, def.defaults), seed };
  const today = localDate();
  return {
    mode: 'daily',
    opts: { ...def.defaults, ...(await def.ofTheDay(today)) },
    seed: dailySeed(today, def.game),
  };
}

function createClock(timeEl) {
  let timer = null,
    start = 0;
  const seconds = () => (Date.now() - start) / 1000;
  const stop = () => {
    clearInterval(timer);
    timer = null;
  };
  return {
    seconds,
    stop,
    start() {
      stop();
      start = Date.now();
      timeEl.textContent = '00:00';
      timer = setInterval(() => {
        timeEl.textContent = formatTime(seconds());
      }, 500);
    },
  };
}

const days = n => `${n} dia${n === 1 ? '' : 's'}`;

/** Consecutive days with the daily challenge completed, stored on this device. */
function createStreak(game, streakEl) {
  const key = `imprimeai:streak:${game}`;
  const read = () => validStreak(storage.read(key));
  return {
    show() {
      const n = currentStreak(read(), localDate());
      streakEl.textContent = n > 0 ? `Sequência: ${days(n)}` : '';
    },
    record() {
      const updated = recordDay(read(), localDate());
      storage.write(key, updated);
      return ` Desafio de hoje concluído: ${days(updated.days)} seguido${updated.days === 1 ? '' : 's'} (recorde: ${updated.best}). Volte amanhã!`;
    },
  };
}

/** Marks the chosen mode and takes the game options to the form, which only appears in the free game. */
function showOptions(form, { mode, opts }) {
  document
    .querySelectorAll('[data-mode]')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  if (!form) return;
  form.hidden = mode !== 'free';
  for (const field of form.elements) if (field.name && field.name in opts) field.value = opts[field.name];
}

function setPrintLink(href) {
  const a = $('g-print');
  if (!a) return;
  a.href = href;
  a.hidden = !href;
}

async function copyLink(button, url) {
  try {
    await navigator.clipboard.writeText(url);
    button.textContent = 'Link copiado!';
  } catch {
    button.textContent = 'Copie o endereço do navegador';
  }
}

function bindControls(form, { load, freeGame, link }) {
  document.querySelectorAll('[data-mode]').forEach(b =>
    b.addEventListener('click', () => {
      if (b.dataset.mode === 'daily') {
        history.replaceState(null, '', location.pathname + location.search);
        load();
      } else freeGame();
    })
  );
  if (form) {
    form.addEventListener('change', freeGame);
    form.addEventListener('submit', e => e.preventDefault());
  }
  $('g-new').addEventListener('click', freeGame);
  $('end-another').addEventListener('click', freeGame);
  $('g-restart').addEventListener('click', load);
  $('end-copy').addEventListener('click', e => copyLink(e.currentTarget, link()));
}

/**
 * @param {object} def
 * @param {string} def.game identifier (used in the daily seed and in the localStorage)
 * @param {object} def.defaults default options of the free game
 * @param {(date:string)=>object|Promise<object>} def.ofTheDay options of the daily challenge
 * @param {(ctx:object)=>any} def.render draws the game; calls ctx.finish() at the end
 */
export function startGame(def) {
  const stage = $('stage'),
    form = $('game-options'),
    end = $('end'),
    infoEl = $('g-info');
  const clock = createClock($('g-time'));
  const streak = createStreak(def.game, $('g-streak'));
  let state = null,
    round = 0;

  async function load() {
    const mine = ++round;
    // A game already replaced by another (slow network, pending response) cannot touch what is on the screen.
    const current = () => mine === round;
    clock.stop();
    end.hidden = true;
    stage.textContent = 'Preparando o jogo…';
    try {
      const game = await chooseGame(def);
      if (!current()) return;
      state = { ...game, finished: false };
      showOptions(form, game);
      infoEl.textContent = '';
      stage.textContent = '';
      clock.start();
      await def.render({
        ...game,
        stage,
        current,
        info: text => {
          if (current()) infoEl.textContent = text;
        },
        print: setPrintLink,
        finish: detail => {
          if (current()) finish(detail);
        },
        seconds: clock.seconds,
      });
    } catch (e) {
      if (!current()) return;
      stage.textContent = `Não deu para montar o jogo: ${e.message}`;
    }
    streak.show();
  }

  function finish(detail) {
    if (state.finished) return;
    state.finished = true;
    clock.stop();
    const time = formatTime(clock.seconds());
    $('g-time').textContent = time;
    $('end-text').textContent = `Tempo: ${time}. ${detail}` + (state.mode === 'daily' ? streak.record() : '');
    end.hidden = false;
    end.setAttribute('data-finished', '1');
    end.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    streak.show();
  }

  function freeGame() {
    const q = new URLSearchParams();
    const origin = form ? Object.fromEntries(new FormData(form)) : {};
    for (const k of Object.keys(def.defaults)) {
      const v = k in origin ? origin[k] : state && state.mode === 'free' ? state.opts[k] : def.defaults[k];
      if (v !== '' && v != null) q.set(k, v);
    }
    q.set('s', newSeed());
    location.hash = q.toString();
  }

  // The link of the daily challenge is the page's own: each person who opens it plays the one of their day
  const link = () => (state && state.mode === 'daily' ? location.href.split('#')[0] : location.href);
  bindControls(form, { load, freeGame, link });
  window.addEventListener('hashchange', load);
  load();
}
