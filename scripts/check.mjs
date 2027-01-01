// Checker of the generated site: internal links and files, anchors, required metadata and
// HTML security rules. Usage: npm run build && npm run check
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cspMeta, htmlProblems } from './security.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// DIST_DIR and SITE_CONFIG: the same as the build's, to check a test copy.
const DIST = process.env.DIST_DIR || join(ROOT, 'dist');
const config = JSON.parse(readFileSync(process.env.SITE_CONFIG || join(ROOT, 'site.config.json'), 'utf8'));
const base = (config.basePath || '').replace(/\/$/, '');
if (!existsSync(DIST)) {
  console.error('dist/ does not exist. Run "npm run build" first.');
  process.exit(1);
}

const htmls = [];
(function walk(folder) {
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.html')) htmls.push(path);
  }
})(DIST);

const errors = [];
const idsByFile = new Map();
const ids = file => {
  if (!idsByFile.has(file))
    idsByFile.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
  return idsByFile.get(file);
};
const fileOf = path => {
  const target = join(DIST, decodeURIComponent(path));
  if (existsSync(target) && statSync(target).isDirectory())
    return existsSync(join(target, 'index.html')) && path.endsWith('/') ? join(target, 'index.html') : null;
  return existsSync(target) ? target : null;
};
const csp = cspMeta(config);
const titles = new Map(),
  descriptions = new Map();
let links = 0;

for (const file of htmls) {
  const html = readFileSync(file, 'utf8');
  const rel = file.slice(DIST.length);
  const fail = m => errors.push(`${rel}: ${m}`);
  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const url = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|https?:\/\/)/.test(url)) continue; // external: checked separately (rel) in htmlProblems
    links++;
    if (url.startsWith('#')) {
      if (url.length > 1 && !ids(file).has(url.slice(1))) fail(`anchor does not exist ${url}`);
      continue;
    }
    if (!url.startsWith(base + '/')) {
      fail(`link outside the basePath: ${url}`);
      continue;
    }
    const [path, anchor] = url.slice(base.length).split('#');
    const target = fileOf(path.split('?')[0]);
    if (!target) {
      fail(`broken link: ${url}`);
      continue;
    }
    // Only checks anchors of ordinary pages: in the generators and games the # carries the options (s=...,
    // tema=...)
    if (anchor && target.endsWith('.html') && !anchor.includes('=') && !ids(target).has(anchor))
      fail(`anchor does not exist: ${url}`);
  }
  for (const p of htmlProblems(html)) fail(`security: ${p}`);
  if (!html.startsWith('<!doctype html>\n<html lang="pt-BR"')) fail('missing <html lang="pt-BR">');
  if (
    !html.includes(`<meta http-equiv="Content-Security-Policy" content="${csp.replace(/'/g, '&#39;')}">`) &&
    !html.includes(`<meta http-equiv="Content-Security-Policy" content="${csp}">`)
  )
    fail('CSP missing or different from the configuration');
  if (!html.includes('<meta name="referrer" content="strict-origin-when-cross-origin">')) fail('missing meta referrer');
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1],
    rawDesc = (html.match(/<meta name="description" content="([^"]*)">/) || [])[1];
  const desc =
    rawDesc &&
    rawDesc
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&');
  if (!title) fail('no <title>');
  else if (titles.has(title)) fail(`repeated title (also in ${titles.get(title)})`);
  else titles.set(title, rel);
  if (!desc || desc.length < 50) fail('description missing or short');
  else if (desc.length > 175) fail(`long description (${desc.length})`);
  else if (descriptions.has(desc)) fail(`repeated description (also in ${descriptions.get(desc)})`);
  else descriptions.set(desc, rel);
  if (!rel.endsWith('404.html')) {
    if (!html.includes('<link rel="canonical" href="' + config.baseUrl)) fail('no canonical');
    if (!html.includes('property="og:image"') || !html.includes('name="twitter:card"')) fail('no Open Graph/Twitter');
    if (!html.includes('application/ld+json')) fail('no JSON-LD');
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail('must have exactly one <h1>');
  for (const block of html.matchAll(/<script type="application\/(?:ld\+)?json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(block[1]);
    } catch {
      fail('invalid JSON block');
    }
  }
}
for (const fixed of [
  'sitemap.xml',
  'robots.txt',
  '404.html',
  'favicon.svg',
  'manifest.webmanifest',
  '_headers',
  'og/capa.png',
  'data/themes.json',
])
  if (!existsSync(join(DIST, fixed))) errors.push(`missing ${fixed}`);
const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : '';
const inSitemap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const loc of inSitemap)
  if (!loc.startsWith(config.baseUrl + '/') || !fileOf(loc.slice(config.baseUrl.length)))
    errors.push(`sitemap points to a page that does not exist: ${loc}`);
if (inSitemap.length !== htmls.length - 1)
  errors.push(`sitemap has ${inSitemap.length} addresses for ${htmls.length - 1} indexable pages`);

if (errors.length) {
  console.error(errors.slice(0, 60).join('\n'));
  console.error(`\n${errors.length} problem(s) in ${htmls.length} pages.`);
  process.exit(1);
}
console.log(
  `Check ok: ${htmls.length} pages, ${links} internal links and files checked, ${inSitemap.length} addresses in the sitemap, 0 problems.`
);
