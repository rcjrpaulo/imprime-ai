// Gera o site estático em dist/. Uso: npm run build
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, enderecos } from './util.mjs';
import { carregarTemas, validarTudo, PASTA_CONTEUDO } from './validar.mjs';
import { imagemOg, icone } from './png.mjs';
import { validarConfig, cspMeta, arquivoHeaders, securityTxt, problemasDeHtml } from './seguranca.mjs';
import { paginasCacaPalavras, paginasCruzadinha, paginasSudoku, paginasLabirinto } from './paginas-passatempos.mjs';
import {
  paginasContinhas,
  paginasTabuada,
  paginasCaligrafia,
  paginasBingo,
  paginasAlfabetizacao,
} from './paginas-escola.mjs';
import {
  paginaCapa,
  paginasJogar,
  paginasDatas,
  paginasAnos,
  paginasInstitucionais,
  GERADORES,
  JOGOS,
} from './paginas-site.mjs';
import { ATIVIDADES, resolverParametros, montarAtividade, htmlControles, hashJogar } from '../src/lib/atividades.js';
import { sementeDaPagina, dataLocal } from '../src/lib/rng.js';
import { urlExternaSegura } from '../src/lib/seguro.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
// DIST_DIR e SITE_CONFIG existem para o e2e montar uma cópia de teste com anúncios/estatísticas ligados.
const DIST = process.env.DIST_DIR || join(RAIZ, 'dist');
const ler = caminho => readFileSync(join(RAIZ, caminho), 'utf8');
const json = caminho => JSON.parse(ler(caminho));
const escrever = (caminho, conteudo) => {
  const alvo = join(DIST, caminho);
  mkdirSync(dirname(alvo), { recursive: true });
  writeFileSync(alvo, conteudo);
};
/** JSON dentro de <script type="application/json|ld+json">: "<" escapado para nunca fechar a tag. */
const jsonSeguro = obj =>
  JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

// ------------------------------------------------------------------ configuração e conteúdo
const config = process.env.SITE_CONFIG
  ? JSON.parse(readFileSync(process.env.SITE_CONFIG, 'utf8'))
  : json('site.config.json');
const { erros: errosCfg, avisos: avisosCfg } = validarConfig(config);
if (errosCfg.length) {
  console.error('\nERRO em site.config.json:\n- ' + errosCfg.join('\n- ') + '\n');
  process.exit(1);
}
const { u, abs, basePath, exibicao } = enderecos(config);
const { erros: errosTemas } = validarTudo();
if (errosTemas.length) {
  console.error(`Conteúdo com ${errosTemas.length} erro(s). Rode "npm run validar".`);
  process.exit(1);
}

const temas = carregarTemas();
const conteudo = arquivo => JSON.parse(readFileSync(new URL(arquivo, PASTA_CONTEUDO), 'utf8'));
const datas = conteudo('datas.json').datas;
const banco = conteudo('alfabetizacao.json').palavras;
const metricas = json('vendor/fontes/metricas.json');
const hoje = process.env.DATA_BUILD ? new Date(`${process.env.DATA_BUILD}T12:00:00`) : new Date();
const temAds = !!config.adsenseClient,
  temGa = !!config.ga4Id;
const CSP = cspMeta(config);
const site = { nome: config.nome, endereco: exibicao };

// ------------------------------------------------------------------ arquivos estáticos
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
const PASTAS = [
  ['src/css', 'css'],
  ['src/lib', 'lib'],
  ['src/cliente', 'cliente'],
  ['vendor/fontes', 'fontes'],
];
const resumo = createHash('sha256');
for (const [origem] of PASTAS)
  for (const arq of readdirSync(join(RAIZ, origem)).sort())
    resumo.update(arq).update(readFileSync(join(RAIZ, origem, arq)));
const versao = resumo.digest('hex').slice(0, 10);
const A = arquivo => u(`/assets/${versao}/${arquivo}`);
for (const [origem, destino] of PASTAS) {
  cpSync(join(RAIZ, origem), join(DIST, 'assets', versao, destino), {
    recursive: true,
    filter: f => !/metricas\.json$/.test(f),
  });
}

