// Frame of all the pages: <head>, header, footer and the privacy question.
// No embedded script or style: the CSP blocks it and the build refuses it (htmlProblems).
import { esc, safeJson } from '../util.mjs';
import { GENERATORS, GAMES } from '../pages/common.mjs';
import { structuredData } from './structured-data.mjs';

const NAV = [
  ...GENERATORS.map(([, path, name]) => [path, name]),
  ['/datas-comemorativas/', 'Datas'],
  ['/atividades/', 'Por ano'],
];
export const LOGO =
  '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#e4572e"/><rect x="7" y="4" width="18" height="24" rx="2" fill="#fff"/><path d="M10 10h12M10 14h12M10 18h12M10 22h6" stroke="#1e2a3a" stroke-width="1.7" stroke-linecap="round"/><circle cx="20.5" cy="21.8" r="1.8" fill="#f6c445"/></svg>';

const consentHtml = ({ hasAds, hasGa, u }) =>
  hasAds || hasGa
    ? `<section class="cookies screen" id="cookies" hidden role="dialog" aria-labelledby="cookies-t" aria-describedby="cookies-d">
<h2 id="cookies-t">Sua privacidade</h2>
<p id="cookies-d">O site funciona normalmente sem nenhum dos itens abaixo. Nada é carregado antes da sua escolha, e você pode mudar de ideia quando quiser em "Preferências de privacidade", no rodapé. <a href="${u('/privacidade/')}">Política de Privacidade</a></p>
<fieldset><legend class="sr-only">O que você aceita</legend>
${hasGa ? '<label><input type="checkbox" data-consent="statistics"> Estatísticas de acesso <small>Google Analytics: mostra quais atividades são mais usadas.</small></label>' : ''}
${hasAds ? '<label><input type="checkbox" data-consent="ads"> Anúncios <small>Google AdSense, somente anúncios não personalizados. Ajudam a manter o site gratuito.</small></label>' : ''}
</fieldset>
<div class="cookies-buttons"><button type="button" class="btn" data-decline>Recusar tudo</button><button type="button" class="btn" data-save>Salvar escolhas</button><button type="button" class="btn" data-accept>Aceitar tudo</button></div>
</section>`
    : '';

function head(pg, site, scripts) {
  const { config, abs, u, A, basePath, csp } = site;
  const canonical = abs(pg.path === '/404.html' ? '/' : pg.path);
  const title = pg.fullTitle ? pg.title : `${pg.title} | ${config.name}`;
  const og = abs(`/og/${pg.og}.png`);
  return `<html lang="pt-BR" data-base="${esc(basePath)}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${esc(csp)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(pg.description)}">
${pg.noIndex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonical)}">`}
<meta property="og:type" content="${pg.path === '/' ? 'website' : 'article'}">
<meta property="og:site_name" content="${esc(config.name)}">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(pg.title)}">
<meta property="og:description" content="${esc(pg.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pg.title)}">
<meta name="twitter:description" content="${esc(pg.description)}">
<meta name="twitter:image" content="${esc(og)}">
<meta name="theme-color" content="#fbf6ec" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#131922" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${u('/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${u('/apple-touch-icon.png')}">
<link rel="manifest" href="${u('/manifest.webmanifest')}">
<link rel="preload" href="${A('fonts/fredoka.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A('css/site.css')}">
${structuredData(pg, canonical, site)}
<script type="module" src="${A('client/site.js')}"></script>
${scripts.map(s => `<script type="module" src="${A(s)}"></script>`).join('\n')}
</head>`;
}

function top(pg, { config, u }) {
  const section = '/' + pg.path.split('/')[1] + '/';
  return `<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
<header class="site-header"><div class="center">
<div class="header-row"><a class="logo" href="${u('/')}" aria-label="${esc(config.name)}: página inicial">${LOGO}<span>${esc(config.name)}</span></a><a class="btn small" href="${u('/jogar/')}">Jogar online</a></div>
<nav class="nav" aria-label="Seções do site">${NAV.map(([c, r]) => `<a href="${u(c)}"${c === section ? ' aria-current="true"' : ''}>${esc(r)}</a>`).join('')}</nav>
</div></header>`;
}

const footer = ({ config, u, today, hasAds }) => `<footer class="site-footer"><div class="center">
<div class="footer-columns">
<div><h2>Para imprimir</h2><ul>${GENERATORS.map(([, c, n]) => `<li><a href="${u(c)}">${esc(n)}</a></li>`).join('')}</ul></div>
<div><h2>Jogar online</h2><ul>${GAMES.map(([id, n]) => `<li><a href="${u(`/jogar/${id}/`)}">${esc(n)}</a></li>`).join('')}</ul></div>
<div><h2>Encontre por</h2><ul><li><a href="${u('/atividades/')}">Ano escolar</a></li><li><a href="${u('/datas-comemorativas/')}">Datas comemorativas</a></li><li><a href="${u('/atividades/para-idosos/')}">Para idosos</a></li><li><a href="${u('/caca-palavras/letras-grandes/')}">Letras grandes</a></li></ul></div>
<div><h2>O site</h2><ul><li><a href="${u('/sobre/')}">Sobre</a></li><li><a href="${u('/contato/')}">Contato</a></li><li><a href="${u('/privacidade/')}">Política de Privacidade</a></li><li><a href="${u('/termos/')}">Termos de Uso</a></li><li><a href="${u('/privacidade/')}#preferencias" data-preferences>Preferências de privacidade</a></li></ul></div>
</div>
<p class="footer-end">© ${today.getFullYear()} Equipe ${esc(config.name)}. As folhas são geradas no seu navegador: o site não tem cadastro e não recebe o que você digita.${hasAds ? ' Este site exibe publicidade identificada.' : ''}</p>
</div></footer>`;

export function frame(pg, body, site, { scripts = [], className = 'page-plain' } = {}) {
  const { config } = site;
  return `<!doctype html>
${head(pg, site, scripts)}
<body class="${className}">
${top(pg, site)}
<main id="conteudo"><div class="center">
${body}
</div></main>
${footer(site)}
${consentHtml(site)}
<script type="application/json" id="site-config">${safeJson({ adsense: config.adsenseClient || '', ga4: config.ga4Id || '' })}</script>
</body>
</html>
`;
}
