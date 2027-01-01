// Support for the tests: builds the real site (scripts/build.mjs) in tests/.tmp, with the requested
// configuration and content.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TMP = join(ROOT, 'tests/.tmp');
export const DEFAULTS = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
export const ON = {
  contactEmail: 'contato@exemplo.com',
  adsenseClient: 'ca-pub-1234567890123456',
  ga4Id: 'G-ABCDE12345',
  pixKey: 'contato@exemplo.com',
  affiliates: { pencil: { label: 'Lápis <de cor>', url: 'https://loja.example/lapis?a=1&b=2' } },
};

export function runScript(script, env = {}, args = []) {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', script), ...args], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  return { code: r.status, text: r.stdout + r.stderr };
}

/**
 * Copies content/ and replaces what the test asks for: { 'themes/x.json': object | text | (before) => after |
 * null (deletes) }.
 */
export function copyContent(name, replacements = {}) {
  const folder = join(TMP, `content-${name}`);
  rmSync(folder, { recursive: true, force: true });
  cpSync(join(ROOT, 'content'), folder, { recursive: true });
  for (const [file, replacement] of Object.entries(replacements)) {
    const target = join(folder, file);
    if (replacement === null) {
      rmSync(target);
      continue;
    }
    const updated =
      typeof replacement === 'function' ? replacement(JSON.parse(readFileSync(target, 'utf8'))) : replacement;
    writeFileSync(target, typeof updated === 'string' ? updated : JSON.stringify(updated));
  }
  return folder;
}

/** Builds the site and returns the result, with `read` and `page` to look at the generated files. */
export function buildSite(name, { config, content, env = {} } = {}) {
  const folder = join(TMP, `site-${name}`);
  mkdirSync(TMP, { recursive: true });
  const configFile = join(TMP, `config-${name}.json`);
  writeFileSync(configFile, JSON.stringify({ ...DEFAULTS, ...config }));
  const environment = {
    DIST_DIR: folder,
    SITE_CONFIG: configFile,
    ...(content ? { CONTENT_DIR: copyContent(name, content) } : {}),
    ...env,
  };
  const r = runScript('build.mjs', environment);
  return {
    ...r,
    env: environment,
    folder,
    read: file => readFileSync(join(folder, file), 'utf8'),
    page: path => readFileSync(join(folder, path, 'index.html'), 'utf8'),
  };
}
