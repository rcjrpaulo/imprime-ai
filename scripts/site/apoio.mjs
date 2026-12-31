// Arquivos que acompanham as páginas: dados dos jogos, imagens, manifesto, sitemap, robots e cabeçalhos.
// Cada função recebe `escrever(caminho, conteudo)`: quem conhece a pasta de saída é o build.
import { esc } from '../util.mjs';
import { imagemOg, icone } from '../png.mjs';
import { arquivoHeaders, securityTxt } from '../seguranca.mjs';
import { dataLocal } from '../../src/lib/rng.js';
import { LOGO } from './moldura.mjs';
import { temaPublico } from './pagina.mjs';

// Imagem de compartilhamento por tipo de atividade: [destaque, cor, rodapé]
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

const ICONES = [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icone-192.png', 192],
  ['icone-512.png', 512],
];

/** Temas que os jogos online buscam depois que a página abre. */
export function escreverDadosDosJogos({ temas }, escrever) {
  const slugs = Object.keys(temas);
  escrever(
    'dados/temas.json',
    JSON.stringify(slugs.map(slug => ({ slug, titulo: temas[slug].titulo, dicas: !!temas[slug].dicas })))
  );
  for (const slug of slugs) escrever(`dados/tema/${slug}.json`, JSON.stringify(temaPublico(temas, slug)));
}

export function escreverImagens(paginas, escrever) {
  for (const [chave, [destaque, cor, rodape]] of Object.entries(OGS))
    escrever(`og/${chave}.png`, imagemOg({ destaque, cor, rodape }));
  for (const pg of paginas) if (!OGS[pg.og]) throw new Error(`${pg.caminho}: imagem og desconhecida "${pg.og}"`);
  escrever(
    'favicon.svg',
    LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '')
  );
  for (const [nome, tamanho] of ICONES) escrever(nome, icone(tamanho));
}

const manifesto = ({ config, u }, descricao) => ({
  name: `${config.nome}: atividades para imprimir`,
  short_name: config.nome,
  lang: 'pt-BR',
  description: descricao,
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

export function escreverParaRobos({ config, u, abs, hoje }, paginas, indexaveis, escrever) {
  escrever('manifest.webmanifest', JSON.stringify(manifesto({ config, u }, paginas[0].descricao), null, 1));
  const urls = indexaveis.map(p => `<url><loc>${esc(abs(p.caminho))}</loc><lastmod>${dataLocal(hoje)}</lastmod></url>`);
  escrever(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  );
  escrever('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
  escrever('_headers', arquivoHeaders(config));
  escrever('.nojekyll', '');
  const contato = securityTxt(config, hoje);
  if (contato) escrever('.well-known/security.txt', contato);
}
