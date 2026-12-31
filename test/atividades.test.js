// Opções de cada atividade: o que muda na folha, no gabarito, nos controles e no link do jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ATIVIDADES, resolverParametros, montarAtividade, htmlControles, hashJogar } from '../src/lib/atividades.js';
import { larguraTexto, linhasPorFolha, svgCaligrafia, folha } from '../src/lib/desenho.js';

const ler = arquivo => JSON.parse(readFileSync(new URL(`../${arquivo}`, import.meta.url), 'utf8'));
const site = { nome: 'Imprime Aí', endereco: 'exemplo.test' };
const banco = ler('conteudo/alfabetizacao.json').palavras;
const metricas = ler('vendor/fontes/metricas.json');
const ANIMAIS = ler('conteudo/temas/animais.json');
const gerar = (tipo, op = {}, tema = null) => {
  const dados = { site, banco, metricas, tema };
  const p = resolverParametros(tipo, {}, op);
  const r = montarAtividade(tipo, p, dados);
  return { ...r, p, html: r.folhas.join(''), gab: r.gabaritos.join(''), controles: htmlControles(tipo, p, dados) };
};
const contar = (html, re) => (html.match(re) || []).length;
const DOZE = 'gato,pato,rato,bola,casa,dado,faca,mala,sapo,vaca,lobo,urso';

test('caça-palavras: tema, palavras próprias, letras grandes e aviso do que não coube', () => {
  const tema = gerar('caca-palavras', {}, ANIMAIS);
  assert.equal(tema.titulo, 'Caça-palavras: Animais');
  assert.match(tema.controles, /Trocar as palavras \(opcional\)/);
  const minhas = gerar('caca-palavras', { lista: 'bola, casa, dado; vaca\nurso, x' }, ANIMAIS);
  assert.equal(minhas.titulo, 'Caça-palavras', 'com palavras próprias o título não fala do tema');
  assert.equal(contar(minhas.html, /<li>/g), 5, 'a palavra de uma letra só fica de fora');
  assert.equal(
    gerar('caca-palavras', { lista: 'bola, casa' }).html.includes('<li>bola</li>'),
    false,
    'menos de 4 palavras: usa o exemplo'
  );
  const grande = gerar('caca-palavras', { letras: 'grandes', lista: 'bola,casa,dado,vaca' });
  assert.match(grande.html, /folha-grande/);
  assert.match(grande.html, /font-size="6\.6" font-weight="700"/);
  assert.match(grande.html, /cp-lista col-2/);
  assert.match(gerar('caca-palavras', { letras: 'grandes', tam: 'g' }).html, /cp-lista col-3/);
  const enorme = gerar('caca-palavras', { tam: 'p', lista: 'bola,casa,dado,vaca,paralelepipedo' });
  assert.equal(enorme.aviso, '', 'palavra maior que o diagrama nem entra no sorteio');
  assert.equal(enorme.html.includes('paralelepipedo'), false);
});

test('caça-palavras: uma palavra só, diagrama maior e aviso quando não cabe', () => {
  const longas = ['a', 'b', 'c'].map(x => x.repeat(25)).join(',');
  assert.match(gerar('caca-palavras', { lista: `bola,${longas}` }).html, /Encontre 1 palavra no diagrama/);
  assert.match(gerar('caca-palavras', { tam: 'gg' }).html, /cp-area w-96/);
  const lista = 'abcdefghij,klmnopqrst,uvxzabcdef,ghijklmnop,qrstuvxzab,cdefghijkl,mnopqrstuv';
  const cheias = Array.from({ length: 40 }, (_, i) =>
    gerar('caca-palavras', { tam: 'p', nivel: 'facil', s: `c${i}`, lista })
  ).filter(r => r.aviso);
  assert.ok(cheias.length > 0);
  assert.match(cheias[0].aviso, /^Não coube no diagrama: [a-z, ]+\. Escolha um tamanho maior\.$/i);
});

