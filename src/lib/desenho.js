// Desenho das atividades em HTML/SVG. Tudo aqui devolve texto, então roda igual no build (Node)
// e no navegador: a folha que está no HTML estático é a mesma que o gerador refaz.
import { escapar as e } from './texto.js';
import { celulasDaPalavra } from './caca-palavras.js';
import { L, S } from './labirinto.js';
import { figuraSvg } from './figuras.js';

const FONTE = 'Arial, Helvetica, sans-serif';

/** Moldura de uma folha A4. */
export function folha({
  titulo,
  instrucao = '',
  miolo,
  dados,
  semente,
  cabecalho = true,
  gabarito = false,
  classe = '',
  nota = '',
}) {
  const cab =
    cabecalho && !gabarito
      ? `<div class="f-cab"><span class="f-campo f-nome">Nome:<i></i></span><span class="f-campo f-data">Data:<i></i></span><span class="f-campo f-turma">Turma:<i></i></span></div>`
      : '';
  return `<section class="folha${gabarito ? ' gabarito' : ''}${classe ? ' ' + classe : ''}" aria-label="${e(gabarito ? 'Gabarito: ' : 'Folha: ')}${e(titulo)}">
<div class="folha-int">${cab}
<div class="f-topo"><h2 class="f-titulo">${gabarito ? '<span class="f-selo">Gabarito</span> ' : ''}${e(titulo)}</h2>${instrucao ? `<p class="f-instrucao">${e(instrucao)}</p>` : ''}</div>
<div class="f-miolo">${miolo}</div>
<div class="f-rodape"><span>${e(dados.site.nome)} · ${e(dados.site.endereco)}</span><span>${nota ? e(nota) + ' · ' : ''}folha ${e(semente)}</span></div>
</div></section>`;
}

// ---------- Caça-palavras ----------
export function svgCacaPalavras(jogo, { gabarito = false, grande = false } = {}) {
  const { linhas, colunas, grade } = jogo;
  const W = colunas * 10,
    H = linhas * 10;
  let marcas = '';
  if (gabarito) {
    for (const p of jogo.palavras) {
      const cel = celulasDaPalavra(p);
      const [l0, c0] = cel[0],
        [l1, c1] = cel[cel.length - 1];
      marcas += `<line x1="${c0 * 10 + 5}" y1="${l0 * 10 + 5}" x2="${c1 * 10 + 5}" y2="${l1 * 10 + 5}"/>`;
    }
    marcas = `<g stroke="#f2b824" stroke-opacity=".55" stroke-width="7.4" stroke-linecap="round">${marcas}</g>`;
  }
  let letras = '';
  for (let l = 0; l < linhas; l++) {
    letras += `<text y="${l * 10 + 5}">`;
    for (let c = 0; c < colunas; c++)
      letras += `<tspan x="${c * 10 + 5}" dy="${c === 0 ? '.36em' : 0}">${e(grade[l][c])}</tspan>`;
    letras += '</text>';
  }
  return `<svg class="cp-grade" viewBox="-3 -3 ${W + 6} ${H + 6}" role="img" aria-label="Diagrama de letras do caça-palavras, ${linhas} por ${colunas}">
<rect x="-2" y="-2" width="${W + 4}" height="${H + 4}" rx="4" fill="#fff" stroke="#1e2a3a" stroke-width=".9"/>${marcas}
<g font-family="${FONTE}" font-size="${grande ? 6.6 : 6}" font-weight="${grande ? 700 : 600}" text-anchor="middle" fill="#111">${letras}</g></svg>`;
}

export function htmlCacaPalavras(jogo, opcoes = {}) {
  const n = jogo.palavras.length;
  const colunas = opcoes.grande ? (n > 9 ? 3 : 2) : n > 12 ? 4 : 3;
  const lista = jogo.palavras.map(p => `<li>${e(p.texto)}</li>`).join('');
  const largura = opcoes.grande
    ? 100
    : jogo.colunas <= 10
      ? 80
      : jogo.colunas <= 13
        ? 88
        : jogo.colunas <= 15
          ? 92
          : 96;
  return `<div class="cp${opcoes.grande ? ' cp-grande' : ''}"><div class="cp-area w-${largura}">${svgCacaPalavras(jogo, opcoes)}</div>
<ul class="cp-lista col-${colunas}${opcoes.gabarito ? ' feita' : ''}">${lista}</ul></div>`;
}

