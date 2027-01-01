// Options of each activity: what changes in the sheet, the answer key, the controls and the game link.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACTIVITIES, resolveParams, renderActivity, controlsHtml, playHash } from '../src/lib/activities.js';
import { textWidth, linesPerSheet, handwritingSvg, sheet } from '../src/lib/drawing.js';

const read = file => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
const site = { name: 'Imprime Aí', address: 'exemplo.test' };
const wordBank = read('content/literacy.json').words;
const metrics = read('vendor/fonts/metrics.json');
const ANIMALS = read('content/themes/animais.json');
const generate = (type, op = {}, theme = null) => {
  const data = { site, wordBank, metrics, theme };
  const p = resolveParams(type, {}, op);
  const r = renderActivity(type, p, data);
  return {
    ...r,
    p,
    html: r.sheets.join(''),
    withAnswers: r.answerKeys.join(''),
    controls: controlsHtml(type, p, data),
  };
};
const count = (html, re) => (html.match(re) || []).length;
const TWELVE = 'gato,pato,rato,bola,casa,dado,faca,mala,sapo,vaca,lobo,urso';

test('word search: theme, own words, large letters and notice of what did not fit', () => {
  const theme = generate('caca-palavras', {}, ANIMALS);
  assert.equal(theme.title, 'Caça-palavras: Animais');
  assert.match(theme.controls, /Trocar as palavras \(opcional\)/);
  const ownWords = generate('caca-palavras', { lista: 'bola, casa, dado; vaca\nurso, x' }, ANIMALS);
  assert.equal(ownWords.title, 'Caça-palavras', 'with own words the title does not mention the theme');
  assert.equal(count(ownWords.html, /<li>/g), 5, 'the one-letter word is left out');
  assert.equal(
    generate('caca-palavras', { lista: 'bola, casa' }).html.includes('<li>bola</li>'),
    false,
    'fewer than 4 words: uses the example'
  );
  const large = generate('caca-palavras', { letras: 'grandes', lista: 'bola,casa,dado,vaca' });
  assert.match(large.html, /sheet-large/);
  assert.match(large.html, /font-size="6\.6" font-weight="700"/);
  assert.match(large.html, /ws-list col-2/);
  assert.match(generate('caca-palavras', { letras: 'grandes', tam: 'g' }).html, /ws-list col-3/);
  const huge = generate('caca-palavras', { tam: 'p', lista: 'bola,casa,dado,vaca,paralelepipedo' });
  assert.equal(huge.notice, '', 'a word longer than the diagram does not even enter the draw');
  assert.equal(huge.html.includes('paralelepipedo'), false);
});

test('word search: a single word, larger diagram and notice when it does not fit', () => {
  const long = ['a', 'b', 'c'].map(x => x.repeat(25)).join(',');
  assert.match(generate('caca-palavras', { lista: `bola,${long}` }).html, /Encontre 1 palavra no diagrama/);
  assert.match(generate('caca-palavras', { tam: 'gg' }).html, /ws-area w-96/);
  const list = 'abcdefghij,klmnopqrst,uvxzabcdef,ghijklmnop,qrstuvxzab,cdefghijkl,mnopqrstuv';
  const full = Array.from({ length: 40 }, (_, i) =>
    generate('caca-palavras', { tam: 'p', nivel: 'facil', s: `c${i}`, lista: list })
  ).filter(r => r.notice);
  assert.ok(full.length > 0);
  assert.match(full[0].notice, /^Não coube no diagrama: [a-z, ]+\. Escolha um tamanho maior\.$/i);
});

test('crossword: theme, own clues, word bank and notices', () => {
  const theme = generate('cruzadinha', { banco: '1' }, ANIMALS);
  assert.equal(theme.title, 'Cruzadinha: Animais');
  assert.match(theme.html, /<p class="cw-bank"><b>Banco de palavras:<\/b> [A-ZÀ-Ú]+ · /);
  assert.equal(theme.withAnswers.includes('cw-bank'), false);
  assert.match(theme.controls, /Trocar palavras e dicas \(opcional\)/);
  assert.match(generate('cruzadinha', { q: '15' }, ANIMALS).html, /cw-clues dense/);
  const isolated = generate(
    'cruzadinha',
    { lista: 'gato = mia\npato = nada\nrato = roe\nxyz = nada em comum' },
    ANIMALS
  );
  assert.equal(isolated.title, 'Cruzadinha');
  assert.equal(isolated.notice, 'Não deu para encaixar: XYZ. Gere outra ou troque a palavra.');
  const long = ['a', 'b', 'c', 'd'].map(x => `${x.repeat(16)} = dica`).join('\n');
  assert.throws(
    () => generate('cruzadinha', { lista: long }),
    /Nenhuma palavra coube na cruzadinha\. Use palavras de 2 a 15 letras/
  );
  assert.throws(
    () => generate('cruzadinha', {}, { title: 'Praia', words: ANIMALS.words }),
    /Este tema não tem dicas para cruzadinha/
  );
});

