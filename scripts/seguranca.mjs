// Política de segurança de conteúdo (CSP) e cabeçalhos, montados a partir da configuração.
// Com a configuração padrão nada de fora do site é permitido. Os domínios do Google só entram
// quando adsenseClient e/ou ga4Id estão preenchidos.
import { idAdsenseValido, idGa4Valido, urlExternaSegura } from '../src/lib/seguro.js';

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i;

const enderecoErrado = c => !/^https:\/\/[a-z0-9.-]+(\/[A-Za-z0-9._~-]+)*$/.test(c.baseUrl || '');
const pastaErrada = c => !/^(\/[A-Za-z0-9._~-]+)*$/.test(c.basePath || '');
const pastaForaDoEndereco = c => c.baseUrl && c.basePath && !c.baseUrl.endsWith(c.basePath);
const pixErrado = c =>
  c.pixChave && (typeof c.pixChave !== 'string' || c.pixChave.length > 140 || /[<>"']/.test(c.pixChave));
const afiliadoErrado = a =>
  !a || typeof a.rotulo !== 'string' || !urlExternaSegura(a.url) || !a.url.startsWith('https://');

// [a configuração tem este problema?, mensagem], na ordem em que o build mostra
const REGRAS = [
  [enderecoErrado, 'baseUrl precisa ser um endereço https sem barra no fim.'],
  [pastaErrada, 'basePath precisa ser vazio ou começar com "/" (ex.: /imprime-ai).'],
  [pastaForaDoEndereco, 'baseUrl precisa terminar com o basePath.'],
  [
    c => c.adsenseClient && !idAdsenseValido(c.adsenseClient),
    'adsenseClient inválido: use o formato ca-pub-0000000000000000.',
  ],
  [c => c.ga4Id && !idGa4Valido(c.ga4Id), 'ga4Id inválido: use o formato G-XXXXXXXXXX.'],
  [c => c.emailContato && !EMAIL.test(c.emailContato), 'emailContato não parece um e-mail.'],
  [pixErrado, 'pixChave inválida.'],
];

/** Confere a configuração; devolve { erros, avisos }. O build para se houver erro. */
export function validarConfig(config) {
  const erros = REGRAS.filter(([temProblema]) => temProblema(config)).map(([, mensagem]) => mensagem);
  const avisos = [];
  for (const [id, a] of Object.entries(config.afiliados || {})) {
    if (afiliadoErrado(a)) erros.push(`afiliados.${id}: informe { "rotulo": "...", "url": "https://..." }.`);
  }
  if (!config.emailContato) {
    avisos.push(
      'emailContato está vazio: a Política de Privacidade fica sem canal de contato e /.well-known/security.txt não é gerado.'
    );
    if (config.adsenseClient || config.ga4Id)
      erros.push(
        'Preencha emailContato antes de ligar anúncios ou estatísticas: a LGPD exige um canal de contato do controlador.'
      );
  }
  return { erros, avisos };
}

export function diretivasCsp(config) {
  const ads = !!config.adsenseClient,
    ga = !!config.ga4Id;
  const d = {
    'default-src': ["'self'"],
    'script-src': ["'self'"],
    'style-src': ["'self'"],
    'img-src': ["'self'", 'data:'],
    'font-src': ["'self'"],
    'connect-src': ["'self'"],
    'manifest-src': ["'self'"],
    'frame-src': ["'none'"],
    'worker-src': ["'none'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
  };
  if (ga) {
    d['script-src'].push('https://www.googletagmanager.com');
    d['connect-src'].push(
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
      'https://*.googletagmanager.com'
    );
    d['img-src'].push('https://*.google-analytics.com', 'https://*.googletagmanager.com');
  }
  if (ads) {
    d['script-src'].push(
      'https://pagead2.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://*.adtrafficquality.google',
      'https://www.googletagservices.com'
    );
    d['connect-src'].push(
      'https://pagead2.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://*.g.doubleclick.net',
      'https://*.adtrafficquality.google',
      'https://*.google.com'
    );
    d['img-src'].push(
      'https://pagead2.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://*.g.doubleclick.net',
      'https://*.adtrafficquality.google',
      'https://*.google.com'
    );
    d['frame-src'] = [
      'https://googleads.g.doubleclick.net',
      'https://tpc.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://www.google.com',
      'https://*.adtrafficquality.google',
    ];
    // O AdSense injeta estilos embutidos nos anúncios; só por isso 'unsafe-inline' entra, e apenas para estilo.
    d['style-src'].push("'unsafe-inline'");
  }
  return d;
}

const texto = d =>
  Object.entries(d)
    .map(([k, v]) => `${k} ${v.join(' ')}`)
    .join('; ');

/** CSP para <meta http-equiv>: frame-ancestors não vale em meta, então fica só no cabeçalho. */
export const cspMeta = config => texto(diretivasCsp(config));
export const cspCabecalho = config => `${texto(diretivasCsp(config))}; frame-ancestors 'none'`;

/** Arquivo _headers (Cloudflare Pages / Netlify). O GitHub Pages ignora este arquivo. */
export function arquivoHeaders(config) {
  return `/*
  Content-Security-Policy: ${cspCabecalho(config)}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: accelerometer=(), autoplay=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cross-Origin-Opener-Policy: same-origin

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`;
}

export function securityTxt(config, hoje = new Date()) {
  if (!config.emailContato) return null;
  const expira = new Date(Date.UTC(hoje.getFullYear() + 1, hoje.getMonth(), hoje.getDate()));
  return `Contact: mailto:${config.emailContato}\nExpires: ${expira.toISOString()}\nPreferred-Languages: pt-BR, en\nCanonical: ${config.baseUrl}/.well-known/security.txt\n`;
}

/** Confere o HTML gerado: nada de script embutido executável, manipulador on*=, style= ou javascript:. */
export function problemasDeHtml(html) {
  const p = [];
  if (/<script(?![^>]*\bsrc=)(?![^>]*type="application\/(ld\+)?json")[^>]*>/i.test(html)) p.push('script embutido');
  if (/<[^>]+\son[a-z]+\s*=/i.test(html)) p.push('manipulador de evento embutido (on...=)');
  if (/<[^>]+\sstyle\s*=/i.test(html) || /<style[\s>]/i.test(html)) p.push('estilo embutido');
  if (/(href|src|action)\s*=\s*["']?\s*(javascript|data|vbscript):/i.test(html)) p.push('endereço javascript:/data:');
  if (/<(iframe|object|embed|base)\b/i.test(html)) p.push('iframe/object/embed/base');
  if (/<a\b(?=[^>]*\bhref="https?:)(?![^>]*\brel="[^"]*noopener[^"]*noreferrer)[^>]*>/i.test(html))
    p.push('link externo sem rel="noopener noreferrer"');
  if (
    /\b(src|href)="(https?:)?\/\/(?!www\.gov\.br|docs\.github\.com)[^"]+"[^>]*>/i.test(
      html
        .replace(/<a\b[^>]*>/gi, '')
        .replace(/<link rel="canonical"[^>]*>/gi, '')
        .replace(/<meta[^>]*>/gi, '')
    )
  )
    p.push('recurso carregado de outro site');
  return p;
}
