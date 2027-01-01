// Step 1: with the default configuration, no request leaves the origin and no page overflows on a phone.
import { step, goTo, newTab, ok } from './support.mjs';

const PATHS = [
  '/',
  '/caca-palavras/',
  '/caca-palavras/animais/',
  '/caca-palavras/flores/idosos/',
  '/cruzadinha/animais/',
  '/sudoku/facil/',
  '/labirinto/medio/',
  '/continhas/3-ano/',
  '/tabuada/do-7/',
  '/caligrafia/nome-da-crianca/',
  '/bingo/numeros/',
  '/alfabetizacao/ligue-palavra-e-figura/',
  '/jogar/',
  '/jogar/caca-palavras/',
  '/jogar/sudoku/',
  '/jogar/cruzadinha/',
  '/jogar/labirinto/',
  '/jogar/tabuada/',
  '/datas-comemorativas/',
  '/datas-comemorativas/pascoa/',
  '/atividades/1-ano/',
  '/atividades/para-idosos/',
  '/sobre/',
  '/contato/',
  '/privacidade/',
  '/termos/',
  '/404.html',
];

const overflows = page =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);

export async function mainPages(browser) {
  step('1. Main pages: no third-party request, no console/CSP error, no overflow on the phone');
  const context = await browser.createBrowserContext();
  const { page, external, errors } = await newTab(context);
  const overflowed = [];
  for (const c of PATHS) {
    await goTo(page, c);
    if (await overflows(page)) overflowed.push(c);
  }
  await page.setViewport({ width: 320, height: 640, isMobile: true, hasTouch: true });
  for (const c of ['/', '/caca-palavras/animais/', '/jogar/sudoku/', '/privacidade/']) {
    await goTo(page, c);
    if (await overflows(page)) overflowed.push(c + ' (320px)');
  }
  ok(
    external.length === 0,
    `no request outside the origin in ${PATHS.length} pages${external.length ? ': ' + external.slice(0, 3).join(', ') : ''}`
  );
  ok(
    errors.length === 0,
    `no console, script or CSP error${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`
  );
  ok(
    overflowed.length === 0,
    `no page overflows horizontally (390 px and 320 px)${overflowed.length ? ': ' + overflowed.join(', ') : ''}`
  );
  ok(
    !(await page.$('#cookies')) && !(await page.$('.ad-slot')) && !(await page.$('.support')),
    'no cookie notice, no ad slot and no Pix block in the default configuration'
  );
  const cookies = await context.cookies();
  ok(cookies.length === 0, 'no cookie written');
  await context.close();
}
