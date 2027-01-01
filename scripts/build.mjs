// Generates the static site in dist/. Usage: npm run build
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addresses } from './util.mjs';
import { loadThemes, validateAll, CONTENT_FOLDER } from './validate.mjs';
import { validateConfig, cspMeta, htmlProblems } from './security.mjs';
import { filesVersion } from './site/version.mjs';
import { allPages } from './pages/index.mjs';
import { render } from './site/page.mjs';
import { writeGameData, writeImages, writeForRobots } from './site/support.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// DIST_DIR and SITE_CONFIG exist so that the e2e can build a test copy with ads/statistics on.
const DIST = process.env.DIST_DIR || join(ROOT, 'dist');
const json = path => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const write = (path, content) => {
  const target = join(DIST, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
};

function stop(message) {
  console.error(message);
  process.exit(1);
}

/**
 * Reads and checks the configuration and the content. On error, the build stops before deleting the previous
 * dist/.
 */
function load() {
  const config = process.env.SITE_CONFIG
    ? JSON.parse(readFileSync(process.env.SITE_CONFIG, 'utf8'))
    : json('site.config.json');
  const { errors, warnings } = validateConfig(config);
  if (errors.length) stop('\nERROR in site.config.json:\n- ' + errors.join('\n- ') + '\n');
  const { errors: themeErrors } = validateAll();
  if (themeErrors.length) stop(`Content with ${themeErrors.length} error(s). Run "npm run validate".`);
  const content = file => JSON.parse(readFileSync(new URL(file, CONTENT_FOLDER), 'utf8'));
  const { u, abs, basePath, display } = addresses(config);
  return {
    warnings,
    site: {
      config,
      name: config.name,
      identity: { name: config.name, address: display },
      u,
      abs,
      basePath,
      today: process.env.BUILD_DATE ? new Date(`${process.env.BUILD_DATE}T12:00:00`) : new Date(),
      hasAds: !!config.adsenseClient,
      hasGa: !!config.ga4Id,
      csp: cspMeta(config),
      themes: loadThemes(),
      dates: content('dates.json').dates,
      wordBank: content('literacy.json').words,
      metrics: json('vendor/fonts/metrics.json'),
    },
  };
}

const FOLDERS = [
  ['src/css', 'css'],
  ['src/lib', 'lib'],
  ['src/client', 'client'],
  ['vendor/fonts', 'fonts'],
];

/** Copies what goes to the browser into assets/<version>/. */
function copyAssets() {
  const version = filesVersion(
    ROOT,
    FOLDERS.map(([origin]) => origin)
  );
  for (const [origin, target] of FOLDERS) {
    cpSync(join(ROOT, origin), join(DIST, 'assets', version, target), {
      recursive: true,
      filter: f => !/metrics\.json$/.test(f),
    });
  }
  return version;
}

function copyLicenses() {
  const fonts = join(ROOT, 'vendor/fonts');
  for (const file of readdirSync(fonts).filter(a => a.startsWith('LICENCA')))
    cpSync(join(fonts, file), join(DIST, 'licencas', file));
}

/**
 * Address and title do not repeat: two equal ones compete in the search engine and one file would erase the
 * other.
 */
function checkUnique(pages) {
  const seen = new Set(),
    titles = new Map();
  for (const pg of pages) {
    if (seen.has(pg.path)) throw new Error(`Repeated page: ${pg.path}`);
    seen.add(pg.path);
    if (titles.has(pg.title))
      throw new Error(`Repeated title: "${pg.title}" in ${pg.path} and ${titles.get(pg.title)}`);
    titles.set(pg.title, pg.path);
  }
}

function writePages(pages, site) {
  let problems = 0;
  for (const pg of pages) {
    const html = render(pg, site);
    const bad = htmlProblems(html);
    if (bad.length) {
      problems++;
      console.error(`${pg.path}: ${bad.join(', ')}`);
    }
    write(pg.path.endsWith('/') ? `${pg.path}index.html` : pg.path, html);
  }
  if (problems) stop(`\n${problems} page(s) break the HTML security rules.`);
}

function report(site, pages, indexable, version, warnings) {
  const { config, themes, hasAds, hasGa } = site;
  console.log(
    `Build ready: ${pages.length} pages (${indexable.length} in the sitemap), ${Object.keys(themes).length} themes, file version ${version}.`
  );
  console.log(
    `Ads: ${hasAds ? 'ON' : 'off'} · Statistics: ${hasGa ? 'ON' : 'off'} · Pix: ${config.pixKey ? 'yes' : 'no'} · Affiliates: ${Object.keys(config.affiliates || {}).length}`
  );
  for (const a of warnings) console.warn(`\n*** WARNING *** ${a}`);
}

const { site, warnings } = load();
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
const version = copyAssets();
site.A = file => site.u(`/assets/${version}/${file}`);

const pages = allPages(site);
const indexable = pages.filter(p => !p.noIndex);
checkUnique(pages);
writePages(pages, site);
writeGameData(site, write);
writeImages(pages, write);
writeForRobots(site, pages, indexable, write);
copyLicenses();
report(site, pages, indexable, version, warnings);
