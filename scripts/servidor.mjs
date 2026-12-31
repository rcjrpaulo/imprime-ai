// Servidor local só para testes: entrega dist/ debaixo do basePath, como no GitHub Pages.
// Uso: npm run serve [porta]. Escuta apenas em 127.0.0.1.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST_PADRAO = join(RAIZ, 'dist');
const config = JSON.parse(readFileSync(join(RAIZ, 'site.config.json'), 'utf8'));
const base = (config.basePath || '').replace(/\/$/, '');
const TIPOS = {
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

export function criarServidor({ dist = DIST_PADRAO, basePath = base } = {}) {
  const DIST = dist,
    base = basePath;
  return createServer((req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const enviar = (status, arquivo) => {
      res.writeHead(status, {
        'Content-Type': TIPOS[extname(arquivo)] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      });
      res.end(readFileSync(arquivo));
    };
    if (caminho !== base && !caminho.startsWith(base + '/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Nada aqui. O site está em ${base}/`);
      return;
    }
    let alvo = normalize(join(DIST, caminho.slice(base.length)));
    if (!alvo.startsWith(DIST)) {
      res.writeHead(400);
      res.end();
      return;
    }
    if (existsSync(alvo) && statSync(alvo).isDirectory()) {
      if (!caminho.endsWith('/')) {
        res.writeHead(301, { Location: caminho + '/' });
        res.end();
        return;
      }
      alvo = join(alvo, 'index.html');
    }
    if (existsSync(alvo)) enviar(200, alvo);
    else enviar(404, join(DIST, '404.html'));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const porta = Number(process.argv[2] || process.env.PORTA || 8104);
  criarServidor().listen(porta, '127.0.0.1', () =>
    console.log(`http://127.0.0.1:${porta}${base}/  (PID ${process.pid})`)
  );
}
