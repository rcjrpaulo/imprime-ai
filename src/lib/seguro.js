// Validação de tudo o que vem de fora do código: o # do endereço, o localStorage e os arquivos
// de dados. Regra do projeto: nada disso chega à página sem passar por aqui (limite de tamanho,
// formato) e, na hora de virar HTML, pelo escapador único `escapar` de texto.js.

const CHAVES_PERIGOSAS = new Set(['__proto__', 'constructor', 'prototype']);

/** Tamanho máximo dos campos de texto livre. */
export const LIMITES = { titulo: 60, lista: 1800, texto: 400 };

/** Código da folha (semente): letras, números e hífen, até 40 caracteres. */
export function limparSemente(valor, padrao = '') {
  const s = typeof valor === 'string' ? valor.trim() : '';
  return /^[A-Za-z0-9-]{1,40}$/.test(s) ? s : padrao;
}

/** Identificador de tema usado em endereços e nomes de arquivo (nunca aceita "/", "." ou "%"). */
export function limparSlug(valor, padrao = '') {
  const s = typeof valor === 'string' ? valor : '';
  return s.length <= 60 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) ? s : padrao;
}

/** Valor de opção (nível, tamanho, quantidade, lista de tabuadas): curto e sem símbolos. */
export function limparCodigo(valor, padrao = '') {
  const s = typeof valor === 'string' ? valor : '';
  // "constructor", "toString" etc. existem em todo objeto e passariam por uma opção de verdade nas tabelas.
  return /^[A-Za-z0-9,-]{1,24}$/.test(s) && !(s in Object.prototype) ? s : padrao;
}

/** Texto livre: tira caracteres de controle (menos quebra de linha) e marcas de direção, e corta no limite. */
export function limparTexto(valor, maximo = 400) {
  if (typeof valor !== 'string') return '';
  return (
    valor
      .replace(/\r\n?/g, '\n')
      // eslint-disable-next-line no-control-regex -- tirar caracteres de controle é o objetivo
      .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '')
      .slice(0, maximo)
  );
}

/**
 * Lê "a=1&b=2" (a parte depois do # do endereço) para um objeto sem protótipo.
 * Só aceita chaves curtas em minúsculas, ignora repetidas e descarta entradas gigantes.
 */
export function lerParametros(texto, { maxChaves = 16, maxTamanho = 8000 } = {}) {
  const saida = Object.create(null);
  if (typeof texto !== 'string' || texto.length > maxTamanho) return saida;
  let n = 0;
  for (const [k, v] of new URLSearchParams(texto)) {
    if (!/^[a-z]{1,12}$/.test(k) || CHAVES_PERIGOSAS.has(k) || k in saida) continue;
    if (++n > maxChaves) break;
    saida[k] = v;
  }
  return saida;
}

/** JSON vindo do localStorage: nunca lança erro. */
export function lerJson(texto) {
  if (typeof texto !== 'string' || texto.length > 20000) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

/** Sequência de dias guardada no aparelho: devolve um objeto novo e limpo, ou null. */
export function sequenciaValida(estado) {
  if (!estado || typeof estado !== 'object' || Array.isArray(estado)) return null;
  const ultimo = Object.hasOwn(estado, 'ultimo') ? estado.ultimo : null;
  if (typeof ultimo !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(ultimo)) return null;
  const inteiro = v => (Number.isInteger(v) && v >= 0 && v < 100000 ? v : 0);
  const dias = inteiro(Object.hasOwn(estado, 'dias') ? estado.dias : 0);
  const melhor = Math.max(dias, inteiro(Object.hasOwn(estado, 'melhor') ? estado.melhor : 0));
  return { ultimo, dias, melhor };
}

/** Escolha de consentimento guardada no aparelho. Qualquer coisa fora do formato vale como "sem escolha". */
export function consentimentoValido(estado) {
  if (!estado || typeof estado !== 'object' || Array.isArray(estado)) return null;
  if (estado.v !== 1 || typeof estado.anuncios !== 'boolean' || typeof estado.estatisticas !== 'boolean') return null;
  return { v: 1, anuncios: estado.anuncios, estatisticas: estado.estatisticas };
}

/** Identificadores do Google aceitos na configuração (evita injetar endereço arbitrário de script). */
export const idAdsenseValido = v => typeof v === 'string' && /^ca-pub-\d{10,20}$/.test(v);
export const idGa4Valido = v => typeof v === 'string' && /^G-[A-Z0-9]{4,20}$/.test(v);

/** Só aceita endereço http(s) absoluto (links de afiliado da configuração). */
export function urlExternaSegura(valor) {
  if (typeof valor !== 'string' || valor.length > 500) return '';
  try {
    const u = new URL(valor);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}
