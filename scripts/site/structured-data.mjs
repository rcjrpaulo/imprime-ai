// Structured data (schema.org) of each type of page, in JSON-LD.
import { safeJson } from '../util.mjs';

const CONTEXT = { '@context': 'https://schema.org' };

function trail(pg, abs) {
  const items = [['Início', '/'], ...pg.breadcrumbs, [pg.h1, pg.path]];
  return {
    ...CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, c], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(c) })),
  };
}

const questions = pg => ({
  ...CONTEXT,
  '@type': 'FAQPage',
  mainEntity: pg.faq.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const printableSheet = (pg, canonical, abs, team) => ({
  ...CONTEXT,
  '@type': 'LearningResource',
  name: pg.h1,
  description: pg.description,
  url: canonical,
  inLanguage: 'pt-BR',
  learningResourceType: 'Atividade para imprimir',
  isAccessibleForFree: true,
  image: abs(`/og/${pg.og}.png`),
  author: team,
  publisher: team,
});

const onlineGame = (pg, canonical, team) => ({
  ...CONTEXT,
  '@type': 'WebApplication',
  name: pg.h1,
  description: pg.description,
  url: canonical,
  inLanguage: 'pt-BR',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Qualquer navegador moderno',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
  author: team,
});

export function structuredData(pg, canonical, { name, abs }) {
  const team = { '@type': 'Organization', name: `Equipe ${name}`, url: abs('/') };
  const list = [];
  if (pg.path === '/')
    list.push({
      ...CONTEXT,
      '@type': 'WebSite',
      name,
      url: abs('/'),
      inLanguage: 'pt-BR',
      description: pg.description,
      publisher: team,
    });
  if (pg.path === '/sobre/') list.push({ ...CONTEXT, ...team });
  if (pg.path !== '/' && !pg.noIndex) list.push(trail(pg, abs));
  if (pg.faq && pg.faq.length) list.push(questions(pg));
  if (pg.activity) list.push(printableSheet(pg, canonical, abs, team));
  if (pg.type === 'game') list.push(onlineGame(pg, canonical, team));
  return list.map(o => `<script type="application/ld+json">${safeJson(o)}</script>`).join('\n');
}