// ------------------------------------------------------------------ páginas
const ctx = { temas, datas, banco, config, u, hoje, enderecoExibido: exibicao, nTemas: Object.keys(temas).length };
const paginas = [
  ...paginasCacaPalavras(ctx),
  ...paginasCruzadinha(ctx),
  ...paginasSudoku(ctx),
  ...paginasLabirinto(ctx),
  ...paginasContinhas(ctx),
  ...paginasTabuada(ctx),
  ...paginasCaligrafia(ctx),
  ...paginasBingo(ctx),
  ...paginasAlfabetizacao(ctx),
  ...paginasJogar(ctx),
  ...paginasDatas(ctx),
  ...paginasAnos(ctx),
  ...paginasInstitucionais(ctx),
];
paginas.unshift(paginaCapa({ ...ctx, contagem: paginas.length }));

const NAV = [
  ...GERADORES.map(([, caminho, nome]) => [caminho, nome]),
  ['/datas-comemorativas/', 'Datas'],
  ['/atividades/', 'Por ano'],
];
const LOGO =
  '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#e4572e"/><rect x="7" y="4" width="18" height="24" rx="2" fill="#fff"/><path d="M10 10h12M10 14h12M10 18h12M10 22h6" stroke="#1e2a3a" stroke-width="1.7" stroke-linecap="round"/><circle cx="20.5" cy="21.8" r="1.8" fill="#f6c445"/></svg>';
const temaPublico = slug => ({
  titulo: temas[slug].titulo,
  palavras: temas[slug].palavras,
  ...(temas[slug].dicas ? { dicas: temas[slug].dicas } : {}),
});

function migalhasHtml(pg) {
  if (pg.caminho === '/' || pg.semIndice) return '';
  const itens = [['Início', '/'], ...pg.migalhas];
  return `<nav class="migalhas" aria-label="Você está em"><ol>${itens.map(([r, c]) => `<li><a href="${u(c)}">${esc(r)}</a></li>`).join('')}<li aria-current="page">${esc(pg.h1)}</li></ol></nav>`;
}

function gruposHtml(pg) {
  return (pg.grupos || [])
    .filter(g => g.links.length)
    .map(
      g =>
        `<section><h2>${esc(g.h2)}</h2><ul class="lista-links${g.colunas ? ' colunas' : ''}">${g.links.map(([c, r]) => `<li><a href="${u(c).replace(/&/g, '&amp;')}">${esc(r)}</a></li>`).join('')}</ul></section>`
    )
    .join('');
}

const faqHtml = faq => faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
const secoesHtml = pg => (pg.secoes || []).map(s => `<h2>${esc(s.h2)}</h2>${s.html}`).join('');
const anuncio = posicao =>
  temAds
    ? `<div class="ad-slot tela" hidden><ins class="adsbygoogle" data-ad-client="${esc(config.adsenseClient)}" data-ad-format="auto" data-full-width-responsive="true" data-tag-for-child-directed-treatment="1" data-posicao="${posicao}"></ins></div>`
    : '';

function apoioHtml() {
  let h = '';
  const afiliados = Object.values(config.afiliados || {}).filter(a => urlExternaSegura(a.url));
  if (afiliados.length)
    h += `<aside class="afiliados tela" aria-label="Indicações"><h2>Indicações</h2><ul>${afiliados.map(a => `<li><a href="${esc(urlExternaSegura(a.url))}" rel="sponsored noopener noreferrer" target="_blank">${esc(a.rotulo)}</a> <small>(link de afiliado)</small></li>`).join('')}</ul><p><small>Se você comprar por um link de afiliado, o site pode receber uma comissão, sem custo extra para você.</small></p></aside>`;
  if (config.pixChave)
    h += `<aside class="apoie tela" aria-label="Apoie o projeto"><h2>Apoie o projeto</h2><p>O Imprime Aí é gratuito. Se ele ajudou, você pode contribuir com qualquer valor por Pix. É voluntário e não libera nada a mais: tudo já é aberto.</p><p><code>${esc(config.pixChave)}</code> <button type="button" class="btn pequeno" data-copiar="${esc(config.pixChave)}">Copiar chave Pix</button></p></aside>`;
  return h;
}