test('cruzadinha: tema, dicas próprias, banco de palavras e avisos', () => {
  const tema = gerar('cruzadinha', { banco: '1' }, ANIMAIS);
  assert.equal(tema.titulo, 'Cruzadinha: Animais');
  assert.match(tema.html, /<p class="cz-banco"><b>Banco de palavras:<\/b> [A-ZÀ-Ú]+ · /);
  assert.equal(tema.gab.includes('cz-banco'), false);
  assert.match(tema.controles, /Trocar palavras e dicas \(opcional\)/);
  assert.match(gerar('cruzadinha', { q: '15' }, ANIMAIS).html, /cz-dicas densa/);
  const isolada = gerar('cruzadinha', { lista: 'gato = mia\npato = nada\nrato = roe\nxyz = nada em comum' }, ANIMAIS);
  assert.equal(isolada.titulo, 'Cruzadinha');
  assert.equal(isolada.aviso, 'Não deu para encaixar: XYZ. Gere outra ou troque a palavra.');
  const longas = ['a', 'b', 'c', 'd'].map(x => `${x.repeat(16)} = dica`).join('\n');
  assert.throws(
    () => gerar('cruzadinha', { lista: longas }),
    /Nenhuma palavra coube na cruzadinha\. Use palavras de 2 a 15 letras/
  );
  assert.throws(
    () => gerar('cruzadinha', {}, { titulo: 'Praia', palavras: ANIMAIS.palavras }),
    /Este tema não tem dicas para cruzadinha/
  );
});

test('sudoku: a instrução acompanha o formato e a legenda só aparece com mais de um jogo', () => {
  for (const [tam, texto] of [
    ['4', 'cada quadrado 2 × 2'],
    ['6', 'cada retângulo 2 × 3'],
    ['9', 'cada quadrado 3 × 3'],
  ]) {
    const r = gerar('sudoku', { tam, q: '1' });
    assert.ok(r.html.includes(texto), tam);
    assert.equal(r.titulo, `Sudoku ${tam} × ${tam}: nível fácil`);
    assert.equal(r.html.includes('<figcaption>'), false);
  }
  assert.equal(contar(gerar('sudoku', { tam: '4', q: '6' }).html, /<figcaption>/g), 6);
  assert.equal(gerar('sudoku', { nivel: 'impossivel', tam: '4' }).titulo, 'Sudoku 4 × 4: nível fácil');
});

test('continhas: colunas e quantidade se ajustam ao tamanho das contas', () => {
  const plano = op => {
    const { colunas, quantidade } = ATIVIDADES.continhas.plano(resolverParametros('continhas', {}, op));
    return [colunas, quantidade];
  };
  assert.deepEqual(plano({}), [4, 20]);
  assert.deepEqual(plano({ op: 'divisao', n: '3' }), [3, 9], 'divisão armada precisa de rascunho');
  assert.deepEqual(plano({ op: 'multiplicacao', n: '5' }), [3, 9]);
  assert.deepEqual(plano({ op: 'multiplicacao', n: '4' }), [3, 12]);
  assert.deepEqual(plano({ op: 'adicao', n: '5' }), [3, 12]);
  assert.deepEqual(plano({ f: 'linha' }), [3, 30]);
  assert.deepEqual(plano({ f: 'linha', op: 'adicao', n: '5' }), [2, 20]);
  assert.deepEqual(plano({ f: 'linha', op: 'divisao', n: '3' }), [2, 20]);
  assert.deepEqual(plano({ q: '30' }), [5, 30], 'mais de 24 contas armadas: cinco colunas');
  assert.deepEqual(plano({ q: '500' }), [5, 30], 'o limite vale para o que vem do endereço');
  assert.deepEqual(plano({ op: 'nada', n: '99', f: 'torta' }), [4, 20]);
});

