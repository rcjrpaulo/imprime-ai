// Dados estruturados (schema.org) de cada tipo de página, em JSON-LD.
import { jsonSeguro } from '../util.mjs';

const CONTEXTO = { '@context': 'https://schema.org' };

function trilha(pg, abs) {
  const itens = [['Início', '/'], ...pg.migalhas, [pg.h1, pg.caminho]];
  return {
    ...CONTEXTO,
    '@type': 'BreadcrumbList',
    itemListElement: itens.map(([name, c], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(c) })),
  };
}

const perguntas = pg => ({
  ...CONTEXTO,
  '@type': 'FAQPage',
  mainEntity: pg.faq.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const folhaParaImprimir = (pg, canonical, abs, equipe) => ({
  ...CONTEXTO,
  '@type': 'LearningResource',
  name: pg.h1,
  description: pg.descricao,
  url: canonical,
  inLanguage: 'pt-BR',
  learningResourceType: 'Atividade para imprimir',
  isAccessibleForFree: true,
  image: abs(`/og/${pg.og}.png`),
  author: equipe,
  publisher: equipe,
});

const jogoOnline = (pg, canonical, equipe) => ({
  ...CONTEXTO,
  '@type': 'WebApplication',
  name: pg.h1,
  description: pg.descricao,
  url: canonical,
  inLanguage: 'pt-BR',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Qualquer navegador moderno',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
  author: equipe,
});

export function estruturados(pg, canonical, { nome, abs }) {
  const equipe = { '@type': 'Organization', name: `Equipe ${nome}`, url: abs('/') };
  const lista = [];
  if (pg.caminho === '/')
    lista.push({
      ...CONTEXTO,
      '@type': 'WebSite',
      name: nome,
      url: abs('/'),
      inLanguage: 'pt-BR',
      description: pg.descricao,
      publisher: equipe,
    });
  if (pg.caminho === '/sobre/') lista.push({ ...CONTEXTO, ...equipe });
  if (pg.caminho !== '/' && !pg.semIndice) lista.push(trilha(pg, abs));
  if (pg.faq && pg.faq.length) lista.push(perguntas(pg));
  if (pg.atividade) lista.push(folhaParaImprimir(pg, canonical, abs, equipe));
  if (pg.tipo === 'jogo') lista.push(jogoOnline(pg, canonical, equipe));
  return lista.map(o => `<script type="application/ld+json">${jsonSeguro(o)}</script>`).join('\n');
}
