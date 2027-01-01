// Content validation, site build and check of the result, through the same commands used every day.
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { buildSite, runScript, copyContent, ON, ROOT } from './support/site.mjs';
import { validateTheme } from '../scripts/validate.mjs';
import { addresses, esc, lowerFirst } from '../scripts/util.mjs';
import { filesVersion } from '../scripts/site/version.mjs';
import { Image, ogImage } from '../scripts/png.mjs';
import { validateConfig, htmlProblems } from '../scripts/security.mjs';

const defaults = buildSite('padrao', { env: { BUILD_DATE: '2026-12-30', SITE_CONFIG: '' } }); // the configuration of the repository
const on = buildSite('ligado', { config: ON });
const check = site => runScript('check.mjs', site.env);

test('build and check of the default site: everything off and no third-party address', () => {
  assert.equal(defaults.code, 0, defaults.text);
  assert.match(defaults.text, /Ads: off · Statistics: off · Pix: no · Affiliates: 0/);
  assert.match(defaults.text, /WARNING.*contactEmail is empty/);
  const r = check(defaults);
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /Check ok: \d+ pages/);
  const home = defaults.read('index.html');
  assert.doesNotMatch(home, /google|ad-slot|id="cookies"/i);
  assert.equal(existsSync(join(defaults.folder, '.well-known/security.txt')), false);
  assert.match(defaults.page('privacidade'), /não há nada para aceitar ou recusar/);
  assert.match(defaults.read('sitemap.xml'), /<lastmod>2026-12-30<\/lastmod>/);
});

