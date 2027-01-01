// Activity page: redraws the sheet in the browser when the person changes an option or asks for another.
// The state lives in the # of the address (it is not sent to any server) so that the link reopens the same
// sheet.
import { ACTIVITIES, resolveParams, renderActivity, controlsHtml, playHash } from '../lib/activities.js';
import { newSeed } from '../lib/rng.js';
import { parseParams } from '../lib/sanitize.js';
import { readStored } from './legacy-data.js';

const data = JSON.parse(document.getElementById('activity-data').textContent);
const { type, page } = data;
const base = document.documentElement.dataset.base || '';
const $ = id => document.getElementById(id);
const form = $('options'),
  sheets = $('sheets'),
  notice = $('sheet-notice');

// The # of the address is untrusted input: parseParams limits it and resolveParams validates each key.
const readHash = () => parseParams(location.hash.slice(1));
const pageDefaults = resolveParams(type, page, {});
let p = resolveParams(type, page, readHash());

function writeHash() {
  const diff = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (String(v) !== String(pageDefaults[k])) diff.set(k, v);
  const s = diff.toString();
  history.replaceState(null, '', s ? `#${s}` : location.pathname + location.search);
}

function updatePlayLink() {
  const a = $('btn-play');
  if (a && ACTIVITIES[type].game)
    a.href = `${base}/jogar/${ACTIVITIES[type].game}/#${playHash(type, p, data.themeSlug)}`;
}

function draw() {
  let r;
  try {
    r = renderActivity(type, p, data);
  } catch (e) {
    notice.textContent = e.message;
    return;
  }
  notice.textContent = r.notice || '';
  // The sheets are assembled by the same code as the build; all typed text goes through escapeHtml() (see
  // tests/security.test.js).
  sheets.innerHTML =
    r.sheets.join('') +
    (r.answerKeys.length
      ? '<p class="answer-key-label screen">Gabarito (sai em página separada)</p>' + r.answerKeys.join('')
      : '');
  $('sheet-code').textContent = p.s;
  const checkbox = $('with-answer-key');
  if (checkbox) checkbox.closest('.check').hidden = !r.answerKeys.length;
  updatePlayLink();
}

function redrawControls() {
  form.innerHTML = controlsHtml(type, p, data);
}

let pending;
form.addEventListener('input', e => {
  const field = e.target;
  if (!field.name || !Object.hasOwn(ACTIVITIES[type].defaults, field.name)) return;
  p = resolveParams(type, p, { [field.name]: field.value });
  const text = field.tagName === 'TEXTAREA' || field.type === 'text';
  clearTimeout(pending);
  pending = setTimeout(
    () => {
      if (!text) redrawControls(); // some options depend on others
      draw();
      writeHash();
    },
    text ? 350 : 0
  );
});
form.addEventListener('submit', e => e.preventDefault());

$('btn-another').addEventListener('click', () => {
  p.s = newSeed();
  draw();
  writeHash();
});
$('btn-print').addEventListener('click', () => window.print());
const linkLabel = $('btn-link').textContent;
$('btn-link').addEventListener('click', async e => {
  writeHash();
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(location.href);
    b.textContent = 'Link copiado!';
  } catch {
    b.textContent = 'Copie o endereço do navegador';
  }
  setTimeout(() => {
    b.textContent = linkLabel;
  }, 2500);
});

const checkbox = $('with-answer-key');
if (checkbox) {
  if (readStored('imprimeai:answer-key') === '0') checkbox.checked = false;
  const apply = () => {
    document.body.classList.toggle('no-answer-key', !checkbox.checked);
    try {
      localStorage.setItem('imprimeai:answer-key', checkbox.checked ? '1' : '0');
    } catch {
      /* nothing */
    }
  };
  checkbox.addEventListener('change', apply);
  apply();
}

const toggle = $('options-toggle');
if (toggle)
  toggle.addEventListener('click', () =>
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') === 'true' ? 'false' : 'true')
  );

window.addEventListener('hashchange', () => {
  p = resolveParams(type, page, readHash());
  redrawControls();
  draw();
});

// The sheet in the HTML is already the page's default; it is only redrawn if the address brought another.
if (location.hash.length > 1) {
  redrawControls();
  draw();
} else updatePlayLink();
