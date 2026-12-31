// Cruzadinha online: toque em uma casa ou em uma dica e digite; o cursor anda sozinho.
import { iniciar, base, buscarJson } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';
import { chavePalavra, escapar } from '../lib/texto.js';
import { hashTexto } from '../lib/rng.js';

const SETAS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

/** Palavras com o sentido (h: horizontal) e as casas que ocupam, no formato "linha,coluna". */
function listarPalavras({ horizontais, verticais }) {
  const palavras = [
    ...horizontais.map(p => ({ ...p, h: true, id: `h${p.numero}` })),
    ...verticais.map(p => ({ ...p, h: false, id: `v${p.numero}` })),
  ];
  for (const p of palavras)
    p.casas = Array.from({ length: p.tamanho }, (_, i) => `${p.l + (p.h ? 0 : i)},${p.c + (p.h ? i : 0)}`);
  return palavras;
}

const casaHtml = (cel, l, c) =>
  cel
    ? `<div class="czj-casa" data-k="${l},${c}">${cel.numero ? `<sup>${cel.numero}</sup>` : ''}<input type="text" inputmode="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="2" aria-label="Linha ${l + 1}, coluna ${c + 1}"></div>`
    : '<div></div>';

const dicasHtml = (titulo, itens) =>
  `<div><h3>${titulo}</h3><ol>${itens.map(p => `<li><button type="button" data-id="${p.id}"><b>${p.numero}.</b> ${escapar(p.dica)} (${p.tamanho})</button></li>`).join('')}</ol></div>`;

/** Dicas e título passam por escapar(); o restante do HTML é gerado pelo próprio jogo. */
function quadroHtml(tema, cruz, palavras) {
  const casas = cruz.celulas.map((linha, l) => linha.map((cel, c) => casaHtml(cel, l, c)).join('')).join('');
  const horizontais = dicasHtml(
    'Horizontais →',
    palavras.filter(p => p.h)
  );
  const verticais = dicasHtml(
    'Verticais ↓',
    palavras.filter(p => !p.h)
  );
  return `<p class="titulo-jogo">${tema ? 'Tema: ' + escapar(tema.titulo) : 'Lista personalizada'}</p><div class="czj"><div class="czj-dica" id="czj-dica" aria-live="polite">Toque em uma casa para começar.</div><div class="czj-grade">${casas}</div><div class="czj-listas">${horizontais}${verticais}</div>
<div class="jogo-acoes"><button type="button" class="btn pequeno" id="czj-conferir">Conferir</button><button type="button" class="btn pequeno" id="czj-letra">Revelar uma letra</button></div></div>`;
}

/** Casas da tela pela posição: { el, input, letra certa }. */
function lerCasas(palco, celulas) {
  const casas = new Map();
  palco.querySelectorAll('.czj-casa').forEach(el => {
    const [l, c] = el.dataset.k.split(',').map(Number);
    casas.set(el.dataset.k, { el, input: el.querySelector('input'), letra: celulas[l][c].letra });
  });
  return casas;
}

/** Palavra e posição em que a pessoa está escrevendo. */
function criarCursor(palco, palavras, casas) {
  const elDica = palco.querySelector('#czj-dica');
  const cursor = {
    atual: null,
    pos: 0,
    palavrasDaCasa: k => palavras.filter(p => p.casas.includes(k)),
    focar(p, i) {
      cursor.atual = p;
      cursor.pos = Math.max(0, Math.min(p.tamanho - 1, i));
      casas.forEach(c => c.el.classList.remove('ativa'));
      p.casas.forEach(k => casas.get(k).el.classList.add('ativa'));
      palco.querySelectorAll('.czj-listas button').forEach(b => b.classList.toggle('atual', b.dataset.id === p.id));
      elDica.textContent = `${p.numero} ${p.h ? 'horizontal' : 'vertical'}: ${p.dica} (${p.tamanho} letras)`;
      casas.get(p.casas[cursor.pos]).input.focus({ preventScroll: false });
    },
    focarCasa: (p, k) => cursor.focar(p, p.casas.indexOf(k)),
  };
  return cursor;
}

function aoFocar(k, cursor) {
  const { atual } = cursor;
  if (atual && atual.casas.includes(k)) {
    cursor.pos = atual.casas.indexOf(k);
    return;
  }
  const ops = cursor.palavrasDaCasa(k);
  cursor.focarCasa(ops.find(p => p.h) || ops[0], k);
}

/** Segundo toque na mesma casa troca entre horizontal e vertical. */
function aoTocar(k, casa, casas, cursor) {
  const ops = cursor.palavrasDaCasa(k);
  if (ops.length > 1 && casa.ultimoToque && cursor.atual)
    cursor.focarCasa(
      ops.find(p => p.id !== cursor.atual.id),
      k
    );
  casas.forEach(o => {
    o.ultimoToque = o === casa;
  });
}