test('sudoku: the instruction follows the format and the caption only appears with more than one game', () => {
  for (const [size, text] of [
    ['4', 'cada quadrado 2 × 2'],
    ['6', 'cada retângulo 2 × 3'],
    ['9', 'cada quadrado 3 × 3'],
  ]) {
    const r = generate('sudoku', { tam: size, q: '1' });
    assert.ok(r.html.includes(text), size);
    assert.equal(r.title, `Sudoku ${size} × ${size}: nível fácil`);
    assert.equal(r.html.includes('<figcaption>'), false);
  }
  assert.equal(count(generate('sudoku', { tam: '4', q: '6' }).html, /<figcaption>/g), 6);
  assert.equal(generate('sudoku', { nivel: 'impossivel', tam: '4' }).title, 'Sudoku 4 × 4: nível fácil');
});

test('arithmetic: columns and quantity adjust to the size of the sums', () => {
  const plan = op => {
    const { columns, quantity } = ACTIVITIES.continhas.plan(resolveParams('continhas', {}, op));
    return [columns, quantity];
  };
  assert.deepEqual(plan({}), [4, 20]);
  assert.deepEqual(plan({ op: 'divisao', n: '3' }), [3, 9], 'long division needs room for the working');
  assert.deepEqual(plan({ op: 'multiplicacao', n: '5' }), [3, 9]);
  assert.deepEqual(plan({ op: 'multiplicacao', n: '4' }), [3, 12]);
  assert.deepEqual(plan({ op: 'adicao', n: '5' }), [3, 12]);
  assert.deepEqual(plan({ f: 'linha' }), [3, 30]);
  assert.deepEqual(plan({ f: 'linha', op: 'adicao', n: '5' }), [2, 20]);
  assert.deepEqual(plan({ f: 'linha', op: 'divisao', n: '3' }), [2, 20]);
  assert.deepEqual(plan({ q: '30' }), [5, 30], 'more than 24 stacked sums: five columns');
  assert.deepEqual(plan({ q: '500' }), [5, 30], 'the limit applies to what comes from the address');
  assert.deepEqual(plan({ op: 'nada', n: '99', f: 'torta' }), [4, 20]);
});

test('arithmetic: inline and fill-in-the-blank formats, with the remainder of the division in the answer key', () => {
  const blank = generate('continhas', { f: 'lacuna', q: '24' });
  assert.match(blank.html, /Descubra o número que falta/);
  assert.match(
    blank.html,
    /<span class="expression"><i class="blank"><\/i> \+ \d+ = \d+<\/span>/,
    'hides the first term'
  );
  assert.match(
    blank.html,
    /<span class="expression">\d+ \+ <i class="blank"><\/i> = \d+<\/span>/,
    'hides the second term'
  );
  for (const [, a, b, r] of blank.withAnswers.matchAll(
    /<span class="expression">(?:<b class="answer">)?(\d+)(?:<\/b>)? \+ (?:<b class="answer">)?(\d+)(?:<\/b>)? = (\d+)</g
  ))
    assert.equal(Number(a) + Number(b), Number(r));
  const remainder = generate('continhas', { op: 'divisao', n: '4', f: 'linha' });
  assert.match(remainder.html, /Resolva as contas e escreva o resultado/);
  assert.match(remainder.html, /<span class="remainder-blank">resto <i class="blank short">/);
  assert.match(remainder.withAnswers, /<span class="answer">\(resto \d+\)<\/span>/);
  assert.match(
    generate('continhas', { op: 'divisao', n: '4' }).withAnswers,
    /<span class="remainder answer">resto \d+<\/span>/
  );
});

test('arithmetic: mix by grade and controls that depend on the content', () => {
  const year = generate('continhas', { op: 'ano3' });
  assert.equal(year.title, 'Continhas do 3º ano');
  assert.equal(year.controls.includes('name="n"'), false, 'in the mix there is no difficulty to choose');
  assert.match(year.controls, /name="r"/);
  assert.equal(generate('continhas', { op: 'multiplicacao', n: '1' }).controls.includes('name="r"'), false);
  assert.match(generate('continhas', { op: 'invalida' }).controls, /name="n"/);
});

