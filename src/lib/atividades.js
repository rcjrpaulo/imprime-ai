// Registro das atividades: opções (controles), parâmetros padrão e montagem das folhas.
// Usado pelo build (HTML estático) e pelo navegador (gerar outra, mudar opções).
// Cada atividade fica em src/lib/atividades/ e tem: padrao (parâmetros), controles (formulário), gerar (sorteio)
// e montar (folhas e gabaritos em HTML).
import { escapar } from './texto.js';
import { limparSemente, limparCodigo, limparTexto, LIMITES } from './seguro.js';
import { lim } from './atividades/comum.js';
import { cacaPalavras } from './atividades/caca-palavras.js';
import { cruzadinha } from './atividades/cruzadinha.js';
import { sudoku } from './atividades/sudoku.js';
import { labirinto } from './atividades/labirinto.js';
import { continhas } from './atividades/continhas.js';
import { tabuada } from './atividades/tabuada.js';
import { bingo } from './atividades/bingo.js';
import { alfabetizacao } from './atividades/alfabetizacao.js';
import { caligrafia } from './atividades/caligrafia.js';

export const ATIVIDADES = {
  'caca-palavras': cacaPalavras,
  cruzadinha,
  sudoku,
  labirinto,
  continhas,
  tabuada,
  bingo,
  alfabetizacao,
  caligrafia,
};

/**
 * Junta padrão do tipo + padrão da página + o que veio do endereço (entrada não confiável).
 * Só aceita chaves conhecidas; a semente e as opções têm formato fixo e os textos livres têm limite.
 */
export function resolverParametros(tipo, daPagina = {}, doEndereco = {}) {
  const padrao = ATIVIDADES[tipo].padrao;
  const p = { ...padrao, ...daPagina };
  for (const k of Object.keys(padrao)) {
    if (!Object.hasOwn(doEndereco, k) || typeof doEndereco[k] !== 'string') continue;
    const v = doEndereco[k];
    if (k === 's') p.s = limparSemente(v, p.s);
    else if (k in LIMITES) p[k] = limparTexto(v, LIMITES[k]);
    else p[k] = limparCodigo(v, p[k]);
  }
  return p;
}

/** Parte depois do # do link "Jogar online" equivalente à folha atual (mesma semente, mesmo jogo). */
export function hashJogar(tipo, p, temaSlug) {
  const q = new URLSearchParams();
  q.set('s', p.s);
  if (tipo === 'tabuada') {
    if (p.modo === 'estudo') q.set('tab', p.n);
    else if (p.modo === 'embaralhada') {
      const a = Math.min(lim(p.de, 2), lim(p.ate, 9)),
        z = Math.max(lim(p.de, 2), lim(p.ate, 9));
      q.set('tab', Array.from({ length: z - a + 1 }, (_, i) => a + i).join(','));
    }
    return q.toString();
  }
  const usaLista = 'lista' in ATIVIDADES[tipo].padrao && p.lista;
  if (temaSlug && !usaLista) q.set('tema', temaSlug);
  for (const k of ['nivel', 'tam']) if (k in ATIVIDADES[tipo].padrao) q.set(k, p[k]);
  if (tipo === 'cruzadinha') q.set('q', p.q);
  if (usaLista) q.set('lista', p.lista);
  return q.toString();
}

export function montarAtividade(tipo, p, dados) {
  return ATIVIDADES[tipo].montar(p, dados);
}

/** HTML do formulário de opções. */
export function htmlControles(tipo, p, dados) {
  const esc = escapar;
  return ATIVIDADES[tipo]
    .controles(p, dados)
    .map(c => {
      const id = `op-${c.id}`;
      const dica = c.dica ? `<small id="${id}-dica">${esc(c.dica)}</small>` : '';
      const descr = c.dica ? ` aria-describedby="${id}-dica"` : '';
      let campo;
      if (c.tipo === 'area')
        campo = `<textarea id="${id}" name="${c.id}" rows="4" maxlength="${c.maximo}"${descr}>${esc(p[c.id] || '')}</textarea>`;
      else if (c.tipo === 'texto')
        campo = `<input id="${id}" name="${c.id}" type="text" maxlength="${c.maximo}" value="${esc(p[c.id] || '')}"${descr}>`;
      else
        campo = `<select id="${id}" name="${c.id}"${descr}>${c.opcoes.map(([v, r]) => `<option value="${esc(v)}"${String(p[c.id]) === String(v) ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
      return `<div class="campo campo-${c.tipo || 'select'}"><label for="${id}">${esc(c.rotulo)}</label>${campo}${dica}</div>`;
    })
    .join('');
}
