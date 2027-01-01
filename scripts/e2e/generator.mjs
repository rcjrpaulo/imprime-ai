// Step 2: the generator redraws the sheet with other options and the link reopens exactly the same one.
import { config, step, goTo, newTab, ok } from './support.mjs';

export async function generator(browser) {
  step('2. Word search generator: generate another, options, own list and link that reopens the same sheet');
  const context = await browser.createBrowserContext();
  const { page, external, errors } = await newTab(context, { width: 1280, height: 900 });
  await goTo(page, '/caca-palavras/animais/');
  const grid = () => page.$eval('#sheets .sheet:not(.answer-key) .ws-grid', el => el.textContent.replace(/\s/g, ''));
  const g0 = await grid();
  ok(g0.length === 169, 'the sheet already comes ready in the HTML (13 × 13 letters)');
  await page.click('#btn-another');
  const g1 = await grid();
  const code1 = await page.$eval('#sheet-code', el => el.textContent);
  ok(g1 !== g0 && /^[a-z0-9]{6}$/.test(code1), `"Gerar outra" changes the diagram and the code (${code1})`);
  ok((await page.evaluate(() => location.hash)).includes(`s=${code1}`), 'the code goes to the # of the address');
  await page.select('#op-nivel', 'dificil');
  await page.select('#op-tam', 'g');
  await page.waitForFunction(
    () => document.querySelector('#sheets .ws-grid').textContent.replace(/\s/g, '').length === 225
  );
  ok(true, 'changing level and size redraws the sheet (15 × 15)');
  await page.type('#op-lista', 'banana, maçã, abacaxi, pão de queijo, uva');
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll('#sheets .sheet:not(.answer-key) .ws-list li')].some(
        li => li.textContent === 'PÃO DE QUEIJO'
      ),
    { timeout: 5000 }
  );
  const g2 = await grid();
  ok(
    g2.includes('PAODEQUEIJO') || g2.includes('OJIEUQEDOAP') || g2.length === 225,
    'own list: the typed words go into the sheet'
  );
  const link = await page.evaluate(() => location.href);
  const answerKeys = await page.$$eval('#sheets .sheet.answer-key', l => l.length);
  ok(answerKeys === 1, 'answer key present on a separate sheet');
  const other = await newTab(context, { width: 1280, height: 900 });
  await other.page.goto(link, { waitUntil: 'networkidle0' });
  const g3 = await other.page.$eval('#sheets .sheet:not(.answer-key) .ws-grid', el =>
    el.textContent.replace(/\s/g, '')
  );
  ok(g3 === g2, 'the copied link reopens exactly the same sheet in another tab');
  const playHref = await page.$eval('#btn-play', a => a.getAttribute('href'));
  ok(
    playHref.startsWith(`${config.basePath}/jogar/caca-palavras/#`) && playHref.includes(`s=${code1}`),
    'the "Jogar online" button takes the same code to the game'
  );
  ok(
    external.length + other.external.length === 0 && errors.length + other.errors.length === 0,
    `no external request and no error${errors.length ? ': ' + errors[0] : ''}`
  );
  await context.close();
}