function atividadeHtml(pg) {
  const { tipo, params = {}, temaSlug = '' } = pg.atividade;
  const pagina = { ...params, s: sementeDaPagina(pg.caminho) };
  const dados = { tipo, pagina, tema: temaSlug ? temaPublico(temaSlug) : null, temaSlug, site };
  if (tipo === 'alfabetizacao') dados.banco = banco;
  if (tipo === 'caligrafia') dados.metricas = metricas;
  const p = resolverParametros(tipo, pagina, {});
  const r = montarAtividade(tipo, p, dados);
  const jogo = ATIVIDADES[tipo].jogo;
  const folhas =
    r.folhas.join('') +
    (r.gabaritos.length
      ? '<p class="rotulo-gabarito tela">Gabarito (sai em página separada)</p>' + r.gabaritos.join('')
      : '');
  return {
    folhasSoltas: r.folhas,
    html: `<div class="oficina">
<aside class="painel tela" aria-label="Opções e impressão">
<div class="acoes">
<button type="button" class="btn primario" id="btn-imprimir">Imprimir</button>
<div class="dupla"><button type="button" class="btn" id="btn-outra">Gerar outra</button>${jogo ? `<a class="btn" id="btn-jogar" href="${u(`/jogar/${jogo}/`)}#${esc(hashJogar(tipo, p, temaSlug))}">Jogar online</a>` : '<button type="button" class="btn" id="btn-link">Copiar link</button>'}</div>
<label class="marcar"${r.gabaritos.length ? '' : ' hidden'}><input type="checkbox" id="com-gabarito" checked> Imprimir também o gabarito (em página separada)</label>
<p class="codigo">Código desta folha: <b id="codigo">${esc(p.s)}</b></p>
${jogo ? '<button type="button" class="btn pequeno" id="btn-link">Copiar link desta folha</button>' : ''}
</div>
<h2>Opções</h2>
<button type="button" class="btn pequeno opcoes-toggle" id="opcoes-toggle" aria-expanded="false" aria-controls="opcoes">Mostrar ou esconder as opções</button>
<form id="opcoes" autocomplete="off">${htmlControles(tipo, p, dados)}</form>
<noscript><p class="nota">A folha ao lado já pode ser impressa pelo menu do navegador. Para mudar as opções ou gerar outra, ative o JavaScript.</p></noscript>
</aside>
<div><p class="aviso-folha tela" id="aviso-folha" role="status">${esc(r.aviso || '')}</p><div class="folhas" id="folhas">${folhas}</div></div>
</div>
<script type="application/json" id="dados-atividade">${jsonSeguro(dados)}</script>`,
  };
}

function jogoHtml(pg) {
  return `<section class="jogo" aria-label="${esc(pg.nomeJogo)}">
<div class="jogo-modos" role="group" aria-label="Modo de jogo"><button type="button" data-modo="dia" aria-pressed="true">Desafio do dia</button><button type="button" data-modo="livre" aria-pressed="false">Jogo livre</button></div>
${pg.form ? `<form class="jogo-opcoes" id="jogo-opcoes" hidden autocomplete="off">${pg.form}</form>` : ''}
<div class="jogo-status"><span class="tempo" id="j-tempo" aria-label="Tempo">00:00</span><span id="j-info" role="status"></span><span class="seq" id="j-seq"></span></div>
<div class="jogo-palco" id="palco"><noscript>Este jogo precisa de JavaScript. Se preferir, <a href="${u(pg.imprimir)}">imprima a versão em papel</a>.</noscript></div>
<div class="jogo-fim" id="fim" hidden><h2>Muito bem!</h2><p id="fim-texto"></p><div class="jogo-acoes"><button type="button" class="btn primario" id="fim-outro">Jogar outro</button><button type="button" class="btn" id="fim-copiar">Copiar link deste jogo</button></div></div>
<div class="jogo-acoes"><button type="button" class="btn pequeno" id="j-novo">Novo jogo</button><button type="button" class="btn pequeno" id="j-reiniciar">Recomeçar</button><a class="btn pequeno" id="j-imprimir" href="${u(pg.imprimir)}">Imprimir este jogo</a></div>
</section>`;
}

function estruturados(pg, canonical) {
  const lista = [];
  const equipe = { '@type': 'Organization', name: `Equipe ${config.nome}`, url: abs('/') };
  if (pg.caminho === '/')
    lista.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: config.nome,
      url: abs('/'),
      inLanguage: 'pt-BR',
      description: pg.descricao,
      publisher: equipe,
    });
  if (pg.caminho === '/sobre/') lista.push({ '@context': 'https://schema.org', ...equipe });
  if (pg.caminho !== '/' && !pg.semIndice) {
    const itens = [['Início', '/'], ...pg.migalhas, [pg.h1, pg.caminho]];
    lista.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: itens.map(([name, c], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(c) })),
    });
  }
  if (pg.faq && pg.faq.length)
    lista.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: pg.faq.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  if (pg.atividade)
    lista.push({
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: pg.h1,
      description: pg.descricao,
      url: canonical,
      inLanguage: 'pt-BR',
      learningResourceType: 'Atividade para imprimir',
      isAccessibleForFree: true,
      image: abs(`/og/${pg.og}.png`),
      author: equipe,
      publisher: equipe,
    });
  if (pg.tipo === 'jogo')
    lista.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: pg.h1,
      description: pg.descricao,
      url: canonical,
      inLanguage: 'pt-BR',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Qualquer navegador moderno',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
      author: equipe,
    });
  return lista.map(o => `<script type="application/ld+json">${jsonSeguro(o)}</script>`).join('\n');
}

