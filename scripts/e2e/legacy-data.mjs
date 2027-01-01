// Step 8: what the first version of the site stored (keys and fields in Portuguese) keeps working.
import { localDate } from '../../src/lib/rng.js';
import { step, goTo, newTab, ok } from './support.mjs';

export async function firstVersionData(browser) {
  step('8. Data stored by the first version of the site (keys in Portuguese)');
  const context = await browser.createBrowserContext();
  const { page, external, errors } = await newTab(context);
  await goTo(page, '/termos/');
  await page.evaluate(today => {
    localStorage.setItem('imprimeai:sequencia:sudoku', JSON.stringify({ ultimo: today, dias: 3, melhor: 8 }));
    localStorage.setItem('imprimeai:gabarito', '0');
    localStorage.setItem('imprimeai:tabuada:recorde:7', '7.9');
  }, localDate());
  await goTo(page, '/jogar/');
  const streak = await page.$eval('[data-streak-game="sudoku"]', el => el.textContent);
  ok(streak === 'Feito hoje ✓ · 3 dias seguidos', `the streak continues (${streak})`);
  await goTo(page, '/caca-palavras/animais/');
  ok(!(await page.$eval('#with-answer-key', el => el.checked)), 'the choice of not printing the answer key is kept');
  const stored = await page.evaluate(() => ({
    streak: localStorage.getItem('imprimeai:streak:sudoku'),
    answerKey: localStorage.getItem('imprimeai:answer-key'),
    old: ['sequencia:sudoku', 'gabarito'].filter(k => localStorage.getItem(`imprimeai:${k}`) !== null).length,
  }));
  ok(
    JSON.parse(stored.streak).best === 8 && stored.answerKey === '0' && stored.old === 0,
    'the data moved to the new keys and the old ones are gone'
  );
  await goTo(page, '/privacidade/');
  await page.tap('[data-delete-data]');
  ok(
    (await page.evaluate(() => Object.keys(localStorage).length)) === 0,
    '"Apagar meus dados" also removes an old key that was not read yet'
  );
  ok(external.length === 0 && errors.length === 0, 'no external request and no error');
  await context.close();
}
