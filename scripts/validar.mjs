// Valida os arquivos de conteúdo (conteudo/temas/*.json e conteudo/alfabetizacao.json).
// Uso: npm run validar            (sai com código 1 se houver erro)
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chavePalavra } from '../src/lib/texto.js';
import { FIGURAS } from '../src/lib/figuras.js';

export const GRUPOS = ['natureza', 'escola', 'cotidiano', 'brasil-e-mundo', 'datas', 'ingles', 'cultura'];
export const REGRAS = {
  minPalavras: 16,
  maxPalavras: 40,
  minLetras: 3,
  maxLetras: 16,
  minDicas: 10,
  minDica: 8,
  maxDica: 95,
};

// CONTEUDO_DIR existe para os testes montarem o site com um conteúdo de propósito errado.
export const PASTA_CONTEUDO = process.env.CONTEUDO_DIR
  ? pathToFileURL(`${process.env.CONTEUDO_DIR}/`)
  : new URL('../conteudo/', import.meta.url);
const raiz = PASTA_CONTEUDO;

function conferirCampos(slug, tema, datasConhecidas, erro) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) erro('nome de arquivo deve ser minúsculo, sem acento, com hífens');
  for (const campo of ['titulo', 'descricao', 'comoUsar']) {
    if (typeof tema[campo] !== 'string' || tema[campo].trim().length < 3) erro(`campo "${campo}" faltando`);
  }
  if (tema.descricao && tema.descricao.length > 220) erro('descricao com mais de 220 caracteres');
  if (tema.descricao && tema.descricao.length < 40) erro('descricao curta demais (mínimo 40 caracteres)');
  if (tema.comoUsar && tema.comoUsar.length < 60) erro('comoUsar curto demais (mínimo 60 caracteres)');
  if (!GRUPOS.includes(tema.grupo)) erro(`grupo "${tema.grupo}" desconhecido (use: ${GRUPOS.join(', ')})`);
  if (tema.data && datasConhecidas && !datasConhecidas.includes(tema.data))
    erro(`data "${tema.data}" não existe em conteudo/datas.json`);
}

function conferirPalavra(p, vistas, erro) {
  if (typeof p !== 'string') return erro('palavra que não é texto');
  if (p !== p.trim() || /\s{2,}/.test(p)) erro(`"${p}": espaços sobrando`);
  if (p !== p.toUpperCase()) erro(`"${p}": deve estar em maiúsculas`);
  if (!/^[A-ZÁÀÂÃÉÊÍÓÔÕÚÜÇ]+([ -][A-ZÁÀÂÃÉÊÍÓÔÕÚÜÇ]+)*$/.test(p))
    erro(`"${p}": caractere não permitido (só letras, espaço e hífen)`);
  if (p.normalize('NFC') !== p) erro(`"${p}": acentos fora do padrão NFC`);
  const chave = chavePalavra(p);
  if (chave.length < REGRAS.minLetras) erro(`"${p}": menos de ${REGRAS.minLetras} letras`);
  if (chave.length > REGRAS.maxLetras) erro(`"${p}": mais de ${REGRAS.maxLetras} letras`);
  if (vistas.has(chave)) erro(`"${p}" repete "${vistas.get(chave)}" (ficam iguais sem acento)`);
  vistas.set(chave, p);
}

/** Confere a lista e devolve as palavras pela chave (a forma que vai para o diagrama). */
function conferirPalavras(palavras, erro) {
  if (palavras.length < REGRAS.minPalavras || palavras.length > REGRAS.maxPalavras)
    erro(`tem ${palavras.length} palavras (permitido: ${REGRAS.minPalavras} a ${REGRAS.maxPalavras})`);
  const vistas = new Map();
  for (const p of palavras) conferirPalavra(p, vistas, erro);
  const curtas = [...vistas.keys()].filter(c => c.length <= 10).length;
  if (curtas < 10) erro(`só ${curtas} palavras com até 10 letras (o diagrama pequeno precisa de pelo menos 10)`);
  return vistas;
}

function avisarPalavrasContidas(vistas, aviso) {
  for (const [a, textoA] of vistas)
    for (const [b, textoB] of vistas) {
      if (a !== b && b.includes(a) && a.length >= 4)
        aviso(`"${textoA}" está dentro de "${textoB}" (nunca saem juntas na mesma folha)`);
    }
}

const semAcentoComEspacos = t =>
  t
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-ZÇ]+/g, ' ');