// ---------- Cruzadinha ----------
export function svgCruzadinha(cruz, { gabarito = false } = {}) {
  const W = cruz.colunas * 10,
    H = cruz.linhas * 10;
  let casas = '',
    textos = '';
  for (let l = 0; l < cruz.linhas; l++)
    for (let c = 0; c < cruz.colunas; c++) {
      const cel = cruz.celulas[l][c];
      if (!cel) continue;
      casas += `<rect x="${c * 10}" y="${l * 10}" width="10" height="10"/>`;
      if (cel.numero)
        textos += `<text x="${c * 10 + 0.9}" y="${l * 10 + 3.3}" font-size="2.9" font-weight="700">${cel.numero}</text>`;
      if (gabarito)
        textos += `<text x="${c * 10 + 5}" y="${l * 10 + 5.6}" dy=".36em" font-size="5.6" text-anchor="middle" font-weight="600">${e(cel.letra)}</text>`;
    }
  return `<svg class="cz-grade" viewBox="-1 -1 ${W + 2} ${H + 2}" role="img" aria-label="Diagrama da cruzadinha">
<g fill="#fff" stroke="#1e2a3a" stroke-width=".7">${casas}</g><g font-family="${FONTE}" fill="#111">${textos}</g></svg>`;
}

export function htmlCruzadinha(cruz, { gabarito = false, banco = false } = {}) {
  // Tamanho da casa em mm: cabe na largura útil (180 mm) e deixa espaço para as dicas
  const total = cruz.horizontais.length + cruz.verticais.length;
  const alturaMax = total > 12 ? 118 : 132;
  const casa = Math.min(180 / cruz.colunas, alturaMax / cruz.linhas, 12.5);
  const largura = Math.max(10, Math.min(100, Math.round((casa * cruz.colunas) / 1.8)));
  const dicas = lista =>
    lista
      .map(
        d =>
          `<li><b>${d.numero}.</b> ${e(d.dica)}${gabarito ? ` <i>${e(d.texto)}</i>` : ` <span class="cz-tam">(${d.tamanho})</span>`}</li>`
      )
      .join('');
  const todas = [...cruz.horizontais, ...cruz.verticais].map(d => d.texto).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return `<div class="cz"><div class="cz-area w-${largura}">${svgCruzadinha(cruz, { gabarito })}</div>
${banco && !gabarito ? `<p class="cz-banco"><b>Banco de palavras:</b> ${todas.map(e).join(' · ')}</p>` : ''}
<div class="cz-dicas${total > 12 ? ' densa' : ''}"><div><h3>Horizontais →</h3><ul>${dicas(cruz.horizontais)}</ul></div><div><h3>Verticais ↓</h3><ul>${dicas(cruz.verticais)}</ul></div></div></div>`;
}

// ---------- Sudoku ----------
export function svgSudoku(sud, { gabarito = false } = {}) {
  const { n, bl, bc } = sud;
  const T = n * 10;
  let finas = '',
    grossas = '',
    nums = '';
  for (let k = 1; k < n; k++) {
    const v = `M${k * 10} 0V${T}`,
      h = `M0 ${k * 10}H${T}`;
    if (k % bc === 0) grossas += v;
    else finas += v;
    if (k % bl === 0) grossas += h;
    else finas += h;
  }
  for (let i = 0; i < n * n; i++) {
    const l = Math.floor(i / n),
      c = i % n;
    const dado = sud.enunciado[i];
    if (dado) nums += `<text x="${c * 10 + 5}" y="${l * 10 + 5}" dy=".36em">${dado}</text>`;
    else if (gabarito)
      nums += `<text x="${c * 10 + 5}" y="${l * 10 + 5}" dy=".36em" fill="#c0392b" font-weight="400">${sud.solucao[i]}</text>`;
  }
  return `<svg class="sd-grade" viewBox="-1 -1 ${T + 2} ${T + 2}" role="img" aria-label="Sudoku ${n} por ${n}">
<rect width="${T}" height="${T}" fill="#fff"/><path d="${finas}" stroke="#8a93a0" stroke-width=".35" fill="none"/>
<path d="${grossas}" stroke="#1e2a3a" stroke-width="1" fill="none"/><rect width="${T}" height="${T}" fill="none" stroke="#1e2a3a" stroke-width="1.4"/>
<g font-family="${FONTE}" font-size="6.2" font-weight="700" text-anchor="middle" fill="#111">${nums}</g></svg>`;
}

