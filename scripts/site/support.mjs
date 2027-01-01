// Files that go along with the pages: game data, images, manifest, sitemap, robots and headers.
// Each function receives `write(path, content)`: the build is the one that knows the output folder.
import { esc } from '../util.mjs';
import { ogImage, icon } from '../png.mjs';
import { headersFile, securityTxt } from '../security.mjs';
import { localDate } from '../../src/lib/rng.js';
import { LOGO } from './frame.mjs';
import { publicTheme } from './page.mjs';

// Sharing image by type of activity: [highlight, color, footer]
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

const ICONS = [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icone-192.png', 192],
  ['icone-512.png', 512],
];

/** Themes that the online games fetch after the page opens. */
export function writeGameData({ themes }, write) {
  const slugs = Object.keys(themes);
  write(
    'data/themes.json',
    JSON.stringify(slugs.map(slug => ({ slug, title: themes[slug].title, clues: !!themes[slug].clues })))
  );
  for (const slug of slugs) write(`data/theme/${slug}.json`, JSON.stringify(publicTheme(themes, slug)));
}

export function writeImages(pages, write) {
  for (const [key, [highlight, color, footer]] of Object.entries(OGS))
    write(`og/${key}.png`, ogImage({ highlight, color, footer }));
  for (const pg of pages) if (!OGS[pg.og]) throw new Error(`${pg.path}: unknown og image "${pg.og}"`);
  write(
    'favicon.svg',
    LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '')
  );
  for (const [name, size] of ICONS) write(name, icon(size));
}

const manifest = ({ config, u }, description) => ({
  name: `${config.name}: atividades para imprimir`,
  short_name: config.name,
  lang: 'pt-BR',
  description,
  start_url: u('/'),
  scope: u('/'),
  display: 'minimal-ui',
  background_color: '#fbf6ec',
  theme_color: '#e4572e',
  icons: [
    { src: u('/icone-192.png'), sizes: '192x192', type: 'image/png' },
    { src: u('/icone-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
});

export function writeForRobots({ config, u, abs, today }, pages, indexable, write) {
  write('manifest.webmanifest', JSON.stringify(manifest({ config, u }, pages[0].description), null, 1));
  const urls = indexable.map(p => `<url><loc>${esc(abs(p.path))}</loc><lastmod>${localDate(today)}</lastmod></url>`);
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  );
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
  write('_headers', headersFile(config));
  write('.nojekyll', '');
  const contact = securityTxt(config, today);
  if (contact) write('.well-known/security.txt', contact);
}