function conferirDica(palavra, dica, palavras, erro) {
  if (!palavras.includes(palavra)) erro(`dica para "${palavra}", que não está em palavras`);
  if (typeof dica !== 'string' || dica.trim().length < REGRAS.minDica)
    return erro(`dica faltando ou curta demais para "${palavra}"`);
  if (dica.length > REGRAS.maxDica) erro(`dica de "${palavra}" com mais de ${REGRAS.maxDica} caracteres`);
  if (/[.]$/.test(dica)) erro(`dica de "${palavra}" não deve terminar com ponto`);
  const texto = chavePalavra(dica) ? semAcentoComEspacos(dica) : ''; // sem nenhuma letra não há o que comparar
  if (` ${texto} `.includes(` ${semAcentoComEspacos(palavra)} `))
    erro(`a dica de "${palavra}" entrega a resposta`);
}

function conferirDicas(tema, palavras, erro, aviso) {
  const dicas = tema.dicas && typeof tema.dicas === 'object' ? Object.entries(tema.dicas) : [];
  if (dicas.length < REGRAS.minDicas)
    erro(`tem ${dicas.length} dicas (mínimo ${REGRAS.minDicas} para gerar a cruzadinha)`);
  for (const [palavra, dica] of dicas) conferirDica(palavra, dica, palavras, erro);
  const semDica = palavras.filter(p => !dicas.some(([palavra]) => palavra === p));
  if (semDica.length) aviso(`${semDica.length} palavra(s) sem dica (ficam só no caça-palavras): ${semDica.join(', ')}`);
}

export function validarTema(slug, tema, datasConhecidas = null) {
  const erros = [],
    avisos = [];
  const erro = m => erros.push(`${slug}: ${m}`);
  const aviso = m => avisos.push(`${slug}: ${m}`);
  const palavras = Array.isArray(tema.palavras) ? tema.palavras : [];
  conferirCampos(slug, tema, datasConhecidas, erro);
  avisarPalavrasContidas(conferirPalavras(palavras, erro), aviso);
  if (tema.dicas !== undefined) conferirDicas(tema, palavras, erro, aviso);
  return { erros, avisos };
}

export function carregarTemas() {
  const pasta = new URL('temas/', raiz);
  const temas = {};
  for (const arq of readdirSync(pasta)
    .filter(a => a.endsWith('.json'))
    .sort()) {
    temas[arq.replace(/\.json$/, '')] = JSON.parse(readFileSync(new URL(arq, pasta), 'utf8'));
  }
  return temas;
}

export function validarTudo() {
  const erros = [],
    avisos = [];
  let datas = null;
  try {
    datas = Object.keys(JSON.parse(readFileSync(new URL('datas.json', raiz), 'utf8')).datas);
  } catch {
    /* ainda não existe */
  }
  let temas;
  try {
    temas = carregarTemas();
  } catch (e) {
    return { erros: [`JSON inválido em conteudo/temas: ${e.message}`], avisos, total: 0, comDicas: 0 };
  }
  for (const [slug, tema] of Object.entries(temas)) {
    const r = validarTema(slug, tema, datas);
    erros.push(...r.erros);
    avisos.push(...r.avisos);
  }
  const titulos = new Map();
  for (const [slug, tema] of Object.entries(temas)) {
    if (titulos.has(tema.titulo)) erros.push(`${slug}: título repetido de ${titulos.get(tema.titulo)}`);
    titulos.set(tema.titulo, slug);
  }
  // Banco da alfabetização
  const banco = JSON.parse(readFileSync(new URL('alfabetizacao.json', raiz), 'utf8')).palavras;
  const vistas = new Set();
  for (const p of banco) {
    if (p.silabas.join('') !== p.palavra.replace(/-/g, ''))
      erros.push(`alfabetizacao: sílabas de "${p.palavra}" não formam a palavra`);
    if (vistas.has(p.palavra)) erros.push(`alfabetizacao: "${p.palavra}" repetida`);
    vistas.add(p.palavra);
    if (p.figura && !FIGURAS[p.figura])
      erros.push(`alfabetizacao: figura "${p.figura}" não existe em src/lib/figuras.js`);
  }
  return {
    erros,
    avisos,
    total: Object.keys(temas).length,
    comDicas: Object.values(temas).filter(t => t.dicas).length,
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const r = validarTudo();
  if (process.argv.includes('--avisos')) for (const a of r.avisos) console.log('aviso:', a);
  for (const e of r.erros) console.error('ERRO:', e);
  console.log(
    `${r.total} temas (${r.comDicas} com dicas para cruzadinha), ${r.erros.length} erro(s), ${r.avisos.length} aviso(s)${process.argv.includes('--avisos') ? '' : ' (use --avisos para ver)'}`
  );
  process.exit(r.erros.length ? 1 : 0);
}