// ---------- Labirinto ----------
/** Caminho SVG (atributo d) das paredes de um labirinto, com casas de 10 unidades. */
export function paredesLabirinto(lab) {
  const { linhas, colunas, casas } = lab;
  const W = colunas * 10,
    H = linhas * 10;
  // Borda externa com as aberturas de entrada (em cima, à esquerda) e saída (embaixo, à direita)
  let d = `M10 0H${W}V${H}M${W - 10} ${H}H0V0`;
  for (let l = 0; l < linhas - 1; l++) {
    let ini = -1;
    for (let c = 0; c <= colunas; c++) {
      const parede = c < colunas && !(casas[l][c] & S);
      if (parede && ini < 0) ini = c;
      if (!parede && ini >= 0) {
        d += `M${ini * 10} ${(l + 1) * 10}H${c * 10}`;
        ini = -1;
      }
    }
  }
  for (let c = 0; c < colunas - 1; c++) {
    let ini = -1;
    for (let l = 0; l <= linhas; l++) {
      const parede = l < linhas && !(casas[l][c] & L);
      if (parede && ini < 0) ini = l;
      if (!parede && ini >= 0) {
        d += `M${(c + 1) * 10} ${ini * 10}V${l * 10}`;
        ini = -1;
      }
    }
  }
  return d;
}