function aoDigitar(casa, cursor) {
  const letra = chavePalavra(casa.input.value).slice(-1);
  casa.input.value = letra;
  casa.el.classList.remove('errada', 'certa');
  if (letra && cursor.atual && cursor.pos < cursor.atual.tamanho - 1) cursor.focar(cursor.atual, cursor.pos + 1);
}

/** Backspace em casa vazia apaga a anterior. Devolve se apagou. */
function apagarAnterior(e, casa, casas, cursor) {
  if (e.key !== 'Backspace' || casa.input.value || cursor.pos === 0) return false;
  e.preventDefault();
  casas.get(cursor.atual.casas[cursor.pos - 1]).input.value = '';
  cursor.focar(cursor.atual, cursor.pos - 1);
  return true;
}

function andarComSeta(e, k, casas, cursor) {
  const mov = SETAS[e.key];
  if (!mov) return;
  e.preventDefault();
  const [l, c] = k.split(',').map(Number);
  const alvo = `${l + mov[0]},${c + mov[1]}`;
  if (!casas.has(alvo)) return;
  // casas vizinhas são sempre da mesma palavra
  cursor.focarCasa(
    cursor.palavrasDaCasa(alvo).find(p => p.h === (mov[0] === 0)),
    alvo
  );
}

function ligarCasas(casas, cursor, conferirFim) {
  casas.forEach((casa, k) => {
    casa.input.addEventListener('focus', () => aoFocar(k, cursor));
    casa.input.addEventListener('click', () => aoTocar(k, casa, casas, cursor));
    casa.input.addEventListener('input', () => {
      aoDigitar(casa, cursor);
      conferirFim();
    });
    casa.input.addEventListener('keydown', e => {
      if (!cursor.atual) return;
      if (apagarAnterior(e, casa, casas, cursor)) conferirFim();
      else andarComSeta(e, k, casas, cursor);
    });
  });
}

function ligarBotoes(palco, palavras, casas, cursor, conferirFim) {
  palco.querySelector('.czj-listas').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const p = palavras.find(x => x.id === b.dataset.id);
    const vazia = p.casas.findIndex(k => !casas.get(k).input.value);
    cursor.focar(p, vazia < 0 ? 0 : vazia);
  });
  palco.querySelector('#czj-conferir').addEventListener('click', () => {
    casas.forEach(c => {
      c.el.classList.toggle('errada', !!c.input.value && c.input.value !== c.letra);
      c.el.classList.toggle('certa', !!c.input.value && c.input.value === c.letra);
    });
  });
  palco.querySelector('#czj-letra').addEventListener('click', () => {
    const candidatas = cursor.atual ? cursor.atual.casas.map(k => casas.get(k)) : [...casas.values()];
    const alvo = candidatas.find(c => c.input.value !== c.letra);
    if (!alvo) return;
    alvo.input.value = alvo.letra;
    alvo.el.classList.remove('errada');
    conferirFim();
  });
}

iniciar({
  jogo: 'cruzadinha',
  padrao: { tema: 'animais', q: '10', lista: '' },
  async doDia(data) {
    const indice = (await buscarJson('/dados/temas.json')).filter(t => t.dicas);
    return { tema: indice[hashTexto(`cruzadinha-do-dia:${data}`) % indice.length].slug, q: '10', lista: '' };
  },
  async montar(ctx) {
    const { opts, palco } = ctx;
    const tema = opts.lista ? null : await buscarJson(`/dados/tema/${opts.tema}.json`);
    if (!ctx.atual()) return;
    const { cruz } = ATIVIDADES.cruzadinha.gerar(
      { ...ATIVIDADES.cruzadinha.padrao, s: ctx.semente, q: opts.q, lista: opts.lista || '' },
      { tema }
    );
    ctx.imprimir(
      tema
        ? `${base}/cruzadinha/${opts.tema}/#${new URLSearchParams({ s: ctx.semente, q: opts.q })}`
        : `${base}/cruzadinha/#${new URLSearchParams({ s: ctx.semente, q: opts.q, lista: opts.lista })}`
    );
    const palavras = listarPalavras(cruz);
    palco.innerHTML = quadroHtml(tema, cruz, palavras);
    palco.querySelector('.czj-grade').style.setProperty('--c', cruz.colunas);
    const casas = lerCasas(palco, cruz.celulas);
    const cursor = criarCursor(palco, palavras, casas);
    const conferirFim = () => {
      let certas = 0;
      for (const p of palavras) {
        const ok = p.casas.every(k => casas.get(k).input.value === casas.get(k).letra);
        if (ok) certas++;
        palco.querySelector(`[data-id="${p.id}"]`).classList.toggle('feita', ok);
      }
      ctx.info(`${certas} de ${palavras.length} palavras`);
      if (certas === palavras.length) ctx.terminar(`Cruzadinha completa, com ${palavras.length} palavras.`);
    };

    ligarCasas(casas, cursor, conferirFim);
    ligarBotoes(palco, palavras, casas, cursor, conferirFim);
    conferirFim();
  },
});