test('times tables: full, Pythagorean and shuffled tables bring the right results', () => {
  const table = generate('tabuada', { modo: 'tabela' });
  assert.equal(table.title, 'Tabuada completa do 1 ao 10');
  assert.deepEqual(table.answerKeys, []);
  const facts = [...table.html.matchAll(/<li>(\d+) × (\d+) = <b>(\d+)<\/b>/g)];
  assert.equal(facts.length, 100);
  for (const [, a, b, r] of facts) assert.equal(a * b, Number(r));

  const pit = generate('tabuada', { modo: 'pitagoras' });
  assert.equal(count(pit.html, /<td><\/td>/g), 100);
  assert.match(pit.withAnswers, /<tr><th>7<\/th>.*<td class="answer">70<\/td><\/tr>/);

  const shuffled = generate('tabuada', { modo: 'embaralhada', de: '4', ate: '3' });
  assert.equal(shuffled.title, 'Tabuada embaralhada do 3 ao 4', 'accepts the inverted range');
  assert.match(shuffled.controls, /name="de"/);
  assert.equal(shuffled.html.includes('class="answer"'), false);
  const answers = [...shuffled.withAnswers.matchAll(/(\d+) × (\d+) = <b class="answer">(\d+)<\/b>/g)];
  assert.equal(answers.length, 45);
  for (const [, a, b, r] of answers) {
    assert.equal(a * b, Number(r));
    assert.ok(a === '3' || a === '4');
  }
  assert.equal(generate('tabuada', { modo: 'embaralhada', de: '7', ate: '7' }).title, 'Tabuada do 7 embaralhada');
});

