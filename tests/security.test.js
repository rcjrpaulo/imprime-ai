// Security tests: malicious input coming from the address (#), the localStorage and the configuration.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { escapeHtml } from '../src/lib/text.js';
import { ACTIVITIES, resolveParams, renderActivity, controlsHtml, playHash } from '../src/lib/activities.js';
import {
  parseParams,
  cleanSeed,
  cleanSlug,
  cleanCode,
  cleanText,
  parseJson,
  validStreak,
  validConsent,
  validAdsenseId,
  validGa4Id,
  safeExternalUrl,
  LIMITS,
} from '../src/lib/sanitize.js';
import { recordDay, currentStreak } from '../src/lib/dates.js';
import { validateConfig, cspMeta, cspHeader, headersFile, securityTxt, htmlProblems } from '../scripts/security.mjs';

const PAYLOADS = [
  '<img src=x onerror=alert(1)>',
  '<script>alert(1)</script>',
  '"><svg onload=alert(1)>',
  "'><img src=x onerror=alert(1)>",
  'javascript:alert(1)',
  '</textarea><script>alert(1)</script>',
  '</title></svg><img src=x onerror=alert(1)>',
  '<a href="javascript:alert(1)">x</a>',
  '&lt;b&gt; <b onmouseover=alert(1)>negrito</b>',
  '<iframe src="https://example.com"></iframe>',
  '<style>*{display:none}</style>',
  '{{constructor.constructor("alert(1)")()}}',
];
const wordBank = JSON.parse(readFileSync(new URL('../content/literacy.json', import.meta.url), 'utf8')).words;
const metrics = JSON.parse(readFileSync(new URL('../vendor/fonts/metrics.json', import.meta.url), 'utf8'));
const baseData = () => ({ site: { name: 'Imprime Aí', address: 'exemplo.test' }, wordBank, metrics, theme: null });