test('continhas: formatos em linha e com lacuna, com o resto da divisão no gabarito', () => {
  const lacuna = gerar('continhas', { f: 'lacuna', q: '24' });
  assert.match(lacuna.html, /Descubra o número que falta/);
  assert.match(lacuna.html, /<span class="ex"><i class="lac"><\/i> \+ \d+ = \d+<\/span>/, 'esconde a primeira parcela');
  assert.match(lacuna.html, /<span class="ex">\d+ \+ <i class="lac"><\/i> = \d+<\/span>/, 'esconde a segunda parcela');
  for (const [, a, b, r] of lacuna.gab.matchAll(
    /<span class="ex">(?:<b class="res">)?(\d+)(?:<\/b>)? \+ (?:<b class="res">)?(\d+)(?:<\/b>)? = (\d+)</g
  ))
    assert.equal(Number(a) + Number(b), Number(r));
  const resto = gerar('continhas', { op: 'divisao', n: '4', f: 'linha' });
  assert.match(resto.html, /Resolva as contas e escreva o resultado/);
  assert.match(resto.html, /<span class="rs">resto <i class="lac curta">/);
  assert.match(resto.gab, /<span class="res">\(resto \d+\)<\/span>/);
  assert.match(gerar('continhas', { op: 'divisao', n: '4' }).gab, /<span class="resto res">resto \d+<\/span>/);
});

test('continhas: mistura por ano e controles que dependem do conteúdo', () => {
  const ano = gerar('continhas', { op: 'ano3' });
  assert.equal(ano.titulo, 'Continhas do 3º ano');
  assert.equal(ano.controles.includes('name="n"'), false, 'na mistura não há dificuldade para escolher');
  assert.match(ano.controles, /name="r"/);
  assert.equal(gerar('continhas', { op: 'multiplicacao', n: '1' }).controles.includes('name="r"'), false);
  assert.match(gerar('continhas', { op: 'invalida' }).controles, /name="n"/);
});

test('tabuada: tabela completa, pitagórica e embaralhada trazem os resultados certos', () => {
  const tabela = gerar('tabuada', { modo: 'tabela' });
  assert.equal(tabela.titulo, 'Tabuada completa do 1 ao 10');
  assert.deepEqual(tabela.gabaritos, []);
  const fatos = [...tabela.html.matchAll(/<li>(\d+) × (\d+) = <b>(\d+)<\/b>/g)];
  assert.equal(fatos.length, 100);
  for (const [, a, b, r] of fatos) assert.equal(a * b, Number(r));

  const pit = gerar('tabuada', { modo: 'pitagoras' });
  assert.equal(contar(pit.html, /<td><\/td>/g), 100);
  assert.match(pit.gab, /<tr><th>7<\/th>.*<td class="res">70<\/td><\/tr>/);

  const emb = gerar('tabuada', { modo: 'embaralhada', de: '4', ate: '3' });
  assert.equal(emb.titulo, 'Tabuada embaralhada do 3 ao 4', 'aceita a faixa invertida');
  assert.match(emb.controles, /name="de"/);
  assert.equal(emb.html.includes('class="res"'), false);
  const respostas = [...emb.gab.matchAll(/(\d+) × (\d+) = <b class="res">(\d+)<\/b>/g)];
  assert.equal(respostas.length, 45);
  for (const [, a, b, r] of respostas) {
    assert.equal(a * b, Number(r));
    assert.ok(a === '3' || a === '4');
  }
  assert.equal(gerar('tabuada', { modo: 'embaralhada', de: '7', ate: '7' }).titulo, 'Tabuada do 7 embaralhada');
});