const consentimentoHtml =
  temAds || temGa
    ? `<section class="cookies tela" id="cookies" hidden role="dialog" aria-labelledby="cookies-t" aria-describedby="cookies-d">
<h2 id="cookies-t">Sua privacidade</h2>
<p id="cookies-d">O site funciona normalmente sem nenhum dos itens abaixo. Nada é carregado antes da sua escolha, e você pode mudar de ideia quando quiser em "Preferências de privacidade", no rodapé. <a href="${u('/privacidade/')}">Política de Privacidade</a></p>
<fieldset><legend class="so-leitor">O que você aceita</legend>
${temGa ? '<label><input type="checkbox" data-consentir="estatisticas"> Estatísticas de acesso <small>Google Analytics: mostra quais atividades são mais usadas.</small></label>' : ''}
${temAds ? '<label><input type="checkbox" data-consentir="anuncios"> Anúncios <small>Google AdSense, somente anúncios não personalizados. Ajudam a manter o site gratuito.</small></label>' : ''}
</fieldset>
<div class="cookies-botoes"><button type="button" class="btn" data-recusar>Recusar tudo</button><button type="button" class="btn" data-salvar>Salvar escolhas</button><button type="button" class="btn" data-aceitar>Aceitar tudo</button></div>
</section>`
    : '';

function layout(pg, miolo, { scripts = [], classe = 'pagina-comum' } = {}) {
  const canonical = abs(pg.caminho === '/404.html' ? '/' : pg.caminho);
  const titulo = pg.tituloCompleto ? pg.titulo : `${pg.titulo} | ${config.nome}`;
  const og = abs(`/og/${pg.og}.png`);
  const secao = '/' + pg.caminho.split('/')[1] + '/';
  return `<!doctype html>
<html lang="pt-BR" data-base="${esc(basePath)}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${esc(CSP)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(pg.descricao)}">
${pg.semIndice ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonical)}">`}
<meta property="og:type" content="${pg.caminho === '/' ? 'website' : 'article'}">
<meta property="og:site_name" content="${esc(config.nome)}">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(pg.titulo)}">
<meta property="og:description" content="${esc(pg.descricao)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pg.titulo)}">
<meta name="twitter:description" content="${esc(pg.descricao)}">
<meta name="twitter:image" content="${esc(og)}">
<meta name="theme-color" content="#fbf6ec" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#131922" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${u('/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${u('/apple-touch-icon.png')}">
<link rel="manifest" href="${u('/manifest.webmanifest')}">
<link rel="preload" href="${A('fontes/fredoka.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A('css/site.css')}">
${estruturados(pg, canonical)}
<script type="module" src="${A('cliente/site.js')}"></script>
${scripts.map(s => `<script type="module" src="${A(s)}"></script>`).join('\n')}
</head>
<body class="${classe}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="site-topo"><div class="centro">
<div class="topo-linha"><a class="logo" href="${u('/')}" aria-label="${esc(config.nome)}: página inicial">${LOGO}<span>${esc(config.nome)}</span></a><a class="btn pequeno" href="${u('/jogar/')}">Jogar online</a></div>
<nav class="nav" aria-label="Seções do site">${NAV.map(([c, r]) => `<a href="${u(c)}"${c === secao ? ' aria-current="true"' : ''}>${esc(r)}</a>`).join('')}</nav>
</div></header>
<main id="conteudo"><div class="centro">
${miolo}
</div></main>
<footer class="site-rodape"><div class="centro">
<div class="rodape-colunas">
<div><h2>Para imprimir</h2><ul>${GERADORES.map(([, c, n]) => `<li><a href="${u(c)}">${esc(n)}</a></li>`).join('')}</ul></div>
<div><h2>Jogar online</h2><ul>${JOGOS.map(([id, n]) => `<li><a href="${u(`/jogar/${id}/`)}">${esc(n)}</a></li>`).join('')}</ul></div>
<div><h2>Encontre por</h2><ul><li><a href="${u('/atividades/')}">Ano escolar</a></li><li><a href="${u('/datas-comemorativas/')}">Datas comemorativas</a></li><li><a href="${u('/atividades/para-idosos/')}">Para idosos</a></li><li><a href="${u('/caca-palavras/letras-grandes/')}">Letras grandes</a></li></ul></div>
<div><h2>O site</h2><ul><li><a href="${u('/sobre/')}">Sobre</a></li><li><a href="${u('/contato/')}">Contato</a></li><li><a href="${u('/privacidade/')}">Política de Privacidade</a></li><li><a href="${u('/termos/')}">Termos de Uso</a></li><li><a href="${u('/privacidade/')}#preferencias" data-preferencias>Preferências de privacidade</a></li></ul></div>
</div>
<p class="rodape-fim">© ${hoje.getFullYear()} Equipe ${esc(config.nome)}. As folhas são geradas no seu navegador: o site não tem cadastro e não recebe o que você digita.${temAds ? ' Este site exibe publicidade identificada.' : ''}</p>
</div></footer>
${consentimentoHtml}
<script type="application/json" id="site-config">${jsonSeguro({ adsense: config.adsenseClient || '', ga4: config.ga4Id || '' })}</script>
</body>
</html>
`;
}

function renderizar(pg) {
  const cabecalho = `${migalhasHtml(pg)}<h1>${esc(pg.h1 || '')}</h1>${pg.intro ? `<p class="intro">${esc(pg.intro)}</p>` : ''}`;
  if (pg.tipo === 'capa') {
    const dados = {
      tipo: pg.folhaCapa.tipo,
      pagina: { ...pg.folhaCapa.params, s: sementeDaPagina('/capa') },
      tema: temaPublico(pg.folhaCapa.temaSlug),
      temaSlug: pg.folhaCapa.temaSlug,
      site,
    };
    const folha = montarAtividade(dados.tipo, resolverParametros(dados.tipo, dados.pagina, {}), dados).folhas[0];
    const miolo = pg.corpo
      .replace('{{FOLHA_CAPA}}', folha)
      .replace('{{FAQ}}', faqHtml(pg.faq))
      .replace('{{APOIO}}', apoioHtml() + anuncio('capa'));
    return layout(pg, miolo);
  }
  if (pg.atividade) {
    const at = atividadeHtml(pg);
    const miolo = `<div class="tela">${cabecalho}${pg.destaque || ''}</div>
