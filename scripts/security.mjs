// Content security policy (CSP) and headers, assembled from the configuration.
// With the default configuration nothing from outside the site is allowed. The Google domains only go in
// when adsenseClient and/or ga4Id are filled in.
import { validAdsenseId, validGa4Id, safeExternalUrl } from '../src/lib/sanitize.js';

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i;

const badAddress = c => !/^https:\/\/[a-z0-9.-]+(\/[A-Za-z0-9._~-]+)*$/.test(c.baseUrl || '');
const badFolder = c => !/^(\/[A-Za-z0-9._~-]+)*$/.test(c.basePath || '');
const folderOutsideAddress = c => c.baseUrl && c.basePath && !c.baseUrl.endsWith(c.basePath);
const badPix = c => c.pixKey && (typeof c.pixKey !== 'string' || c.pixKey.length > 140 || /[<>"']/.test(c.pixKey));
const badAffiliate = a => !a || typeof a.label !== 'string' || !safeExternalUrl(a.url) || !a.url.startsWith('https://');

// [does the configuration have this problem?, message], in the order the build shows them
const RULES = [
  [badAddress, 'baseUrl must be an https address without a trailing slash.'],
  [badFolder, 'basePath must be empty or start with "/" (e.g. /imprime-ai).'],
  [folderOutsideAddress, 'baseUrl must end with the basePath.'],
  [
    c => c.adsenseClient && !validAdsenseId(c.adsenseClient),
    'invalid adsenseClient: use the format ca-pub-0000000000000000.',
  ],
  [c => c.ga4Id && !validGa4Id(c.ga4Id), 'invalid ga4Id: use the format G-XXXXXXXXXX.'],
  [c => c.contactEmail && !EMAIL.test(c.contactEmail), 'contactEmail does not look like an e-mail address.'],
  [badPix, 'invalid pixKey.'],
];

/** Checks the configuration; returns { errors, warnings }. The build stops if there is an error. */
export function validateConfig(config) {
  const errors = RULES.filter(([hasProblem]) => hasProblem(config)).map(([, message]) => message);
  const warnings = [];
  for (const [id, a] of Object.entries(config.affiliates || {})) {
    if (badAffiliate(a)) errors.push(`affiliates.${id}: provide { "label": "...", "url": "https://..." }.`);
  }
  if (!config.contactEmail) {
    warnings.push(
      'contactEmail is empty: the Privacy Policy has no contact channel and /.well-known/security.txt is not generated.'
    );
    if (config.adsenseClient || config.ga4Id)
      errors.push(
        'Fill in contactEmail before turning on ads or statistics: the LGPD requires a contact channel for the data controller.'
      );
  }
  return { errors, warnings };
}

export function cspDirectives(config) {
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
    // AdSense injects embedded styles into the ads; that is the only reason 'unsafe-inline' goes in, and only
    // for style.
    d['style-src'].push("'unsafe-inline'");
  }
  return d;
}

const text = d =>
  Object.entries(d)
    .map(([k, v]) => `${k} ${v.join(' ')}`)
    .join('; ');

/** CSP for <meta http-equiv>: frame-ancestors has no effect in meta, so it is only in the header. */
export const cspMeta = config => text(cspDirectives(config));
export const cspHeader = config => `${text(cspDirectives(config))}; frame-ancestors 'none'`;

/** _headers file (Cloudflare Pages / Netlify). GitHub Pages ignores this file. */
export function headersFile(config) {
  return `/*
  Content-Security-Policy: ${cspHeader(config)}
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

export function securityTxt(config, today = new Date()) {
  if (!config.contactEmail) return null;
  const expires = new Date(Date.UTC(today.getFullYear() + 1, today.getMonth(), today.getDate()));
  return `Contact: mailto:${config.contactEmail}\nExpires: ${expires.toISOString()}\nPreferred-Languages: pt-BR, en\nCanonical: ${config.baseUrl}/.well-known/security.txt\n`;
}

/** Checks the generated HTML: no executable embedded script, on*= handler, style= or javascript:. */
export function htmlProblems(html) {
  const p = [];
  if (/<script(?![^>]*\bsrc=)(?![^>]*type="application\/(ld\+)?json")[^>]*>/i.test(html)) p.push('embedded script');
  if (/<[^>]+\son[a-z]+\s*=/i.test(html)) p.push('embedded event handler (on...=)');
  if (/<[^>]+\sstyle\s*=/i.test(html) || /<style[\s>]/i.test(html)) p.push('embedded style');
  if (/(href|src|action)\s*=\s*["']?\s*(javascript|data|vbscript):/i.test(html)) p.push('javascript:/data: address');
  if (/<(iframe|object|embed|base)\b/i.test(html)) p.push('iframe/object/embed/base');
  if (/<a\b(?=[^>]*\bhref="https?:)(?![^>]*\brel="[^"]*noopener[^"]*noreferrer)[^>]*>/i.test(html))
    p.push('external link without rel="noopener noreferrer"');
  if (
    /\b(src|href)="(https?:)?\/\/(?!www\.gov\.br|docs\.github\.com)[^"]+"[^>]*>/i.test(
      html
        .replace(/<a\b[^>]*>/gi, '')
        .replace(/<link rel="canonical"[^>]*>/gi, '')
        .replace(/<meta[^>]*>/gi, '')
    )
  )
    p.push('resource loaded from another site');
  return p;
}