test('bingo: cada tipo tem as fichas e as cartelas certas', () => {
  const fichas = r =>
    [...r.folhas.at(-1).matchAll(/<span>([^<]+)<\/span>/g)].map(m => m[1]).filter(x => !/Imprime|folha a/.test(x));
  assert.equal(fichas(gerar('bingo', { tipo: '50' })).length, 50);
  assert.equal(fichas(gerar('bingo', { tipo: '30' })).length, 30);
  assert.equal(fichas(gerar('bingo', { tipo: 'letras' })).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.match(gerar('bingo', { tipo: 'silabas' }).titulo, /sílabas/);
  assert.equal(contar(gerar('bingo', { tipo: '50', q: '10' }).html, /class="bg-topo"/g), 10);

  const minhas = gerar('bingo', { tipo: 'palavras', lista: `${DOZE},gato` }, ANIMAIS);
  assert.equal(minhas.titulo, 'Bingo de palavras');
  assert.deepEqual(fichas(minhas), DOZE.toUpperCase().split(',').sort());
  assert.match(minhas.controles, /Trocar as palavras \(opcional\)/);
  assert.equal(
    gerar('bingo', { tipo: 'palavras', lista: 'so,tres,aqui' }, ANIMAIS).titulo,
    'Bingo de palavras: Animais'
  );
  assert.match(gerar('bingo', { tipo: 'palavras' }).controles, /Suas palavras/);
});

test('bingo da tabuada: faixa pequena cresce até ter resultados suficientes e o gabarito confere', () => {
  const r = gerar('bingo', { tipo: 'tabuada', de: '2', ate: '2' });
  assert.equal(r.titulo, 'Bingo da tabuada do 2 ao 4');
  assert.match(r.controles, /name="ate"/);
  const respostas = [...r.gab.matchAll(/<li>(\d+) × (\d+) = <b class="res">(\d+)<\/b>/g)];
  assert.ok(respostas.length >= 20);
  for (const [, a, b, x] of respostas) assert.equal(a * b, Number(x));
  assert.equal(
    gerar('bingo', { tipo: 'tabuada', de: '10', ate: '10' }).titulo,
    'Bingo da tabuada do 8 ao 10',
    'no fim da faixa, cresce para baixo'
  );
});

test('alfabetização: tipo desconhecido vira o primeiro exercício', () => {
  assert.equal(gerar('alfabetizacao', { tipo: 'inexistente' }).titulo, 'Complete com as vogais');
  assert.equal(gerar('alfabetizacao', { tipo: 'silaba', titulo: 'Turma <b>A</b>' }).titulo, 'Turma <b>A</b>');
});

test('caligrafia: letra, tamanho, modo e traço mudam a pauta', () => {
  const bastao = gerar('caligrafia', { estilo: 'bastao', texto: 'ANA' });
  assert.equal(bastao.titulo, 'Caligrafia: letra bastão');
  assert.match(bastao.html, /Raleway Dots/);
  assert.equal(bastao.html.includes('<pattern'), false);
  assert.equal(bastao.controles.includes('name="traco"'), false);
  const cursiva = gerar('caligrafia', { texto: 'Ana' });
  assert.match(cursiva.html, /<pattern id="pt\d+"/);
  const cinza = gerar('caligrafia', { traco: 'cinza', texto: 'Ana' });
  assert.match(cinza.html, /fill="#c6ccd4"/);
  assert.equal(cinza.html.includes('<pattern'), false);
  const linhas = op => {
    const p = resolverParametros('caligrafia', {}, op);
    return ATIVIDADES.caligrafia.linhas(p, { metricas }).linhas;
  };
  assert.deepEqual([...new Set(linhas({ modo: 'tracejar' }).map(l => l.tipo))], ['tracejar']);
  assert.deepEqual([...new Set(linhas({ modo: 'copiar' }).map(l => l.tipo))], ['copiar']);
  assert.deepEqual(
    linhas({})
      .slice(0, 2)
      .map(l => l.tipo),
    ['tracejar', 'vazia']
  );
  assert.equal(linhas({ texto: '' })[0].texto, 'Aa');
  assert.equal(linhas({ texto: ' \n ' })[0].texto, 'Aa', 'sem nada escrito, treina a letra A');
  assert.ok(linhas({ tam: 'p' }).length > linhas({ tam: 'g' }).length);
  assert.ok(linhas({ tam: 'p', cab: '0' }).length >= linhas({ tam: 'p' }).length);
  assert.match(gerar('caligrafia', { modo: 'copiar' }).html, /Observe o modelo e copie/);
});

test('caligrafia: frase longa é espremida para caber na linha e letra sem medida usa uma largura média', () => {
  const longa = svgCaligrafia(
    [{ texto: 'uma frase bem comprida que não cabe na pauta de jeito nenhum', tipo: 'tracejar' }],
    { alturaX: 62, metricas }
  );
  assert.match(longa, /textLength="1772" lengthAdjust="spacingAndGlyphs"/);
  assert.equal(contar(longa, /<text /g), 1, 'não sobra espaço para repetir');
  assert.equal(svgCaligrafia([], { estilo: 'gotica', metricas }).includes("'Playwrite BR'"), true);
  assert.equal(linhasPorFolha({ estilo: 'gotica', metricas }), linhasPorFolha({ metricas }));
  assert.equal(larguraTexto('a?', { avanco: { a: 500, n: 400 }, upm: 1000 }, 10), 9);
  assert.equal(larguraTexto('?', { avanco: {}, upm: 1000 }, 10), 6);
});

test('folha: cabeçalho de nome só na folha do aluno; nota e título são escapados', () => {
  const op = { titulo: 'A & B', miolo: '', dados: { site }, semente: 'x1', nota: '<i>' };
  assert.match(folha(op), /Nome:/);
  assert.match(folha(op), /&lt;i&gt; · folha x1/);
  assert.equal(folha({ ...op, gabarito: true }).includes('Nome:'), false);
  assert.match(folha({ ...op, gabarito: true }), /aria-label="Gabarito: A &amp; B"/);
});

test('link do jogo: leva a mesma semente e as opções que o jogo entende', () => {
  const h = (tipo, op, tema = '') =>
    Object.fromEntries(new URLSearchParams(hashJogar(tipo, resolverParametros(tipo, {}, { s: 'abc', ...op }), tema)));
  assert.deepEqual(h('tabuada', { n: '7' }), { s: 'abc', tab: '7' });
  assert.deepEqual(h('tabuada', { modo: 'embaralhada', de: '5', ate: '3' }), { s: 'abc', tab: '3,4,5' });
  assert.deepEqual(h('tabuada', { modo: 'tabela' }), { s: 'abc' });
  assert.deepEqual(h('caca-palavras', {}, 'animais'), { s: 'abc', tema: 'animais', nivel: 'medio', tam: 'm' });
  assert.deepEqual(
    h('caca-palavras', { lista: DOZE }, 'animais'),
    { s: 'abc', nivel: 'medio', tam: 'm', lista: DOZE },
    'lista própria no lugar do tema'
  );
  assert.deepEqual(h('cruzadinha', { q: '8' }, 'animais'), { s: 'abc', tema: 'animais', q: '8' });
});

test('link malicioso com faixa de tabuada gigante não trava a página', () => {
  const p = resolverParametros('tabuada', {}, { modo: 'embaralhada', de: '1', ate: '999999999' });
  assert.equal(new URLSearchParams(hashJogar('tabuada', p, '')).get('tab'), '1,2,3,4,5,6,7,8,9,10');
});

test('opção com nome de método de objeto ("constructor") cai no padrão em todas as atividades', () => {
  for (const [tipo, { padrao }] of Object.entries(ATIVIDADES)) {
    const hostil = Object.fromEntries(
      Object.keys(padrao)
        .filter(k => !['titulo', 'lista', 'texto', 's'].includes(k))
        .map(k => [k, 'constructor'])
    );
    const r = gerar(tipo, hostil);
    assert.equal(r.titulo, gerar(tipo).titulo, tipo);
  }
});

test('controles: campo sem limite próprio usa o limite geral e o valor atual sai marcado', () => {
  const p = resolverParametros('sudoku', {}, { nivel: 'dificil', titulo: '"><b>' });
  const html = htmlControles('sudoku', p, {});
  assert.match(html, /<option value="dificil" selected>/);
  assert.match(html, /name="titulo" type="text" maxlength="60" value="&quot;&gt;&lt;b&gt;"/);
});
