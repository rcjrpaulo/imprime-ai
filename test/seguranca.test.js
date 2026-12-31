// Testes de segurança: entradas maliciosas vindas do endereço (#), do localStorage e da configuração.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { escapar } from '../src/lib/texto.js';
import { ATIVIDADES, resolverParametros, montarAtividade, htmlControles, hashJogar } from '../src/lib/atividades.js';
import {
  lerParametros,
  limparSemente,
  limparSlug,
  limparCodigo,
  limparTexto,
  lerJson,
  sequenciaValida,
  consentimentoValido,
  idAdsenseValido,
  idGa4Valido,
  urlExternaSegura,
  LIMITES,
} from '../src/lib/seguro.js';
import { registrarDia, sequenciaAtual } from '../src/lib/datas.js';
import {
  validarConfig,
  cspMeta,
  cspCabecalho,
  arquivoHeaders,
  securityTxt,
  problemasDeHtml,
} from '../scripts/seguranca.mjs';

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
const banco = JSON.parse(readFileSync(new URL('../conteudo/alfabetizacao.json', import.meta.url), 'utf8')).palavras;
const metricas = JSON.parse(readFileSync(new URL('../vendor/fontes/metricas.json', import.meta.url), 'utf8'));
const dadosBase = () => ({ site: { nome: 'Imprime Aí', endereco: 'exemplo.test' }, banco, metricas, tema: null });