test('bingo: each type has the right slips and cards', () => {
  const tokens = r =>
    [...r.sheets.at(-1).matchAll(/<span>([^<]+)<\/span>/g)].map(m => m[1]).filter(x => !/Imprime|folha a/.test(x));
  assert.equal(tokens(generate('bingo', { tipo: '50' })).length, 50);
  assert.equal(tokens(generate('bingo', { tipo: '30' })).length, 30);
  assert.equal(tokens(generate('bingo', { tipo: 'letras' })).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.match(generate('bingo', { tipo: 'silabas' }).title, /sílabas/);
  assert.equal(count(generate('bingo', { tipo: '50', q: '10' }).html, /class="bg-top"/g), 10);

  const ownWords = generate('bingo', { tipo: 'palavras', lista: `${TWELVE},gato` }, ANIMALS);
  assert.equal(ownWords.title, 'Bingo de palavras');
  assert.deepEqual(tokens(ownWords), TWELVE.toUpperCase().split(',').sort());
  assert.match(ownWords.controls, /Trocar as palavras \(opcional\)/);
  assert.equal(
    generate('bingo', { tipo: 'palavras', lista: 'so,tres,aqui' }, ANIMALS).title,
    'Bingo de palavras: Animais'
  );
  assert.match(generate('bingo', { tipo: 'palavras' }).controls, /Suas palavras/);
});

test('times table bingo: a small range grows until there are enough results and the answer key matches', () => {
  const r = generate('bingo', { tipo: 'tabuada', de: '2', ate: '2' });
  assert.equal(r.title, 'Bingo da tabuada do 2 ao 4');
  assert.match(r.controls, /name="ate"/);
  const answers = [...r.withAnswers.matchAll(/<li>(\d+) × (\d+) = <b class="answer">(\d+)<\/b>/g)];
  assert.ok(answers.length >= 20);
  for (const [, a, b, x] of answers) assert.equal(a * b, Number(x));
  assert.equal(
    generate('bingo', { tipo: 'tabuada', de: '10', ate: '10' }).title,
    'Bingo da tabuada do 8 ao 10',
    'at the end of the range, it grows downwards'
  );
});

test('literacy: an unknown type becomes the first exercise', () => {
  assert.equal(generate('alfabetizacao', { tipo: 'inexistente' }).title, 'Complete com as vogais');
  assert.equal(generate('alfabetizacao', { tipo: 'silaba', titulo: 'Turma <b>A</b>' }).title, 'Turma <b>A</b>');
});

test('handwriting: letter, size, mode and stroke change the ruled lines', () => {
  const bastao = generate('caligrafia', { estilo: 'bastao', texto: 'ANA' });
  assert.equal(bastao.title, 'Caligrafia: letra bastão');
  assert.match(bastao.html, /Raleway Dots/);
  assert.equal(bastao.html.includes('<pattern'), false);
  assert.equal(bastao.controls.includes('name="traco"'), false);
  const cursiva = generate('caligrafia', { texto: 'Ana' });
  assert.match(cursiva.html, /<pattern id="pt\d+"/);
  const grey = generate('caligrafia', { traco: 'cinza', texto: 'Ana' });
  assert.match(grey.html, /fill="#c6ccd4"/);
  assert.equal(grey.html.includes('<pattern'), false);
  const rows = op => {
    const p = resolveParams('caligrafia', {}, op);
    return ACTIVITIES.caligrafia.rows(p, { metrics }).rows;
  };
  assert.deepEqual([...new Set(rows({ modo: 'tracejar' }).map(l => l.type))], ['trace']);
  assert.deepEqual([...new Set(rows({ modo: 'copiar' }).map(l => l.type))], ['copy']);
  assert.deepEqual(
    rows({})
      .slice(0, 2)
      .map(l => l.type),
    ['trace', 'empty']
  );
  assert.equal(rows({ texto: '' })[0].text, 'Aa');
  assert.equal(rows({ texto: ' \n ' })[0].text, 'Aa', 'with nothing written, practices the letter A');
  assert.ok(rows({ tam: 'p' }).length > rows({ tam: 'g' }).length);
  assert.ok(rows({ tam: 'p', cab: '0' }).length >= rows({ tam: 'p' }).length);
  assert.match(generate('caligrafia', { modo: 'copiar' }).html, /Observe o modelo e copie/);
});

test('handwriting: a long sentence is squeezed to fit the line and a letter without a measure uses an average width', () => {
  const long = handwritingSvg(
    [{ text: 'uma frase bem comprida que não cabe na pauta de jeito nenhum', type: 'trace' }],
    { xHeight: 62, metrics }
  );
  assert.match(long, /textLength="1772" lengthAdjust="spacingAndGlyphs"/);
  assert.equal(count(long, /<text /g), 1, 'no room is left to repeat');
  assert.equal(handwritingSvg([], { style: 'gothic', metrics }).includes("'Playwrite BR'"), true);
  assert.equal(linesPerSheet({ style: 'gothic', metrics }), linesPerSheet({ metrics }));
  assert.equal(textWidth('a?', { advance: { a: 500, n: 400 }, upm: 1000 }, 10), 9);
  assert.equal(textWidth('?', { advance: {}, upm: 1000 }, 10), 6);
});

test("sheet: name header only on the student's sheet; rating and title are escaped", () => {
  const op = { title: 'A & B', body: '', data: { site }, seed: 'x1', score: '<i>' };
  assert.match(sheet(op), /Nome:/);
  assert.match(sheet(op), /&lt;i&gt; · folha x1/);
  assert.equal(sheet({ ...op, answerKey: true }).includes('Nome:'), false);
  assert.match(sheet({ ...op, answerKey: true }), /aria-label="Gabarito: A &amp; B"/);
});

test('game link: takes the same seed and the options the game understands', () => {
  const h = (type, op, theme = '') =>
    Object.fromEntries(new URLSearchParams(playHash(type, resolveParams(type, {}, { s: 'abc', ...op }), theme)));
  assert.deepEqual(h('tabuada', { n: '7' }), { s: 'abc', tab: '7' });
  assert.deepEqual(h('tabuada', { modo: 'embaralhada', de: '5', ate: '3' }), { s: 'abc', tab: '3,4,5' });
  assert.deepEqual(h('tabuada', { modo: 'tabela' }), { s: 'abc' });
  assert.deepEqual(h('caca-palavras', {}, 'animais'), { s: 'abc', tema: 'animais', nivel: 'medio', tam: 'm' });
  assert.deepEqual(
    h('caca-palavras', { lista: TWELVE }, 'animais'),
    { s: 'abc', nivel: 'medio', tam: 'm', lista: TWELVE },
    'own list in place of the theme'
  );
  assert.deepEqual(h('cruzadinha', { q: '8' }, 'animais'), { s: 'abc', tema: 'animais', q: '8' });
});

test('a malicious link with a giant times table range does not freeze the page', () => {
  const p = resolveParams('tabuada', {}, { modo: 'embaralhada', de: '1', ate: '999999999' });
  assert.equal(new URLSearchParams(playHash('tabuada', p, '')).get('tab'), '1,2,3,4,5,6,7,8,9,10');
});

test('an option named after an object method ("constructor") falls back to the default in all activities', () => {
  for (const [type, { defaults }] of Object.entries(ACTIVITIES)) {
    const hostile = Object.fromEntries(
      Object.keys(defaults)
        .filter(k => !['titulo', 'lista', 'texto', 's'].includes(k))
        .map(k => [k, 'constructor'])
    );
    const r = generate(type, hostile);
    assert.equal(r.title, generate(type).title, type);
  }
});

test('controls: a field without its own limit uses the general limit and the current value comes selected', () => {
  const p = resolveParams('sudoku', {}, { nivel: 'dificil', titulo: '"><b>' });
  const html = controlsHtml('sudoku', p, {});
  assert.match(html, /<option value="dificil" selected>/);
  assert.match(html, /name="titulo" type="text" maxlength="60" value="&quot;&gt;&lt;b&gt;"/);
});