export function svgLabirinto(lab, { gabarito = false } = {}) {
  const { linhas, colunas } = lab;
  const W = colunas * 10,
    H = linhas * 10;
  const d = paredesLabirinto(lab);
  const esp = Math.max(0.9, Math.min(1.6, 22 / colunas));
  let caminho = '';
  if (gabarito && lab.solucao.length) {
    const pts = [`5,-6`, ...lab.solucao.map(([l, c]) => `${c * 10 + 5},${l * 10 + 5}`), `${W - 5},${H + 6}`];
    caminho = `<polyline points="${pts.join(' ')}" fill="none" stroke="#e4572e" stroke-width="${esp * 1.7}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const tf = Math.max(5, colunas * 0.42);
  return `<svg class="lb-grade" viewBox="-2 ${-tf * 1.9} ${W + 4} ${H + tf * 3.8}" role="img" aria-label="Labirinto de ${linhas} por ${colunas} casas">
<rect width="${W}" height="${H}" fill="#fff"/>${caminho}
<path d="${d}" fill="none" stroke="#1e2a3a" stroke-width="${esp}" stroke-linecap="round" stroke-linejoin="round"/>
<g font-family="${FONTE}" font-size="${tf}" font-weight="700" fill="#1e2a3a"><text x="0" y="${-tf * 0.55}">▼ Início</text><text x="${W}" y="${H + tf * 1.35}" text-anchor="end">Chegada ★</text></g></svg>`;
}

// ---------- Continhas ----------
const num = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function contaArmada(c, i, gabarito) {
  const cab = `<span class="ct-n">${i + 1}</span>`;
  if (c.op === 'divisao') {
    const resp = gabarito ? `<span class="quo res">${num(c.resultado)}</span>` : '<span class="quo"></span>';
    const resto = gabarito && c.resto ? `<span class="resto res">resto ${c.resto}</span>` : '';
    return `<div class="conta divi">${cab}<div class="dv"><span class="dvd">${num(c.a)}</span><span class="chave"><span class="dvs">${num(c.b)}</span>${resp}</span></div>${resto}</div>`;
  }
  return `<div class="conta arm">${cab}<div class="ar"><span>${num(c.a)}</span><span><b>${c.sinal}</b>${num(c.b)}</span><span class="tr"></span><span class="res">${gabarito ? num(c.resultado) : '&nbsp;'}</span></div></div>`;
}

function contaLinha(c, i, gabarito) {
  const vazio = v => (gabarito ? `<b class="res">${num(v)}</b>` : '<i class="lac"></i>');
  const a = c.lacuna === 'a' ? vazio(c.a) : num(c.a);
  const b = c.lacuna === 'b' ? vazio(c.b) : num(c.b);
  let r = c.lacuna ? num(c.resultado) : vazio(c.resultado);
  if (!c.lacuna && c.resto)
    r += gabarito
      ? ` <span class="res">(resto ${c.resto})</span>`
      : ' <span class="rs">resto <i class="lac curta"></i></span>';
  return `<div class="conta lin"><span class="ct-n">${i + 1}</span><span class="ex">${a} ${c.sinal} ${b} = ${r}</span></div>`;
}

export function htmlContinhas(contas, { formato = 'armada', gabarito = false, colunas = 4 } = {}) {
  const itens = contas
    .map((c, i) => (formato === 'armada' ? contaArmada(c, i, gabarito) : contaLinha(c, i, gabarito)))
    .join('');
  return `<div class="ct ct-${formato} grade-${colunas}">${itens}</div>`;
}

// ---------- Tabuada ----------
const fato = (f, gabarito, mostrar) =>
  `<li>${f.a} × ${f.b} = ${mostrar || gabarito ? `<b class="${mostrar ? '' : 'res'}">${f.resultado}</b>` : '<i class="lac curta"></i>'}</li>`;

export function htmlTabuadaEstudo(n, ordem, embaralhada, gabarito) {
  const seq = Array.from({ length: 10 }, (_, i) => n * (i + 1));
  const mostra = i => i < 2 || gabarito;
  return `<div class="tb tb-estudo">
<div class="tb-bloco"><h3>1. Leia em voz alta</h3><ul class="tb-lista modelo">${ordem.map(f => fato(f, false, true)).join('')}</ul></div>
<div class="tb-bloco"><h3>2. Complete na ordem</h3><ul class="tb-lista">${ordem.map(f => fato(f, gabarito)).join('')}</ul></div>
<div class="tb-bloco"><h3>3. Agora fora de ordem</h3><ul class="tb-lista">${embaralhada.map(f => fato(f, gabarito)).join('')}</ul></div>
<div class="tb-seq"><h3>4. Complete a sequência de ${n} em ${n}</h3><ol>${seq.map((v, i) => `<li${mostra(i) ? (i < 2 ? '' : ' class="res"') : ''}>${mostra(i) ? v : ''}</li>`).join('')}</ol></div></div>`;
}

export function htmlTabuadaTabela() {
  let h = '<div class="tb tb-tabela">';
  for (let a = 1; a <= 10; a++) {
    h += `<div class="tb-mini"><h3>Tabuada do ${a}</h3><ul>`;
    for (let b = 1; b <= 10; b++) h += `<li>${a} × ${b} = <b>${a * b}</b></li>`;
    h += '</ul></div>';
  }
  return h + '</div>';
}

export function htmlPitagoras(gabarito) {
  let h = '<table class="tb-pit"><tr><th>×</th>';
  for (let b = 1; b <= 10; b++) h += `<th>${b}</th>`;
  h += '</tr>';
  for (let a = 1; a <= 10; a++) {
    h += `<tr><th>${a}</th>`;
    for (let b = 1; b <= 10; b++) h += `<td${gabarito ? ' class="res"' : ''}>${gabarito ? a * b : ''}</td>`;
    h += '</tr>';
  }
  return h + '</table>';
}

export function htmlTabuadaEmbaralhada(fatos, gabarito) {
  return `<ul class="tb tb-emb">${fatos.map((f, i) => `<li><span class="ct-n">${i + 1}</span>${f.a} × ${f.b} = ${gabarito ? `<b class="res">${f.resultado}</b>` : '<i class="lac curta"></i>'}</li>`).join('')}</ul>`;
}

// ---------- Bingo ----------
export function htmlCartela(cartela, { numero, cabecalho = null, titulo = 'BINGO' } = {}) {
  const longo = cartela.casas.some(v => String(v ?? '').length > 6);
  let h = `<div class="bg-cartela bg-${cartela.colunas}${longo ? ' bg-longo' : ''}"><div class="bg-topo"><span>${e(titulo)}</span><span>Cartela ${numero}</span></div><div class="bg-casas grade-${cartela.colunas}">`;
  if (cabecalho) h += cabecalho.map(x => `<b class="bg-letra">${e(x)}</b>`).join('');
  h += cartela.casas
    .map(v => (v === null ? '<span class="bg-livre">★<small>livre</small></span>' : `<span>${e(v)}</span>`))
    .join('');
  return h + '</div></div>';
}

export function htmlSorteio(itens, { perguntas = null } = {}) {
  const pecas = itens.map((v, i) => `<span>${e(perguntas ? perguntas[i] : v)}</span>`).join('');
  const longo = itens.some((v, i) => String(perguntas ? perguntas[i] : v).length > 4);
  return `<div class="bg-sorteio${longo ? ' bg-longo' : ''}${itens.length > 60 ? ' bg-muitas' : ''}">${pecas}</div>`;
}

// ---------- Alfabetização ----------
const casaLetra = (conteudo = '', classe = '') => `<span class="al-casa ${classe}">${conteudo}</span>`;

export function htmlAlfabetizacao(ex, gabarito) {
  const fig = it => figuraSvg(it.figura, 'al-fig');
  const { tipo, itens } = ex;
  if (tipo === 'ligue') {
    const esq = itens
      .map(
        (it, i) => `<li><span>${e(it.palavra)}</span><i class="al-ponto" data-n="${gabarito ? i + 1 : ''}"></i></li>`
      )
      .join('');
    const dir = ex.ordemFiguras
      .map(i => `<li><i class="al-ponto" data-n="${gabarito ? i + 1 : ''}"></i>${fig(itens[i])}</li>`)
      .join('');
    return `<div class="al al-ligue${gabarito ? ' com-resp' : ''}"><ul class="al-palavras">${esq}</ul><ul class="al-figuras">${dir}</ul></div>`;
  }
  const corpo = itens
    .map((it, i) => {
      let ex2 = '';
      if (tipo === 'vogais')
        ex2 = `<div class="al-letras">${it.letras.map(x => (x.oculta ? casaLetra(gabarito ? e(x.letra) : '', gabarito ? 'res' : 'vazia') : casaLetra(e(x.letra)))).join('')}</div>`;
      else if (tipo === 'silaba')
        ex2 = `<div class="al-letras">${it.silabas.map((s, k) => (k === it.falta ? casaLetra(gabarito ? e(s) : '', (gabarito ? 'res' : 'vazia') + ' larga') : casaLetra(e(s), 'larga'))).join('')}</div>`;
      else if (tipo === 'ordenar')
        ex2 = `<div class="al-letras solta">${it.embaralhadas.map(s => casaLetra(e(s), 'larga')).join('')}</div><div class="al-linha">${gabarito ? `<b class="res">${e(it.palavra)}</b>` : ''}</div>`;
      else if (tipo === 'inicial')
        ex2 = `<div class="al-letras">${casaLetra(gabarito ? e(it.palavra[0]) : '', (gabarito ? 'res' : 'vazia') + ' grande')}</div>`;
      else if (tipo === 'escreva')
        ex2 = `<div class="al-linha">${gabarito ? `<b class="res">${e(it.palavra)}</b>` : ''}</div>`;
      else if (tipo === 'separar') {
        const casas = Array.from({ length: Math.max(4, it.silabas.length) }, (_, k) =>
          casaLetra(
            gabarito && it.silabas[k] ? e(it.silabas[k]) : '',
            (gabarito && it.silabas[k] ? 'res ' : 'vazia ') + 'larga'
          )
        ).join('');
        return `<li class="al-item al-sep"><span class="ct-n">${i + 1}</span><b class="al-palavra">${e(it.palavra)}</b><div class="al-letras">${casas}</div><span class="al-conta">${casaLetra(gabarito ? it.silabas.length : '', gabarito ? 'res' : 'vazia')} sílabas</span></li>`;
      }
      return `<li class="al-item"><span class="ct-n">${i + 1}</span>${fig(it)}<div class="al-ex">${ex2}</div></li>`;
    })
    .join('');
  return `<ul class="al al-${tipo}">${corpo}</ul>`;
}

// ---------- Caligrafia ----------
const ESTILOS = {
  cursiva: { familia: "'Playwrite BR'", metrica: 'cursiva' },
  bastao: { familia: "'Raleway Dots'", metrica: 'bastao' },
};

export function larguraTexto(texto, metrica, tamanho) {
  let w = 0;
  for (const ch of texto) w += metrica.avanco[ch] ?? metrica.avanco.n ?? 600;
  return (w * tamanho) / metrica.upm;
}

/**
 * Folha de caligrafia em SVG (unidade = 0,1 mm; largura útil 1800).
 * @param {{texto:string, tipo:'tracejar'|'copiar'|'vazia'}[]} linhas
 */
export function svgCaligrafia(linhas, { estilo = 'cursiva', alturaX = 50, traco = 'pontilhado', metricas }) {
  const est = ESTILOS[estilo] || ESTILOS.cursiva;
  const m = metricas[est.metrica];
  const tam = (alturaX * m.upm) / m.xAltura; // tamanho da fonte para a altura de "x" pedida
  const asc = (Math.max(m.ascendente, m.maiuscula) * tam) / m.upm;
  const desc = (-m.descendente * tam) / m.upm;
  const passo = asc + desc + alturaX * 0.55;
  const W = 1800;
  const cursiva = estilo === 'cursiva';
  const idPad = `pt${Math.round(tam)}`;
  const lado = tam * 0.105;
  let h = '';
  linhas.forEach((ln, i) => {
    const base = asc + i * passo + 6;
    const guias = `<path d="M0 ${base - asc}H${W}M0 ${base}H${W}" stroke="#7d8fa6" stroke-width="2.2"/><path d="M0 ${base - alturaX}H${W}" stroke="#7d8fa6" stroke-width="1.8" stroke-dasharray="14 10"/><path d="M0 ${base + desc}H${W}" stroke="#b9c3d0" stroke-width="1.6"/>`;
    let textos = '';
    if (ln.tipo !== 'vazia' && ln.texto) {
      const larg = larguraTexto(ln.texto, m, tam);
      const vao = Math.max(alturaX * 1.1, tam * 0.5);
      let x = 14;
      const escala = larg > W - 28 ? (W - 28) / larg : 1;
      const attrEscala = escala < 1 ? ` textLength="${W - 28}" lengthAdjust="spacingAndGlyphs"` : '';
      const modelo = cursiva ? `fill="#111" font-weight="400"` : `fill="#000"`;
      textos += `<text x="${x}" y="${base}" ${modelo}${attrEscala}>${e(ln.texto)}</text>`;
      x += larg * escala + vao;
      if (ln.tipo === 'tracejar') {
        const pontilhado = cursiva
          ? traco === 'cinza'
            ? `fill="#c6ccd4" font-weight="300"`
            : `fill="url(#${idPad})" font-weight="400"`
          : `fill="#8d96a3"`;
        while (x + larg <= W - 10) {
          textos += `<text x="${x}" y="${base}" ${pontilhado}>${e(ln.texto)}</text>`;
          x += larg + vao;
        }
      }
    }
    h += guias + textos;
  });
  const H = linhas.length * passo + 12;
  const defs =
    cursiva && traco !== 'cinza'
      ? `<defs><pattern id="${idPad}" width="${lado}" height="${lado}" patternUnits="userSpaceOnUse"><circle cx="${lado / 2}" cy="${lado / 2}" r="${lado * 0.33}" fill="#3a4351"/></pattern></defs>`
      : '';
  return `<svg class="cg-folha" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pauta de caligrafia" font-family="${est.familia}" font-size="${tam}">${defs}${h}</svg>`;
}

/** Quantas linhas de pauta cabem na folha para uma altura de "x" (em 0,1 mm). */
export function linhasPorFolha({ estilo = 'cursiva', alturaX = 50, metricas, alturaUtil = 2180 }) {
  const m = metricas[(ESTILOS[estilo] || ESTILOS.cursiva).metrica];
  const tam = (alturaX * m.upm) / m.xAltura;
  const passo = ((Math.max(m.ascendente, m.maiuscula) - m.descendente) * tam) / m.upm + alturaX * 0.55;
  return Math.max(2, Math.floor(alturaUtil / passo));
}