${at.html}
<div class="tela">${anuncio('meio')}<div class="texto">${secoesHtml(pg)}</div>
${pg.faq ? `<section class="faq texto"><h2>Perguntas frequentes</h2>${faqHtml(pg.faq)}</section>` : ''}
${gruposHtml(pg)}</div>`;
    return layout(pg, miolo, { scripts: ['cliente/oficina.js'], classe: `pagina-atividade cor-${pg.cor}` });
  }
  if (pg.tipo === 'jogo') {
    const miolo = `${cabecalho}
${jogoHtml(pg)}
${anuncio('meio')}<div class="texto">${secoesHtml(pg)}</div>
${gruposHtml(pg)}`;
    return layout(pg, miolo, {
      scripts: [`cliente/jogo-${pg.jogo}.js`],
      classe: `pagina-comum pagina-jogo cor-${pg.cor}`,
    });
  }
  const miolo = `${cabecalho}
${pg.corpo}
${pg.faq ? `<section class="faq texto"><h2>Perguntas frequentes</h2>${faqHtml(pg.faq)}</section>` : ''}
${gruposHtml(pg)}${pg.caminho === '/sobre/' ? apoioHtml() : ''}`;
  return layout(pg, miolo);
}

const vistos = new Set(),
  titulos = new Map();
let problemas = 0;
for (const pg of paginas) {
  if (vistos.has(pg.caminho)) throw new Error(`Página repetida: ${pg.caminho}`);
  vistos.add(pg.caminho);
  if (titulos.has(pg.titulo))
    throw new Error(`Título repetido: "${pg.titulo}" em ${pg.caminho} e ${titulos.get(pg.titulo)}`);
  titulos.set(pg.titulo, pg.caminho);
  const html = renderizar(pg);
  const ruins = problemasDeHtml(html);
  if (ruins.length) {
    problemas++;
    console.error(`${pg.caminho}: ${ruins.join(', ')}`);
  }
  escrever(pg.caminho.endsWith('/') ? `${pg.caminho}index.html` : pg.caminho, html);
}
if (problemas) {
  console.error(`\n${problemas} página(s) violam as regras de segurança do HTML.`);
  process.exit(1);
}

// ------------------------------------------------------------------ dados para os jogos
escrever(
  'dados/temas.json',
  JSON.stringify(Object.keys(temas).map(slug => ({ slug, titulo: temas[slug].titulo, dicas: !!temas[slug].dicas })))
);
for (const slug of Object.keys(temas)) escrever(`dados/tema/${slug}.json`, JSON.stringify(temaPublico(slug)));

// ------------------------------------------------------------------ imagens, manifesto, sitemap, robots, cabeçalhos
const OGS = {
  capa: ['IMPRIMIR', '#e4572e', 'CAÇA-PALAVRAS  CRUZADINHA  SUDOKU  CONTINHAS  TABUADA'],
  'caca-palavras': ['PALAVRAS', '#e4572e', 'CAÇA-PALAVRAS PARA IMPRIMIR COM GABARITO'],
  cruzadinha: ['CRUZADINHA', '#2f6fb7', 'CRUZADINHAS PARA IMPRIMIR COM GABARITO'],
  sudoku: ['SUDOKU', '#7a58c7', 'SUDOKU PARA IMPRIMIR E JOGAR ONLINE'],
  labirinto: ['LABIRINTO', '#2f9e6e', 'LABIRINTOS PARA IMPRIMIR COM SOLUÇÃO'],
  continhas: ['CONTINHAS', '#d9488b', 'CONTINHAS DO 1 AO 5 ANO COM GABARITO'],
  tabuada: ['TABUADA', '#d99a06', 'TABUADA PARA IMPRIMIR E TREINO ONLINE'],
  caligrafia: ['CALIGRAFIA', '#0f8a94', 'CALIGRAFIA PONTILHADA PARA IMPRIMIR'],
  bingo: ['BINGO', '#c0392b', 'CARTELAS DE BINGO PARA IMPRIMIR'],
  alfabetizacao: ['ALFABETO', '#6c9a1f', 'ATIVIDADES DE ALFABETIZAÇÃO PARA IMPRIMIR'],
};
for (const [chave, [destaque, cor, rodape]] of Object.entries(OGS))
  escrever(`og/${chave}.png`, imagemOg({ destaque, cor, rodape }));
for (const pg of paginas) if (!OGS[pg.og]) throw new Error(`${pg.caminho}: imagem og desconhecida "${pg.og}"`);
escrever(
  'favicon.svg',
  LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '')
);
for (const [nome, tam] of [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icone-192.png', 192],
  ['icone-512.png', 512],
])
  escrever(nome, icone(tam));
escrever(
  'manifest.webmanifest',
  JSON.stringify(
    {
      name: `${config.nome}: atividades para imprimir`,
      short_name: config.nome,
      lang: 'pt-BR',
      description: paginas[0].descricao,
      start_url: u('/'),
      scope: u('/'),
      display: 'minimal-ui',
      background_color: '#fbf6ec',
      theme_color: '#e4572e',
      icons: [
        { src: u('/icone-192.png'), sizes: '192x192', type: 'image/png' },
        { src: u('/icone-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    null,
    1
  )
);
const indexaveis = paginas.filter(p => !p.semIndice);
escrever(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexaveis.map(p => `<url><loc>${esc(abs(p.caminho))}</loc><lastmod>${dataLocal(hoje)}</lastmod></url>`).join('\n')}\n</urlset>\n`
);
escrever('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
escrever('_headers', arquivoHeaders(config));
escrever('.nojekyll', '');
const sec = securityTxt(config, hoje);
if (sec) escrever('.well-known/security.txt', sec);
if (existsSync(join(RAIZ, 'vendor/fontes')))
  for (const arq of readdirSync(join(RAIZ, 'vendor/fontes')).filter(a => a.startsWith('LICENCA')))
    cpSync(join(RAIZ, 'vendor/fontes', arq), join(DIST, 'licencas', arq));

console.log(
  `Build pronto: ${paginas.length} páginas (${indexaveis.length} no sitemap), ${Object.keys(temas).length} temas, versão dos arquivos ${versao}.`
);
console.log(
  `Anúncios: ${temAds ? 'LIGADOS' : 'desligados'} · Estatísticas: ${temGa ? 'LIGADAS' : 'desligadas'} · Pix: ${config.pixChave ? 'sim' : 'não'} · Afiliados: ${Object.keys(config.afiliados || {}).length}`
);
for (const a of avisosCfg) console.warn(`\n*** ATENÇÃO *** ${a}`);