/** No dangerous tag or event attribute can be left in the generated HTML. */
function assertHarmless(rawHtml, context) {
  // Removes the content of the quoted attributes: since escapeHtml() replaces the user's quotes, what is left
  // is the real structure of the tags.
  const html = rawHtml.replace(/"[^"]*"/g, '""');
  assert.doesNotMatch(
    html,
    /<\s*(script|img|iframe|style|object|embed|link|meta|base|form|a)\b/i,
    `${context}: injected tag`
  );
  assert.doesNotMatch(html, /<[^>]*\son[a-z]+\s*=/i, `${context}: event attribute`);
  assert.doesNotMatch(html, /<[^>]*\sstyle\s*=/i, `${context}: embedded style`);
  assert.doesNotMatch(html, /(href|src)\s*=\s*["']?\s*javascript:/i, `${context}: javascript: address`);
}

test('escapeHtml neutralizes the five dangerous characters', () => {
  assert.equal(
    escapeHtml(`<a href="x" onclick='y'>&</a>`),
    '&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;'
  );
  for (const p of PAYLOADS) assert.doesNotMatch(escapeHtml(p), /[<>"']/);
});

test('sheets of all the activities stay harmless with payloads in all the text fields', () => {
  for (const type of Object.keys(ACTIVITIES)) {
    for (const payload of PAYLOADS) {
      const list =
        type === 'cruzadinha'
          ? ['casa', 'asa', 'saco', 'caso', `${payload}a`, 'cama'].map(word => `${word} = ${payload}`).join('\n')
          : Array.from({ length: 14 }, (_, i) => `${payload}${'abcdefghijklmn'[i]}`).join(',');
      const fromAddress = {
        s: payload,
        titulo: payload,
        lista: list,
        texto: `${payload}\n${payload}`,
        nivel: payload,
        tam: payload,
        tipo: type === 'bingo' ? 'palavras' : payload,
        q: payload,
        modo: payload,
        estilo: payload,
        traco: payload,
        op: payload,
        n: payload,
        f: payload,
        r: payload,
        letras: payload,
        cab: payload,
        banco: payload,
        de: payload,
        ate: payload,
      };
      const p = resolveParams(type, {}, fromAddress);
      const r = renderActivity(type, p, baseData());
      const html = [...r.sheets, ...r.answerKeys].join('');
      assertHarmless(html, `${type} / ${payload}`);
      // The controls (options form) also receive the values back
      const controls = controlsHtml(type, p, baseData());
      assert.doesNotMatch(
        controls.replace(/<\/?(div|label|select|option|input|textarea|small)\b[^>]*>/g, ''),
        /</,
        `${type}: controls with an injected tag`
      );
      assert.doesNotMatch(controls.replace(/"[^"]*"/g, '""'), /<[^>]*\son[a-z]+\s*=/i);
      // The "Jogar online" link is built with URLSearchParams: no stray quotes or signs
      if (ACTIVITIES[type].game) assert.doesNotMatch(playHash(type, p, ''), /[<>"' ]/);
    }
  }
});

test('the typed title appears as text, not as HTML', () => {
  const p = resolveParams('sudoku', {}, { titulo: '<img src=x onerror=alert(1)>' });
  const { sheets } = renderActivity('sudoku', p, baseData());
  assert.ok(sheets[0].includes('&lt;img src=x onerror=alert(1)&gt;'));
});

test('resolveParams validates the seed, limits texts and ignores unknown keys', () => {
  const p = resolveParams(
    'caca-palavras',
    { s: 'pagina' },
    {
      s: '../../etc/passwd',
      nivel: '<x>',
      lista: 'a'.repeat(5000),
      titulo: 'T'.repeat(500),
      intruder: '1',
      __proto__: { x: 1 },
    }
  );
  assert.equal(p.s, 'pagina');
  assert.equal(p.nivel, 'medio');
  assert.equal(p.lista.length, LIMITS.lista);
  assert.equal(p.titulo.length, LIMITS.titulo);
  assert.equal('intruder' in p, false);
  assert.equal(resolveParams('sudoku', {}, { s: 'Abc-123' }).s, 'Abc-123');
  // values that are not text are ignored
  assert.equal(resolveParams('sudoku', {}, { s: ['x'], tam: { a: 1 } }).tam, '9');
});

test('invalid options fall back to the default without breaking the generation', () => {
  for (const type of Object.keys(ACTIVITIES)) {
    const garbage = Object.fromEntries(
      Object.keys(ACTIVITIES[type].defaults).map(k => [k, k === 's' ? 'ok' : 'zzz999'])
    );
    const r = renderActivity(type, resolveParams(type, {}, garbage), baseData());
    assert.ok(r.sheets.length >= 1, type);
  }
});

test('parseParams does not accept __proto__, constructor or strange keys and does not pollute prototypes', () => {
  const h = parseParams(
    '__proto__[polluted]=1&__proto__=x&constructor=y&prototype=z&constructor[prototype][polluted]=1&s=abc&S=maiuscula&nivel=facil&nivel=dificil&a-b=1'
  );
  assert.equal(Object.getPrototypeOf(h), null);
  assert.deepEqual(Object.keys(h), ['s', 'nivel']);
  assert.equal(h.nivel, 'facil');
  assert.equal({}.polluted, undefined);
  assert.equal(Object.prototype.polluted, undefined);
  assert.deepEqual(Object.keys(parseParams('x='.repeat(9000))), []);
  assert.deepEqual(Object.keys(parseParams(null)), []);
  assert.ok(
    Object.keys(
      parseParams(
        Array.from({ length: 50 }, (_, i) => `k${'abcdefghij'[i % 10]}${'abcde'[Math.floor(i / 10)]}=1`).join('&')
      )
    ).length <= 16
  );
});

test('cleaners of seed, slug, code and text', () => {
  assert.equal(cleanSeed('abc123'), 'abc123');
  for (const bad of ['', 'a b', '<x>', 'a/b', '..', 'ç', 'a'.repeat(41), null, 5, {}])
    assert.equal(cleanSeed(bad, 'padrao'), 'padrao');
  assert.equal(cleanSlug('festa-junina'), 'festa-junina');
  for (const bad of ['../segredo', 'a/b', 'a.json', '%2e%2e', 'A', '-a', 'a--b', '', 'a'.repeat(61), null])
    assert.equal(cleanSlug(bad, ''), '');
  assert.equal(cleanCode('2,3,4'), '2,3,4');
  assert.equal(cleanCode('<b>', 'm'), 'm');
  assert.equal(cleanText('a\u0000b\u202ec\nd\r\ne\u200b', 100), 'abc\nd\ne');
  assert.equal(cleanText('x'.repeat(50), 10).length, 10);
  assert.equal(cleanText(undefined), '');
});

test('localStorage data is checked before use', () => {
  assert.equal(parseJson('{not json'), null);
  assert.equal(parseJson('x'.repeat(30000)), null);
  assert.equal(validStreak(parseJson('{"last":"<img src=x onerror=alert(1)>","days":5}')), null);
  assert.equal(validStreak(parseJson('[1,2,3]')), null);
  assert.equal(validStreak(parseJson('"texto"')), null);
  const poisoned = parseJson('{"__proto__":{"polluted":1},"last":"2026-12-29","days":"<b>9</b>","best":1e99}');
  const clean = validStreak(poisoned);
  assert.deepEqual(clean, { last: '2026-12-29', days: 0, best: 0 });
  assert.equal({}.polluted, undefined);
  assert.deepEqual(validStreak({ last: '2026-12-29', days: 3, best: 7 }), {
    last: '2026-12-29',
    days: 3,
    best: 7,
  });
  // The streak keeps working with what is left
  assert.equal(currentStreak(clean, '2026-12-30'), 0);
  assert.equal(recordDay(validStreak({ last: '2026-12-29', days: 3, best: 7 }), '2026-12-30').days, 4);
  assert.equal(recordDay(validStreak({ last: 'ontem', days: 3 }), '2026-12-30').days, 1);
  assert.equal(validConsent(parseJson('{"v":1,"ads":"sim","statistics":true}')), null);
  assert.equal(validConsent(parseJson('"sim"')), null);
  assert.deepEqual(validConsent({ v: 1, ads: false, statistics: true, extra: '<x>' }), {
    v: 1,
    ads: false,
    statistics: true,
  });
});

test('values of the wrong type or out of range never pass the validators', () => {
  for (const v of [null, 5, {}, []])
    assert.deepEqual(
      [cleanSeed(v, 'x'), cleanSlug(v, 'x'), cleanCode(v, 'x'), cleanText(v), safeExternalUrl(v)],
      ['x', 'x', 'x', '', '']
    );
  assert.equal(validStreak({ days: 3 }), null);
  assert.deepEqual(validStreak({ last: '2026-12-30' }), { last: '2026-12-30', days: 0, best: 0 });
  assert.equal(safeExternalUrl('not an address'), '');
});

test('identifiers and addresses of the configuration', () => {
  assert.ok(validAdsenseId('ca-pub-1234567890123456'));
  assert.ok(validGa4Id('G-ABC1234567'));
  for (const bad of ['', 'ca-pub-12"><script>', 'https://evil.test/x.js', 'G-abc', 'UA-1234-1', null]) {
    assert.equal(validAdsenseId(bad), false);
    assert.equal(validGa4Id(bad), false);
  }
  assert.equal(safeExternalUrl('javascript:alert(1)'), '');
  assert.equal(safeExternalUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(safeExternalUrl('//evil.test'), '');
  assert.equal(safeExternalUrl('https://loja.test/produto?x=1'), 'https://loja.test/produto?x=1');
});

const defaultConfig = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));

test('configuration of the repository: everything off and no personal data', () => {
  assert.equal(defaultConfig.adsenseClient, '');
  assert.equal(defaultConfig.ga4Id, '');
  assert.equal(defaultConfig.pixKey, '');
  assert.deepEqual(validateConfig(defaultConfig).errors, []);
});

test('default CSP: only its own origin, no inline, no eval, no third-party domains', () => {
  const csp = cspMeta(defaultConfig);
  for (const d of [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "connect-src 'self'",
    "frame-src 'none'",
  ])
    assert.ok(csp.split('; ').includes(d), d);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|https?:|\*/);
  assert.match(cspHeader(defaultConfig), /frame-ancestors 'none'$/);
});

test('CSP with Google configured: domains only go in when turned on and script stays without inline/eval', () => {
  const gaOnly = cspMeta({ ...defaultConfig, contactEmail: 'a@b.co', ga4Id: 'G-ABC1234567' });
  assert.match(gaOnly, /googletagmanager\.com/);
  assert.doesNotMatch(gaOnly, /googlesyndication|doubleclick|unsafe-inline/);
  const withAds = cspMeta({ ...defaultConfig, contactEmail: 'a@b.co', adsenseClient: 'ca-pub-1234567890123456' });
  assert.match(withAds, /googlesyndication\.com/);
  assert.doesNotMatch(withAds, /googletagmanager/);
  const script = withAds.split('; ').find(d => d.startsWith('script-src'));
  assert.doesNotMatch(script, /unsafe-inline|unsafe-eval/);
});

test('validateConfig refuses invalid identifiers and ads without a contact e-mail', () => {
  assert.ok(validateConfig({ ...defaultConfig, adsenseClient: 'ca-pub-1"><script src=//evil>' }).errors.length);
  assert.ok(validateConfig({ ...defaultConfig, ga4Id: 'https://evil.test' }).errors.length);
  assert.ok(
    validateConfig({ ...defaultConfig, adsenseClient: 'ca-pub-1234567890123456' }).errors.some(e =>
      e.includes('contactEmail')
    )
  );
  assert.ok(
    validateConfig({ ...defaultConfig, affiliates: { shop: { label: 'Loja', url: 'javascript:alert(1)' } } }).errors
      .length
  );
  assert.ok(validateConfig({ ...defaultConfig, baseUrl: 'http://inseguro.test' }).errors.length);
  assert.deepEqual(
    validateConfig({
      ...defaultConfig,
      contactEmail: 'contato@exemplo.com.br',
      adsenseClient: 'ca-pub-1234567890123456',
      ga4Id: 'G-ABC1234567',
      affiliates: { shop: { label: 'Loja', url: 'https://loja.test/x' } },
    }).errors,
    []
  );
});

test('_headers and security.txt', () => {
  const h = headersFile(defaultConfig);
  for (const header of [
    'Content-Security-Policy:',
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'Permissions-Policy:',
    'Strict-Transport-Security:',
  ])
    assert.ok(h.includes(header), header);
  assert.equal(securityTxt(defaultConfig), null);
  assert.match(
    securityTxt({ ...defaultConfig, contactEmail: 'seguranca@exemplo.com.br' }, new Date(2026, 11, 30)),
    /^Contact: mailto:seguranca@exemplo\.com\.br\nExpires: 2027-12-30T/
  );
});

test('htmlProblems reports embedded script, event and style, javascript: and external link without rel', () => {
  assert.deepEqual(
    htmlProblems(
      '<p>ok</p><script type="application/ld+json">{}</script><script type="module" src="/a.js"></script><a href="https://www.gov.br/anpd" rel="noopener noreferrer">x</a>'
    ),
    []
  );
  assert.ok(htmlProblems('<script>alert(1)</script>').length);
  assert.ok(htmlProblems('<p onclick="x()">a</p>').length);
  assert.ok(htmlProblems('<p style="color:red">a</p>').length);
  assert.ok(htmlProblems('<a href="javascript:alert(1)">a</a>').length);
  assert.ok(htmlProblems('<a href="https://outro.test/">a</a>').length);
  assert.ok(htmlProblems('<iframe src="/x"></iframe>').length);
  assert.ok(htmlProblems('<link rel="stylesheet" href="https://fonts.googleapis.com/css">').length);
});

test('the browser code uses no eval, document.write or third-party addresses outside the consent', () => {
  for (const folder of ['../src/cliente/', '../src/lib/']) {
    for (const file of readdirSync(new URL(folder, import.meta.url), { recursive: true }).filter(a =>
      a.endsWith('.js')
    )) {
      const code = readFileSync(new URL(folder + file, import.meta.url), 'utf8');
      assert.doesNotMatch(
        code,
        /\beval\s*\(|new Function\s*\(|document\.write|\.outerHTML\s*=|setAttribute\(\s*['"]on/,
        file
      );
      const external = [...code.matchAll(/https?:\/\/[a-z0-9.-]+/gi)]
        .map(m => m[0])
        .filter(x => !/w3\.org|schema\.org/.test(x));
      if (file === 'site.js')
        assert.deepEqual([...new Set(external)].sort(), [
          'https://pagead2.googlesyndication.com',
          'https://www.googletagmanager.com',
        ]);
      else assert.deepEqual(external, [], file);
    }
  }
});
