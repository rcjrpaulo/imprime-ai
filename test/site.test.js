// Validação do conteúdo, montagem do site e conferência do resultado, pelos mesmos comandos do dia a dia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { construir, rodar, copiarConteudo, LIGADO, RAIZ } from './apoio/site.mjs';
import { validarTema } from '../scripts/validar.mjs';
import { enderecos, esc, minusc } from '../scripts/util.mjs';
import { versaoDosArquivos } from '../scripts/site/versao.mjs';
import { Imagem, imagemOg } from '../scripts/png.mjs';
import { validarConfig, problemasDeHtml } from '../scripts/seguranca.mjs';

const padrao = construir('padrao', { env: { DATA_BUILD: '2026-12-30', SITE_CONFIG: '' } }); // a configuração do repositório
const ligado = construir('ligado', { config: LIGADO });
const conferir = site => rodar('check.mjs', site.env);

test('build e check do site padrão: tudo desligado e nenhum endereço de terceiros', () => {
  assert.equal(padrao.codigo, 0, padrao.texto);
  assert.match(padrao.texto, /Anúncios: desligados · Estatísticas: desligadas · Pix: não · Afiliados: 0/);
  assert.match(padrao.texto, /ATENÇÃO.*emailContato está vazio/);
  const r = conferir(padrao);
  assert.equal(r.codigo, 0, r.texto);
  assert.match(r.texto, /Check ok: \d+ páginas/);
  const capa = padrao.ler('index.html');
  assert.doesNotMatch(capa, /google|ad-slot|id="cookies"/i);
  assert.equal(existsSync(join(padrao.pasta, '.well-known/security.txt')), false);
  assert.match(padrao.pagina('privacidade'), /não há nada para aceitar ou recusar/);
  assert.match(padrao.ler('sitemap.xml'), /<lastmod>2026-12-30<\/lastmod>/);
});

