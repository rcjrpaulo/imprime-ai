// Step 5: the sheet and the answer key come out on separate A4 pages.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { step, goTo, newTab, ok, OUTPUT } from './support.mjs';

export async function print(browser) {
  step('5. Printing to PDF (A4)');
  const context = await browser.createBrowserContext();
  const { page } = await newTab(context, { width: 1280, height: 900 });
  const pdfPages = buf =>
    (
      Buffer.from(buf)
        .toString('latin1')
        .match(/\/Type\s*\/Page(?![s\w])/g) || []
    ).length;
  const cases = [
    ['/caca-palavras/animais/', 2],
    ['/cruzadinha/animais/', 2],
    ['/continhas/3-ano/', 2],
    ['/caligrafia/letra-a/', 1],
    ['/bingo/numeros/', 3],
    ['/tabuada/tabela-completa/', 1],
    ['/labirinto/dificil/', 2],
  ];
  for (const [path, expected] of cases) {
    await goTo(page, path);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    writeFileSync(join(OUTPUT, `print${path.replace(/\//g, '-')}.pdf`), pdf);
    const n = pdfPages(pdf);
    const a4 = /\/MediaBox\s*\[\s*0\s+0\s+59[45](\.\d+)?\s+84[12](\.\d+)?\s*\]/.test(
      Buffer.from(pdf).toString('latin1')
    );
    ok(n === expected && a4, `${path}: PDF with ${n} A4 page(s) (expected ${expected})`);
  }
  await goTo(page, '/caca-palavras/animais/');
  await page.click('#with-answer-key');
  const withoutAnswerKey = pdfPages(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
  ok(
    withoutAnswerKey === 1,
    `unchecking the answer key, the PDF has ${withoutAnswerKey} page (expected 1), without a blank page`
  );
  await context.close();
}
