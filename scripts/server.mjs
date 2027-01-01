// Local server for testing only: serves dist/ under the basePath, as GitHub Pages does.
// Usage: npm run serve [port]. Listens only on 127.0.0.1.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_DIST = join(ROOT, 'dist');
const config = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const base = (config.basePath || '').replace(/\/$/, '');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

export function createSiteServer({ dist = DEFAULT_DIST, basePath = base } = {}) {
  const DIST = dist,
    base = basePath;
  return createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const send = (status, file) => {
      res.writeHead(status, {
        'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      });
      res.end(readFileSync(file));
    };
    if (path !== base && !path.startsWith(base + '/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Nothing here. The site is at ${base}/`);
      return;
    }
    let target = normalize(join(DIST, path.slice(base.length)));
    if (!target.startsWith(DIST)) {
      res.writeHead(400);
      res.end();
      return;
    }
    if (existsSync(target) && statSync(target).isDirectory()) {
      if (!path.endsWith('/')) {
        res.writeHead(301, { Location: path + '/' });
        res.end();
        return;
      }
      target = join(target, 'index.html');
    }
    if (existsSync(target)) send(200, target);
    else send(404, join(DIST, '404.html'));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || process.env.PORT || 8104);
  createSiteServer().listen(port, '127.0.0.1', () =>
    console.log(`http://127.0.0.1:${port}${base}/  (PID ${process.pid})`)
  );
}