/** Nenhuma tag perigosa nem atributo de evento pode sobrar no HTML gerado. */
function assertInofensivo(htmlBruto, contexto) {
  // Tira o conteúdo dos atributos entre aspas: como escapar() troca as aspas do usuário, o que sobra é a estrutura real das tags.
  const html = htmlBruto.replace(/"[^"]*"/g, '""');
  assert.doesNotMatch(
    html,
    /<\s*(script|img|iframe|style|object|embed|link|meta|base|form|a)\b/i,
    `${contexto}: tag injetada`
  );
  assert.doesNotMatch(html, /<[^>]*\son[a-z]+\s*=/i, `${contexto}: atributo de evento`);
  assert.doesNotMatch(html, /<[^>]*\sstyle\s*=/i, `${contexto}: estilo embutido`);
  assert.doesNotMatch(html, /(href|src)\s*=\s*["']?\s*javascript:/i, `${contexto}: endereço javascript:`);
}

test('escapar neutraliza os cinco caracteres perigosos', () => {
  assert.equal(
    escapar(`<a href="x" onclick='y'>&</a>`),
    '&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;'
  );
  for (const p of PAYLOADS) assert.doesNotMatch(escapar(p), /[<>"']/);
});

test('folhas de todas as atividades continuam inofensivas com payloads em todos os campos de texto', () => {
  for (const tipo of Object.keys(ATIVIDADES)) {
    for (const carga of PAYLOADS) {
      const lista =
        tipo === 'cruzadinha'
          ? ['casa', 'asa', 'saco', 'caso', `${carga}a`, 'cama'].map(palavra => `${palavra} = ${carga}`).join('\n')
          : Array.from({ length: 14 }, (_, i) => `${carga}${'abcdefghijklmn'[i]}`).join(',');
      const doEndereco = {
        s: carga,
        titulo: carga,
        lista,
        texto: `${carga}\n${carga}`,
        nivel: carga,
        tam: carga,
        tipo: tipo === 'bingo' ? 'palavras' : carga,
        q: carga,
        modo: carga,
        estilo: carga,
        traco: carga,
        op: carga,
        n: carga,
        f: carga,
        r: carga,
        letras: carga,
        cab: carga,
        banco: carga,
        de: carga,
        ate: carga,
      };
      const p = resolverParametros(tipo, {}, doEndereco);
      const r = montarAtividade(tipo, p, dadosBase());
      const html = [...r.folhas, ...r.gabaritos].join('');
      assertInofensivo(html, `${tipo} / ${carga}`);
      // Os controles (formulário de opções) também recebem os valores de volta
      const controles = htmlControles(tipo, p, dadosBase());
      assert.doesNotMatch(
        controles.replace(/<\/?(div|label|select|option|input|textarea|small)\b[^>]*>/g, ''),
        /</,
        `${tipo}: controles com tag injetada`
      );
      assert.doesNotMatch(controles.replace(/"[^"]*"/g, '""'), /<[^>]*\son[a-z]+\s*=/i);
      // O link "Jogar online" é montado com URLSearchParams: nada de aspas ou sinais soltos
      if (ATIVIDADES[tipo].jogo) assert.doesNotMatch(hashJogar(tipo, p, ''), /[<>"' ]/);
    }
  }
});

test('o título digitado aparece como texto, não como HTML', () => {
  const p = resolverParametros('sudoku', {}, { titulo: '<img src=x onerror=alert(1)>' });
  const { folhas } = montarAtividade('sudoku', p, dadosBase());
  assert.ok(folhas[0].includes('&lt;img src=x onerror=alert(1)&gt;'));
});

test('resolverParametros valida semente, limita textos e ignora chaves desconhecidas', () => {
  const p = resolverParametros(
    'caca-palavras',
    { s: 'pagina' },
    {
      s: '../../etc/passwd',
      nivel: '<x>',
      lista: 'a'.repeat(5000),
      titulo: 'T'.repeat(500),
      invasor: '1',
      __proto__: { x: 1 },
    }
  );
  assert.equal(p.s, 'pagina');
  assert.equal(p.nivel, 'medio');
  assert.equal(p.lista.length, LIMITES.lista);
  assert.equal(p.titulo.length, LIMITES.titulo);
  assert.equal('invasor' in p, false);
  assert.equal(resolverParametros('sudoku', {}, { s: 'Abc-123' }).s, 'Abc-123');
  // valores que não são texto são ignorados
  assert.equal(resolverParametros('sudoku', {}, { s: ['x'], tam: { a: 1 } }).tam, '9');
});

test('opções inválidas caem no padrão sem quebrar a geração', () => {
  for (const tipo of Object.keys(ATIVIDADES)) {
    const lixo = Object.fromEntries(Object.keys(ATIVIDADES[tipo].padrao).map(k => [k, k === 's' ? 'ok' : 'zzz999']));
    const r = montarAtividade(tipo, resolverParametros(tipo, {}, lixo), dadosBase());
    assert.ok(r.folhas.length >= 1, tipo);
  }
});

test('lerParametros não aceita __proto__, constructor nem chaves estranhas e não polui protótipos', () => {
  const h = lerParametros(
    '__proto__[polluted]=1&__proto__=x&constructor=y&prototype=z&constructor[prototype][polluted]=1&s=abc&S=maiuscula&nivel=facil&nivel=dificil&a-b=1'
  );
  assert.equal(Object.getPrototypeOf(h), null);
  assert.deepEqual(Object.keys(h), ['s', 'nivel']);
  assert.equal(h.nivel, 'facil');
  assert.equal({}.polluted, undefined);
  assert.equal(Object.prototype.polluted, undefined);
  assert.deepEqual(Object.keys(lerParametros('x='.repeat(9000))), []);
  assert.deepEqual(Object.keys(lerParametros(null)), []);
  assert.ok(
    Object.keys(
      lerParametros(
        Array.from({ length: 50 }, (_, i) => `k${'abcdefghij'[i % 10]}${'abcde'[Math.floor(i / 10)]}=1`).join('&')
      )
    ).length <= 16
  );
});

test('limpadores de semente, slug, código e texto', () => {
  assert.equal(limparSemente('abc123'), 'abc123');
  for (const ruim of ['', 'a b', '<x>', 'a/b', '..', 'ç', 'a'.repeat(41), null, 5, {}])
    assert.equal(limparSemente(ruim, 'padrao'), 'padrao');
  assert.equal(limparSlug('festa-junina'), 'festa-junina');
  for (const ruim of ['../segredo', 'a/b', 'a.json', '%2e%2e', 'A', '-a', 'a--b', '', 'a'.repeat(61), null])
    assert.equal(limparSlug(ruim, ''), '');
  assert.equal(limparCodigo('2,3,4'), '2,3,4');
  assert.equal(limparCodigo('<b>', 'm'), 'm');
  assert.equal(limparTexto('a\u0000b\u202ec\nd\r\ne\u200b', 100), 'abc\nd\ne');
  assert.equal(limparTexto('x'.repeat(50), 10).length, 10);
  assert.equal(limparTexto(undefined), '');
});

test('dados do localStorage são conferidos antes de usar', () => {
  assert.equal(lerJson('{não é json'), null);
  assert.equal(lerJson('x'.repeat(30000)), null);
  assert.equal(sequenciaValida(lerJson('{"ultimo":"<img src=x onerror=alert(1)>","dias":5}')), null);
  assert.equal(sequenciaValida(lerJson('[1,2,3]')), null);
  assert.equal(sequenciaValida(lerJson('"texto"')), null);
  const envenenado = lerJson('{"__proto__":{"polluted":1},"ultimo":"2026-12-29","dias":"<b>9</b>","melhor":1e99}');
  const limpo = sequenciaValida(envenenado);
  assert.deepEqual(limpo, { ultimo: '2026-12-29', dias: 0, melhor: 0 });
  assert.equal({}.polluted, undefined);
  assert.deepEqual(sequenciaValida({ ultimo: '2026-12-29', dias: 3, melhor: 7 }), {
    ultimo: '2026-12-29',
    dias: 3,
    melhor: 7,
  });
  // A sequência continua funcionando com o que sobra
  assert.equal(sequenciaAtual(limpo, '2026-12-30'), 0);
  assert.equal(registrarDia(sequenciaValida({ ultimo: '2026-12-29', dias: 3, melhor: 7 }), '2026-12-30').dias, 4);
  assert.equal(registrarDia(sequenciaValida({ ultimo: 'ontem', dias: 3 }), '2026-12-30').dias, 1);
  assert.equal(consentimentoValido(lerJson('{"v":1,"anuncios":"sim","estatisticas":true}')), null);
  assert.equal(consentimentoValido(lerJson('"sim"')), null);
  assert.deepEqual(consentimentoValido({ v: 1, anuncios: false, estatisticas: true, extra: '<x>' }), {
    v: 1,
    anuncios: false,
    estatisticas: true,
  });
});

test('valores do tipo errado ou fora da faixa nunca passam pelos validadores', () => {
  for (const v of [null, 5, {}, []])
    assert.deepEqual(
      [limparSemente(v, 'x'), limparSlug(v, 'x'), limparCodigo(v, 'x'), limparTexto(v), urlExternaSegura(v)],
      ['x', 'x', 'x', '', '']
    );
  assert.equal(sequenciaValida({ dias: 3 }), null);
  assert.deepEqual(sequenciaValida({ ultimo: '2026-12-30' }), { ultimo: '2026-12-30', dias: 0, melhor: 0 });
  assert.equal(urlExternaSegura('não é endereço'), '');
});

test('identificadores e endereços da configuração', () => {
  assert.ok(idAdsenseValido('ca-pub-1234567890123456'));
  assert.ok(idGa4Valido('G-ABC1234567'));
  for (const ruim of ['', 'ca-pub-12"><script>', 'https://evil.test/x.js', 'G-abc', 'UA-1234-1', null]) {
    assert.equal(idAdsenseValido(ruim), false);
    assert.equal(idGa4Valido(ruim), false);
  }
  assert.equal(urlExternaSegura('javascript:alert(1)'), '');
  assert.equal(urlExternaSegura('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(urlExternaSegura('//evil.test'), '');
  assert.equal(urlExternaSegura('https://loja.test/produto?x=1'), 'https://loja.test/produto?x=1');
});

const configPadrao = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));

test('configuração do repositório: tudo desligado e sem dados pessoais', () => {
  assert.equal(configPadrao.adsenseClient, '');
  assert.equal(configPadrao.ga4Id, '');
  assert.equal(configPadrao.pixChave, '');
  assert.deepEqual(validarConfig(configPadrao).erros, []);
});

test('CSP padrão: só a própria origem, sem inline, sem eval, sem domínios de terceiros', () => {
  const csp = cspMeta(configPadrao);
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
  assert.match(cspCabecalho(configPadrao), /frame-ancestors 'none'$/);
});

test('CSP com Google configurado: domínios só entram quando ligados e script continua sem inline/eval', () => {
  const soGa = cspMeta({ ...configPadrao, emailContato: 'a@b.co', ga4Id: 'G-ABC1234567' });
  assert.match(soGa, /googletagmanager\.com/);
  assert.doesNotMatch(soGa, /googlesyndication|doubleclick|unsafe-inline/);
  const comAds = cspMeta({ ...configPadrao, emailContato: 'a@b.co', adsenseClient: 'ca-pub-1234567890123456' });
  assert.match(comAds, /googlesyndication\.com/);
  assert.doesNotMatch(comAds, /googletagmanager/);
  const script = comAds.split('; ').find(d => d.startsWith('script-src'));
  assert.doesNotMatch(script, /unsafe-inline|unsafe-eval/);
});

test('validarConfig recusa identificadores inválidos e anúncios sem e-mail de contato', () => {
  assert.ok(validarConfig({ ...configPadrao, adsenseClient: 'ca-pub-1"><script src=//evil>' }).erros.length);
  assert.ok(validarConfig({ ...configPadrao, ga4Id: 'https://evil.test' }).erros.length);
  assert.ok(
    validarConfig({ ...configPadrao, adsenseClient: 'ca-pub-1234567890123456' }).erros.some(e =>
      e.includes('emailContato')
    )
  );
  assert.ok(
    validarConfig({ ...configPadrao, afiliados: { loja: { rotulo: 'Loja', url: 'javascript:alert(1)' } } }).erros.length
  );
  assert.ok(validarConfig({ ...configPadrao, baseUrl: 'http://inseguro.test' }).erros.length);
  assert.deepEqual(
    validarConfig({
      ...configPadrao,
      emailContato: 'contato@exemplo.com.br',
      adsenseClient: 'ca-pub-1234567890123456',
      ga4Id: 'G-ABC1234567',
      afiliados: { loja: { rotulo: 'Loja', url: 'https://loja.test/x' } },
    }).erros,
    []
  );
});

test('_headers e security.txt', () => {
  const h = arquivoHeaders(configPadrao);
  for (const cab of [
    'Content-Security-Policy:',
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'Permissions-Policy:',
    'Strict-Transport-Security:',
  ])
    assert.ok(h.includes(cab), cab);
  assert.equal(securityTxt(configPadrao), null);
  assert.match(
    securityTxt({ ...configPadrao, emailContato: 'seguranca@exemplo.com.br' }, new Date(2026, 11, 30)),
    /^Contact: mailto:seguranca@exemplo\.com\.br\nExpires: 2027-12-30T/
  );
});

test('problemasDeHtml acusa script, evento e estilo embutidos, javascript: e link externo sem rel', () => {
  assert.deepEqual(
    problemasDeHtml(
      '<p>ok</p><script type="application/ld+json">{}</script><script type="module" src="/a.js"></script><a href="https://www.gov.br/anpd" rel="noopener noreferrer">x</a>'
    ),
    []
  );
  assert.ok(problemasDeHtml('<script>alert(1)</script>').length);
  assert.ok(problemasDeHtml('<p onclick="x()">a</p>').length);
  assert.ok(problemasDeHtml('<p style="color:red">a</p>').length);
  assert.ok(problemasDeHtml('<a href="javascript:alert(1)">a</a>').length);
  assert.ok(problemasDeHtml('<a href="https://outro.test/">a</a>').length);
  assert.ok(problemasDeHtml('<iframe src="/x"></iframe>').length);
  assert.ok(problemasDeHtml('<link rel="stylesheet" href="https://fonts.googleapis.com/css">').length);
});

test('o código do navegador não usa eval, document.write nem endereços de terceiros fora do consentimento', () => {
  for (const pasta of ['../src/cliente/', '../src/lib/']) {
    for (const arq of readdirSync(new URL(pasta, import.meta.url), { recursive: true }).filter(a =>
      a.endsWith('.js')
    )) {
      const codigo = readFileSync(new URL(pasta + arq, import.meta.url), 'utf8');
      assert.doesNotMatch(
        codigo,
        /\beval\s*\(|new Function\s*\(|document\.write|\.outerHTML\s*=|setAttribute\(\s*['"]on/,
        arq
      );
      const externos = [...codigo.matchAll(/https?:\/\/[a-z0-9.-]+/gi)]
        .map(m => m[0])
        .filter(x => !/w3\.org|schema\.org/.test(x));
      if (arq === 'site.js')
        assert.deepEqual([...new Set(externos)].sort(), [
          'https://pagead2.googlesyndication.com',
          'https://www.googletagmanager.com',
        ]);
      else assert.deepEqual(externos, [], arq);
    }
  }
});