test('build com anúncios, estatísticas, Pix e afiliado ligados: tudo identificado e escapado', () => {
  assert.equal(ligado.codigo, 0, ligado.texto);
  assert.equal(conferir(ligado).codigo, 0);
  const capa = ligado.ler('index.html');
  assert.match(
    capa,
    /<div class="ad-slot tela" hidden><ins class="adsbygoogle" data-ad-client="ca-pub-1234567890123456"/
  );
  assert.match(
    capa,
    /<a href="https:\/\/loja\.example\/lapis\?a=1&amp;b=2" rel="sponsored noopener noreferrer" target="_blank">Lápis &lt;de cor&gt;<\/a> <small>\(link de afiliado\)/
  );
  assert.match(capa, /data-copiar="contato@exemplo\.com"/);
  assert.equal((capa.match(/data-consentir=/g) || []).length, 2);
  assert.doesNotMatch(
    capa.match(/<section class="cookies[\s\S]*?<\/section>/)[0],
    / checked/,
    'nenhuma caixa pré-marcada'
  );
  assert.match(capa, /Content-Security-Policy" content="[^"]*https:\/\/www\.googletagmanager\.com/);
  assert.match(ligado.ler('.well-known/security.txt'), /Contact: mailto:contato@exemplo\.com/);
  assert.match(ligado.pagina('contato'), /mailto:contato@exemplo\.com/);
});

test('build para com configuração inválida ou conteúdo com erro', () => {
  const cfg = construir('config-ruim', { config: { baseUrl: 'http://x', adsenseClient: 'abc' } });
  assert.equal(cfg.codigo, 1);
  assert.match(cfg.texto, /baseUrl precisa ser um endereço https/);
  assert.match(cfg.texto, /adsenseClient inválido/);
  const tema = construir('tema-ruim', { conteudo: { 'temas/animais.json': t => ({ ...t, titulo: '' }) } });
  assert.equal(tema.codigo, 1);
  assert.match(tema.texto, /Conteúdo com 1 erro\(s\)\. Rode "npm run validar"/);
});

test('build recusa título repetido e página com tema que não existe; data sem tema próprio ganha folha geral', () => {
  const repetida = construir('data-repetida', {
    conteudo: {
      'datas.json': d => {
        d.datas['outro-natal'] = d.datas.natal;
        return d;
      },
    },
  });
  assert.notEqual(repetida.codigo, 0);
  assert.match(repetida.texto, /Título repetido/);
  const sumiu = construir('tema-sumiu', { conteudo: { 'temas/flores.json': null } });
  assert.notEqual(sumiu.codigo, 0);
  assert.match(sumiu.texto, /tema inexistente "flores"/);
  const nova = construir('data-sem-tema', {
    conteudo: {
      'datas.json': d => {
        d.datas['dia-do-teste'] = { ...d.datas.natal, titulo: 'Dia do Teste' };
        return d;
      },
    },
  });
  assert.equal(nova.codigo, 0, nova.texto);
  assert.match(nova.pagina('datas-comemorativas/dia-do-teste'), /Dia do Teste/);
});

test('build recusa página repetida e HTML que fere as regras de segurança', () => {
  const pagina = construir('pagina-repetida', {
    conteudo: {
      'temas/facil.json': (() => ({
        ...JSON.parse(readFileSync(new URL('../conteudo/temas/aves.json', import.meta.url))),
        titulo: 'Fácil',
      }))(),
    },
  });
  assert.notEqual(pagina.codigo, 0);
  assert.match(pagina.texto, /Página repetida: \/caca-palavras\/facil\//);
  const html = construir('html-inseguro', { config: { nome: 'X onclick=alert(1)' } });
  assert.equal(html.codigo, 1);
  assert.match(html.texto, /manipulador de evento embutido[\s\S]*página\(s\) violam as regras de segurança/);
});

test('site em domínio próprio (sem basePath e sem afiliados) passa no check', () => {
  const raiz = construir('raiz', { config: { baseUrl: 'https://exemplo.test', basePath: '', afiliados: undefined } });
  assert.equal(raiz.codigo, 0, raiz.texto);
  assert.equal(conferir(raiz).codigo, 0);
  assert.match(raiz.ler('index.html'), /href="\/sudoku\/"/);
});

test('validar: conteúdo do repositório sem erros; --avisos lista os avisos', () => {
  const r = rodar('validar.mjs');
  assert.equal(r.codigo, 0, r.texto);
  assert.match(r.texto, /, 0 erro\(s\), \d+ aviso\(s\) \(use --avisos para ver\)/);
  assert.match(rodar('validar.mjs', {}, ['--avisos']).texto, /aviso: .*palavra\(s\) sem dica/);
});

test('validar: aponta JSON quebrado, título repetido e problemas no banco de alfabetização', () => {
  const validar = (nome, trocas) => rodar('validar.mjs', { CONTEUDO_DIR: copiarConteudo(nome, trocas) });
  const quebrado = validar('json-quebrado', { 'temas/animais.json': '{' });
  assert.equal(quebrado.codigo, 1);
  assert.match(quebrado.texto, /JSON inválido em conteudo\/temas/);
  const r = validar('varios-erros', {
    'datas.json': null,
    'temas/aves.json': t => ({ ...t, titulo: 'Animais' }),
    'alfabetizacao.json': b => {
      b.palavras.push(
        b.palavras[0],
        { palavra: 'BOLA', silabas: ['BO', 'LO'] },
        { palavra: 'XIS', silabas: ['XIS'], figura: 'dragao' }
      );
      return b;
    },
  });
  assert.equal(r.codigo, 1);
  assert.match(r.texto, /aves: título repetido de animais/);
  assert.match(r.texto, /alfabetizacao: sílabas de "BOLA" não formam a palavra/);
  assert.match(r.texto, /alfabetizacao: "[^"]+" repetida/);
  assert.match(r.texto, /figura "dragao" não existe/);
});

test('validarTema: uma mensagem clara para cada tipo de erro', () => {
  const letras = 'ABCDEFGHIJKLMNOPQRST'.split('');
  const bom = () => ({
    titulo: 'Teste',
    grupo: 'natureza',
    descricao: 'Descrição de teste com mais de quarenta caracteres, para passar.',
    comoUsar: 'Texto de como usar com mais de sessenta caracteres, só para passar na conferência.',
    palavras: letras.map(l => `${l}ZZ${l}`),
    dicas: Object.fromEntries(letras.map(l => [`${l}ZZ${l}`, 'dica de teste'])),
  });
  const erros = (troca, slug = 'teste') => validarTema(slug, { ...bom(), ...troca }, ['natal']).erros.join('\n');
  assert.equal(erros({}), '');
  const casos = [
    [{}, /nome de arquivo deve ser minúsculo/, 'Tema Ruim'],
    [{ titulo: 3 }, /campo "titulo" faltando/],
    [{ descricao: undefined, comoUsar: undefined }, /campo "descricao" faltando\n.*campo "comoUsar" faltando/],
    [{ descricao: 'x'.repeat(221) }, /mais de 220/],
    [{ descricao: 'curta' }, /descricao curta/],
    [{ comoUsar: 'curto' }, /comoUsar curto/],
    [{ grupo: 'nada' }, /grupo "nada" desconhecido/],
    [{ data: 'pascoinha' }, /data "pascoinha" não existe/],
    [{ palavras: 'GATO' }, /tem 0 palavras/],
    [{ palavras: letras.concat(Array(30).fill('A')) }, /tem 50 palavras/],
    [{ palavras: [...bom().palavras, 5] }, /palavra que não é texto/],
    [{ palavras: [...bom().palavras, ' GATO'] }, /espaços sobrando/],
    [{ palavras: [...bom().palavras, 'gato'] }, /deve estar em maiúsculas/],
    [{ palavras: [...bom().palavras, 'GATO1'] }, /caractere não permitido/],
    [{ palavras: [...bom().palavras, 'PÃO'.normalize('NFD')] }, /fora do padrão NFC/],
    [{ palavras: [...bom().palavras, 'PÉ'] }, /menos de 3 letras/],
    [{ palavras: [...bom().palavras, 'A'.repeat(17)] }, /mais de 16 letras/],
    [{ palavras: [...bom().palavras, 'MACA', 'MAÇA', 'MÁCA'] }, /"MÁCA" repete "MACA"/],
    [{ palavras: letras.map(l => l.repeat(12)) }, /só 0 palavras com até 10 letras/],
    [{ dicas: 'nenhuma' }, /tem 0 dicas/],
    [{ dicas: { ...bom().dicas, GATO: 'mia no telhado' } }, /dica para "GATO", que não está/],
    [{ dicas: { ...bom().dicas, AZZA: 'oi' } }, /dica faltando ou curta demais para "AZZA"/],
    [{ dicas: { ...bom().dicas, AZZA: 'x'.repeat(96) } }, /mais de 95/],
    [{ dicas: { ...bom().dicas, AZZA: 'termina com ponto.' } }, /não deve terminar com ponto/],
    [{ dicas: { ...bom().dicas, AZZA: 'é a palavra azza mesmo' } }, /entrega a resposta/],
  ];
  for (const [troca, esperado, slug] of casos) assert.match(erros(troca, slug), esperado);
  assert.equal(erros({ dicas: { ...bom().dicas, AZZA: '12345 + 67890' } }), '', 'dica só com números é aceita');
  const { avisos } = validarTema('teste', { ...bom(), palavras: [...bom().palavras, 'GATO', 'GATOS'] });
  assert.match(avisos.join('\n'), /"GATO" está dentro de "GATOS"/);
  assert.match(avisos.join('\n'), /2 palavra\(s\) sem dica/);
});

test('check: aponta cada tipo de problema plantado no site', () => {
  const site = construir('com-problemas', { env: { DATA_BUILD: '2026-12-30' } });
  const estragar = (arquivo, ...trocas) => {
    let html = site.ler(arquivo);
    for (const [de, para] of trocas) {
      assert.ok(html.search(de) >= 0, `${arquivo}: ${de}`);
      html = html.replace(de, para);
    }
    writeFileSync(join(site.pasta, arquivo), html);
  };
  estragar('sobre/index.html', [
    /<main id="conteudo">/,
    '<main id="conteudo"><h1>Outro</h1><a href="#nada">a</a><a href="#">topo</a><a href="/fora/">b</a><a href="/imprime-ai/sumiu/">c</a><a href="/imprime-ai/termos">sem barra</a><a href="/imprime-ai/og/">pasta sem página</a><a href="/imprime-ai/termos/#nada">d</a><a href="mailto:a@b.co">e</a><p onclick="x()">f</p><script type="application/json">{</script>',
  ]);
  estragar(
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
  const de = re => site.pagina('contato').match(re)[0];
  estragar(
    'privacidade/index.html',
    [/<title>[^<]*<\/title>/, de(/<title>[^<]*<\/title>/)],
    [/<meta name="description"[^>]*>/, de(/<meta name="description"[^>]*>/)]
  );
  estragar('datas-comemorativas/index.html', [
    /<meta name="description" content="/,
    `<meta name="description" content="${'x'.repeat(180)}`,
  ]);
  estragar('sitemap.xml', [
    '</urlset>',
    '<url><loc>https://rcjrpaulo.github.io/imprime-ai/nao-existe/</loc></url></urlset>',
  ]);
  rmSync(join(site.pasta, 'robots.txt'));
  const r = conferir(site);
  assert.equal(r.codigo, 1);
  for (const esperado of [
    /sobre.*âncora inexistente #nada/,
    /link fora do basePath: \/fora\//,
    /link quebrado: \/imprime-ai\/sumiu\//,
    /link quebrado: \/imprime-ai\/termos\n/,
    /link quebrado: \/imprime-ai\/og\//,
    /âncora inexistente: \/imprime-ai\/termos\/#nada/,
    /segurança: manipulador de evento/,
    /sobre.*exatamente um <h1>/,
    /termos.*exatamente um <h1>/,
    /bloco JSON inválido/,
    /termos.*falta <html lang/,
    /CSP ausente/,
    /falta meta referrer/,
    /sem <title>/,
    /descrição ausente/,
    /sem canonical/,
    /sem Open Graph/,
    /sem JSON-LD/,
    /título repetido/,
    /descrição repetida/,
    /descrição longa/,
    /falta robots\.txt/,
    /sitemap aponta para página inexistente/,
    /sitemap tem \d+ endereços/,
  ])
    assert.match(r.texto, esperado);
  assert.doesNotMatch(r.texto, /mailto|âncora inexistente #\n/);

  rmSync(join(site.pasta, 'sitemap.xml'));
  assert.match(conferir(site).texto, /falta sitemap\.xml/);
  rmSync(site.pasta, { recursive: true });
  assert.match(conferir(site).texto, /dist\/ não existe/);
});

test('configuração: cada campo inválido tem a sua mensagem', () => {
  const erros = extra =>
    validarConfig({ baseUrl: 'https://a.test/x', basePath: '/x', emailContato: 'a@b.co', ...extra }).erros.join('\n');
  assert.equal(erros({}), '');
  assert.match(erros({ baseUrl: undefined }), /baseUrl precisa ser/);
  assert.match(erros({ basePath: 'x' }), /basePath precisa ser vazio/);
  assert.match(erros({ basePath: '/y' }), /terminar com o basePath/);
  assert.equal(erros({ basePath: undefined }), '');
  assert.match(erros({ ga4Id: 'UA-1' }), /ga4Id inválido/);
  assert.match(erros({ emailContato: 'a"b' }), /não parece um e-mail/);
  for (const pixChave of [5, 'x'.repeat(141), '<b>']) assert.match(erros({ pixChave }), /pixChave inválida/);
  for (const ruim of [
    null,
    { rotulo: 1 },
    { rotulo: 'a', url: 'javascript:alert(1)' },
    { rotulo: 'a', url: 'http://a.test' },
  ])
    assert.match(erros({ afiliados: { ruim } }), /afiliados\.ruim/);
  assert.deepEqual(problemasDeHtml('<style>a{}</style>'), ['estilo embutido']);
});

test('utilitários: endereços com e sem basePath', () => {
  const com = enderecos({ baseUrl: 'https://a.test/x/', basePath: '/x/' });
  assert.deepEqual([com.u('/y/'), com.abs('/y/'), com.exibicao], ['/x/y/', 'https://a.test/x/y/', 'a.test/x']);
  assert.equal(enderecos({ baseUrl: 'https://a.test' }).u('/y/'), '/y/');
  assert.equal(esc('<a "b" & c>'), '&lt;a &quot;b&quot; &amp; c&gt;');
  assert.equal(minusc('Ábaco Azul'), 'ábaco Azul');
});

test('PNG: assinatura, tamanho e pixels certos; fora da imagem não escreve', () => {
  const img = new Imagem(4, 2, [10, 20, 30]);
  img.ponto(1, 0, [255, 0, 0]);
  img.ponto(9, 9, [1, 2, 3]);
  img.ponto(-1, 0, [1, 2, 3]);
  img.ponto(3, 1, [110, 120, 130], 0.5);
  const png = img.png();
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [4, 2]);
  const bruto = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
  assert.deepEqual(
    [...bruto],
    [0, 10, 20, 30, 255, 0, 0, 10, 20, 30, 10, 20, 30, 0, 10, 20, 30, 10, 20, 30, 10, 20, 30, 60, 70, 80]
  );
});

test('PNG: texto com acento, cedilha e caractere sem desenho', () => {
  const escuros = texto => {
    const i = new Imagem(40, 30);
    i.texto(texto, 2, 10, 1, [0, 0, 0]);
    return i.px.filter(v => v === 0).length / 3;
  };
  assert.ok(escuros('Á') > escuros('A'));
  assert.ok(escuros('Ç') > escuros('C'));
  assert.equal(escuros('€'), 0, 'sem desenho vira espaço');
  assert.equal(imagemOg({ destaque: 'SOL' }).readUInt32BE(16), 1200);
});

test('versão dos arquivos do navegador: muda quando muda o conteúdo ou o nome, e só nesse caso', () => {
  const raiz = join(RAIZ, 'test/.tmp/versao');
  rmSync(raiz, { recursive: true, force: true });
  mkdirSync(join(raiz, 'a/dentro'), { recursive: true });
  const gravar = (nome, texto) => writeFileSync(join(raiz, 'a', nome), texto);
  const versao = () => versaoDosArquivos(raiz, ['a']);
  gravar('um.js', '1');
  gravar('dentro/dois.js', '2');
  const antes = versao();
  assert.match(antes, /^[0-9a-f]{10}$/);
  assert.equal(versao(), antes);
  gravar('dentro/dois.js', '3');
  assert.notEqual(versao(), antes, 'conteúdo novo dentro de subpasta');
  gravar('dentro/dois.js', '2');
  assert.equal(versao(), antes);
  gravar('tres.js', '');
  assert.notEqual(versao(), antes, 'arquivo novo');
});