test('build with ads, statistics, Pix and affiliate on: everything identified and escaped', () => {
  assert.equal(on.code, 0, on.text);
  assert.equal(check(on).code, 0);
  const home = on.read('index.html');
  assert.match(
    home,
    /<div class="ad-slot screen" hidden><ins class="adsbygoogle" data-ad-client="ca-pub-1234567890123456"/
  );
  assert.match(
    home,
    /<a href="https:\/\/loja\.example\/lapis\?a=1&amp;b=2" rel="sponsored noopener noreferrer" target="_blank">Lápis &lt;de cor&gt;<\/a> <small>\(link de afiliado\)/
  );
  assert.match(home, /data-copy="contato@exemplo\.com"/);
  assert.equal((home.match(/data-consent=/g) || []).length, 2);
  assert.doesNotMatch(home.match(/<section class="cookies[\s\S]*?<\/section>/)[0], / checked/, 'no pre-checked box');
  assert.match(home, /Content-Security-Policy" content="[^"]*https:\/\/www\.googletagmanager\.com/);
  assert.match(on.read('.well-known/security.txt'), /Contact: mailto:contato@exemplo\.com/);
  assert.match(on.page('contato'), /mailto:contato@exemplo\.com/);
});

test('the build stops with an invalid configuration or content with an error', () => {
  const cfg = buildSite('config-ruim', { config: { baseUrl: 'http://x', adsenseClient: 'abc' } });
  assert.equal(cfg.code, 1);
  assert.match(cfg.text, /baseUrl must be an https address/);
  assert.match(cfg.text, /invalid adsenseClient/);
  const theme = buildSite('tema-ruim', { content: { 'themes/animais.json': t => ({ ...t, title: '' }) } });
  assert.equal(theme.code, 1);
  assert.match(theme.text, /Content with 1 error\(s\)\. Run "npm run validate"/);
});

test('the build refuses a repeated title and a page with a theme that does not exist; a date without its own theme gets a general sheet', () => {
  const repeated = buildSite('data-repetida', {
    content: {
      'dates.json': d => {
        d.dates['outro-natal'] = d.dates.natal;
        return d;
      },
    },
  });
  assert.notEqual(repeated.code, 0);
  assert.match(repeated.text, /Repeated title/);
  const gone = buildSite('tema-sumiu', { content: { 'themes/flores.json': null } });
  assert.notEqual(gone.code, 0);
  assert.match(gone.text, /theme does not exist "flores"/);
  const fresh = buildSite('data-sem-tema', {
    content: {
      'dates.json': d => {
        d.dates['dia-do-teste'] = { ...d.dates.natal, title: 'Dia do Teste' };
        return d;
      },
    },
  });
  assert.equal(fresh.code, 0, fresh.text);
  assert.match(fresh.page('datas-comemorativas/dia-do-teste'), /Dia do Teste/);
});

test('the build refuses a repeated page and HTML that breaks the security rules', () => {
  const page = buildSite('pagina-repetida', {
    content: {
      'themes/facil.json': (() => ({
        ...JSON.parse(readFileSync(new URL('../content/themes/aves.json', import.meta.url))),
        title: 'Fácil',
      }))(),
    },
  });
  assert.notEqual(page.code, 0);
  assert.match(page.text, /Repeated page: \/caca-palavras\/facil\//);
  const html = buildSite('html-inseguro', { config: { name: 'X onclick=alert(1)' } });
  assert.equal(html.code, 1);
  assert.match(html.text, /embedded event handler[\s\S]*page\(s\) break the HTML security rules/);
});

test('a site on its own domain (without basePath and affiliates) passes the check', () => {
  const root = buildSite('raiz', { config: { baseUrl: 'https://exemplo.test', basePath: '', affiliates: undefined } });
  assert.equal(root.code, 0, root.text);
  assert.equal(check(root).code, 0);
  assert.match(root.read('index.html'), /href="\/sudoku\/"/);
});

test('validate: content of the repository without errors; --warnings lists the warnings', () => {
  const r = runScript('validate.mjs');
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /, 0 error\(s\), \d+ warning\(s\) \(use --warnings to see them\)/);
  assert.match(runScript('validate.mjs', {}, ['--warnings']).text, /warning: .*word\(s\) without a clue/);
});

test('validate: points out broken JSON, a repeated title and problems in the literacy word bank', () => {
  const validate = (name, replacements) => runScript('validate.mjs', { CONTENT_DIR: copyContent(name, replacements) });
  const broken = validate('json-quebrado', { 'themes/animais.json': '{' });
  assert.equal(broken.code, 1);
  assert.match(broken.text, /Invalid JSON in content\/themes/);
  const r = validate('varios-erros', {
    'dates.json': null,
    'themes/aves.json': t => ({ ...t, title: 'Animais' }),
    'literacy.json': b => {
      b.words.push(
        b.words[0],
        { word: 'BOLA', syllables: ['BO', 'LO'] },
        { word: 'XIS', syllables: ['XIS'], figure: 'dragon' }
      );
      return b;
    },
  });
  assert.equal(r.code, 1);
  assert.match(r.text, /aves: title repeated from animais/);
  assert.match(r.text, /literacy: syllables of "BOLA" do not form the word/);
  assert.match(r.text, /literacy: "[^"]+" is repeated/);
  assert.match(r.text, /figure "dragon" does not exist/);
});

test('validateTheme: a clear message for each type of error', () => {
  const letters = 'ABCDEFGHIJKLMNOPQRST'.split('');
  const good = () => ({
    title: 'Teste',
    group: 'nature',
    description: 'Descrição de teste com mais de quarenta caracteres, para passar.',
    howToUse: 'Texto de como usar com mais de sessenta caracteres, só para passar na conferência.',
    words: letters.map(l => `${l}ZZ${l}`),
    clues: Object.fromEntries(letters.map(l => [`${l}ZZ${l}`, 'dica de teste'])),
  });
  const errors = (replacement, slug = 'teste') =>
    validateTheme(slug, { ...good(), ...replacement }, ['natal']).errors.join('\n');
  assert.equal(errors({}), '');
  const cases = [
    [{}, /file name must be lowercase/, 'Tema Ruim'],
    [{ title: 3 }, /missing field "title"/],
    [{ description: undefined, howToUse: undefined }, /missing field "description"\n.*missing field "howToUse"/],
    [{ description: 'x'.repeat(221) }, /longer than 220/],
    [{ description: 'curta' }, /description too short/],
    [{ howToUse: 'curto' }, /howToUse too short/],
    [{ group: 'nada' }, /unknown group "nada"/],
    [{ date: 'pascoinha' }, /date "pascoinha" does not exist/],
    [{ words: 'GATO' }, /has 0 words/],
    [{ words: letters.concat(Array(30).fill('A')) }, /has 50 words/],
    [{ words: [...good().words, 5] }, /word that is not text/],
    [{ words: [...good().words, ' GATO'] }, /extra spaces/],
    [{ words: [...good().words, 'gato'] }, /must be in uppercase/],
    [{ words: [...good().words, 'GATO1'] }, /character not allowed/],
    [{ words: [...good().words, 'PÃO'.normalize('NFD')] }, /outside the NFC form/],
    [{ words: [...good().words, 'PÉ'] }, /fewer than 3 letters/],
    [{ words: [...good().words, 'A'.repeat(17)] }, /more than 16 letters/],
    [{ words: [...good().words, 'MACA', 'MAÇA', 'MÁCA'] }, /"MÁCA" repeats "MACA"/],
    [{ words: letters.map(l => l.repeat(12)) }, /only 0 words with up to 10 letters/],
    [{ clues: 'nenhuma' }, /has 0 clues/],
    [{ clues: { ...good().clues, GATO: 'mia no telhado' } }, /clue for "GATO", which is not/],
    [{ clues: { ...good().clues, AZZA: 'oi' } }, /clue missing or too short for "AZZA"/],
    [{ clues: { ...good().clues, AZZA: 'x'.repeat(96) } }, /more than 95/],
    [{ clues: { ...good().clues, AZZA: 'termina com ponto.' } }, /must not end with a period/],
    [{ clues: { ...good().clues, AZZA: 'é a palavra azza mesmo' } }, /gives the answer away/],
  ];
  for (const [replacement, expected, slug] of cases) assert.match(errors(replacement, slug), expected);
  assert.equal(
    errors({ clues: { ...good().clues, AZZA: '12345 + 67890' } }),
    '',
    'a clue with numbers only is accepted'
  );
  const { warnings } = validateTheme('teste', { ...good(), words: [...good().words, 'GATO', 'GATOS'] });
  assert.match(warnings.join('\n'), /"GATO" is inside "GATOS"/);
  assert.match(warnings.join('\n'), /2 word\(s\) without a clue/);
});

test('check: points out each type of problem planted in the site', () => {
  const site = buildSite('com-problemas', { env: { BUILD_DATE: '2026-12-30' } });
  const spoil = (file, ...replacements) => {
    let html = site.read(file);
    for (const [before, after] of replacements) {
      assert.ok(html.search(before) >= 0, `${file}: ${before}`);
      html = html.replace(before, after);
    }
    writeFileSync(join(site.folder, file), html);
  };
  spoil('sobre/index.html', [
    /<main id="conteudo">/,
    '<main id="conteudo"><h1>Outro</h1><a href="#nada">a</a><a href="#">topo</a><a href="/fora/">b</a><a href="/imprime-ai/sumiu/">c</a><a href="/imprime-ai/termos">sem barra</a><a href="/imprime-ai/og/">pasta sem página</a><a href="/imprime-ai/termos/#nada">d</a><a href="mailto:a@b.co">e</a><p onclick="x()">f</p><script type="application/json">{</script>',
  ]);
  spoil(
    'termos/index.html',
    [/^<!doctype html>/, '<!DOCTYPE html>'],
    [/<title>[^<]*<\/title>/, ''],
    [/<meta name="description"[^>]*>/, ''],
    [/http-equiv="Content-Security-Policy"/, 'http-equiv="x"'],
    [/<meta name="referrer"[^>]*>/, ''],
    [/<link rel="canonical"[^>]*>/, ''],
    [/property="og:image"/, 'property="x"'],
    [/<h1>/, '<h2>'],
    [/application\/ld\+json/g, 'application/json']
  );
  const fromContact = re => site.page('contato').match(re)[0];
  spoil(
    'privacidade/index.html',
    [/<title>[^<]*<\/title>/, fromContact(/<title>[^<]*<\/title>/)],
    [/<meta name="description"[^>]*>/, fromContact(/<meta name="description"[^>]*>/)]
  );
  spoil('datas-comemorativas/index.html', [
    /<meta name="description" content="/,
    `<meta name="description" content="${'x'.repeat(180)}`,
  ]);
  spoil('sitemap.xml', [
    '</urlset>',
    '<url><loc>https://rcjrpaulo.github.io/imprime-ai/nao-existe/</loc></url></urlset>',
  ]);
  rmSync(join(site.folder, 'robots.txt'));
  const r = check(site);
  assert.equal(r.code, 1);
  for (const expected of [
    /sobre.*anchor does not exist #nada/,
    /link outside the basePath: \/fora\//,
    /broken link: \/imprime-ai\/sumiu\//,
    /broken link: \/imprime-ai\/termos\n/,
    /broken link: \/imprime-ai\/og\//,
    /anchor does not exist: \/imprime-ai\/termos\/#nada/,
    /security: embedded event handler/,
    /sobre.*exactly one <h1>/,
    /termos.*exactly one <h1>/,
    /invalid JSON block/,
    /termos.*missing <html lang/,
    /CSP missing/,
    /missing meta referrer/,
    /no <title>/,
    /description missing/,
    /no canonical/,
    /no Open Graph/,
    /no JSON-LD/,
    /repeated title/,
    /repeated description/,
    /long description/,
    /missing robots\.txt/,
    /sitemap points to a page that does not exist/,
    /sitemap has \d+ addresses/,
  ])
    assert.match(r.text, expected);
  assert.doesNotMatch(r.text, /mailto|anchor does not exist #\n/);

  rmSync(join(site.folder, 'sitemap.xml'));
  assert.match(check(site).text, /missing sitemap\.xml/);
  rmSync(site.folder, { recursive: true });
  assert.match(check(site).text, /dist\/ does not exist/);
});

test('configuration: each invalid field has its message', () => {
  const errors = extra =>
    validateConfig({ baseUrl: 'https://a.test/x', basePath: '/x', contactEmail: 'a@b.co', ...extra }).errors.join('\n');
  assert.equal(errors({}), '');
  assert.match(errors({ baseUrl: undefined }), /baseUrl must be/);
  assert.match(errors({ basePath: 'x' }), /basePath must be empty/);
  assert.match(errors({ basePath: '/y' }), /end with the basePath/);
  assert.equal(errors({ basePath: undefined }), '');
  assert.match(errors({ ga4Id: 'UA-1' }), /invalid ga4Id/);
  assert.match(errors({ contactEmail: 'a"b' }), /does not look like an e-mail/);
  for (const pixKey of [5, 'x'.repeat(141), '<b>']) assert.match(errors({ pixKey }), /invalid pixKey/);
  for (const bad of [
    null,
    { label: 1 },
    { label: 'a', url: 'javascript:alert(1)' },
    { label: 'a', url: 'http://a.test' },
  ])
    assert.match(errors({ affiliates: { bad } }), /affiliates\.bad/);
  assert.deepEqual(htmlProblems('<style>a{}</style>'), ['embedded style']);
});

test('utilities: addresses with and without basePath', () => {
  const withBase = addresses({ baseUrl: 'https://a.test/x/', basePath: '/x/' });
  assert.deepEqual(
    [withBase.u('/y/'), withBase.abs('/y/'), withBase.display],
    ['/x/y/', 'https://a.test/x/y/', 'a.test/x']
  );
  assert.equal(addresses({ baseUrl: 'https://a.test' }).u('/y/'), '/y/');
  assert.equal(esc('<a "b" & c>'), '&lt;a &quot;b&quot; &amp; c&gt;');
  assert.equal(lowerFirst('Ábaco Azul'), 'ábaco Azul');
});

test('PNG: right signature, size and pixels; outside the image it does not write', () => {
  const img = new Image(4, 2, [10, 20, 30]);
  img.point(1, 0, [255, 0, 0]);
  img.point(9, 9, [1, 2, 3]);
  img.point(-1, 0, [1, 2, 3]);
  img.point(3, 1, [110, 120, 130], 0.5);
  const png = img.png();
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [4, 2]);
  const raw = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
  assert.deepEqual(
    [...raw],
    [0, 10, 20, 30, 255, 0, 0, 10, 20, 30, 10, 20, 30, 0, 10, 20, 30, 10, 20, 30, 10, 20, 30, 60, 70, 80]
  );
});

test('PNG: text with accent, cedilla and a character without a drawing', () => {
  const dark = text => {
    const i = new Image(40, 30);
    i.text(text, 2, 10, 1, [0, 0, 0]);
    return i.px.filter(v => v === 0).length / 3;
  };
  assert.ok(dark('Á') > dark('A'));
  assert.ok(dark('Ç') > dark('C'));
  assert.equal(dark('€'), 0, 'without a drawing it becomes a space');
  assert.equal(ogImage({ highlight: 'SOL' }).readUInt32BE(16), 1200);
});

test('version of the browser files: changes when the content or the name changes, and only in that case', () => {
  const root = join(ROOT, 'tests/.tmp/version');
  rmSync(root, { recursive: true, force: true });
  mkdirSync(join(root, 'a/inside'), { recursive: true });
  const write = (name, text) => writeFileSync(join(root, 'a', name), text);
  const version = () => filesVersion(root, ['a']);
  write('one.js', '1');
  write('inside/two.js', '2');
  const before = version();
  assert.match(before, /^[0-9a-f]{10}$/);
  assert.equal(version(), before);
  write('inside/two.js', '3');
  assert.notEqual(version(), before, 'new content inside a subfolder');
  write('inside/two.js', '2');
  assert.equal(version(), before);
  write('three.js', '');
  assert.notEqual(version(), before, 'new file');
});
