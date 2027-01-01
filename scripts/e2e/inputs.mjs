// Step 3: what arrives tampered with through the address or the localStorage becomes neither HTML nor code.
import { BASE, step, goTo, newTab, ok, xssFired } from './support.mjs';

const X = '<img src=x onerror=window.__xss=1>';
const S = '"><script>window.__xss=1</script>';
const ATTACKS = [
  `/caca-palavras/#s=${encodeURIComponent(S)}&titulo=${encodeURIComponent(X)}&lista=${encodeURIComponent([X + 'a', S + 'b', '<svg onload=window.__xss=1>c', 'javascript:window.__xss=1', X + 'e'].join(','))}&nivel=${encodeURIComponent(X)}`,
  `/cruzadinha/#s=abc&titulo=${encodeURIComponent(S)}&lista=${encodeURIComponent(['casa = ' + X, 'bola = ' + S, 'dado = <a href="javascript:window.__xss=1">clique</a>', 'pato = </textarea>' + X, 'gato = ok'].join('\n'))}`,
  `/caligrafia/#texto=${encodeURIComponent(X + '\n' + S + '\n</text></svg>' + X)}&titulo=${encodeURIComponent(X)}&estilo=${encodeURIComponent(S)}`,
  `/bingo/#tipo=palavras&lista=${encodeURIComponent(Array.from({ length: 13 }, (_, i) => X + i).join(','))}&titulo=${encodeURIComponent(S)}`,
  `/sudoku/#__proto__[polluted]=1&constructor[prototype][polluted]=1&__proto__=x&s=${encodeURIComponent(X)}&q=${encodeURIComponent(S)}`,
  `/jogar/caca-palavras/#s=abc&tema=${encodeURIComponent('../../../' + X)}&lista=${encodeURIComponent([X + 'a', S + 'b', X + 'c', X + 'd', 'final'].join(','))}`,
  `/jogar/cruzadinha/#s=abc&lista=${encodeURIComponent(['casa = ' + X, 'bola = ' + S, 'dado = ' + X, 'pato = ' + X].join('\n'))}`,
  `/jogar/cruzadinha/#s=abc&tema=${encodeURIComponent('https://evil.test/x')}`,
  `/jogar/sudoku/#s=${encodeURIComponent(X)}&tam=${encodeURIComponent(S)}&nivel=__proto__`,
  `/jogar/tabuada/#s=abc&tab=${encodeURIComponent(X)}`,
  `/jogar/labirinto/#s=abc&nivel=${encodeURIComponent(S)}`,
];

async function throughAddressBar(page, external) {
  const fired = [];
  for (const a of ATTACKS) {
    await page.goto('about:blank');
    await page.goto(BASE + a, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 500)); // delayed redraw time
    if (await xssFired(page)) fired.push(a.slice(0, 60));
  }
  ok(
    fired.length === 0,
    `${ATTACKS.length} addresses with payloads (<img onerror>, <script>, javascript:, __proto__, ../) neither run nor inject anything${fired.length ? ': ' + fired.join(' ; ') : ''}`
  );
  await goTo(page, `/caca-palavras/#titulo=${encodeURIComponent(X)}`);
  const title = await page.$eval('#sheets .sh-title', el => el.textContent);
  ok(title === X.slice(0, 60), 'the payload appears as plain text in the sheet title');
  ok(external.length === 0, `payloads generate no external request${external.length ? ': ' + external[0] : ''}`);
}

async function throughStorage(page) {
  await goTo(page, '/jogar/');
  await page.evaluate(x => {
    localStorage.setItem('imprimeai:streak:sudoku', JSON.stringify({ last: x, days: x, best: x }));
    localStorage.setItem(
      'imprimeai:streak:caca-palavras',
      `{"__proto__":{"polluted":1},"last":"${new Date().toISOString().slice(0, 4)}-01-01","days":"${x.replace(/"/g, '')}"}`
    );
    localStorage.setItem('imprimeai:streak:labirinto', x);
    localStorage.setItem('imprimeai:tabuada:record:2,3,4,5,6,7,8,9', JSON.stringify(x));
    localStorage.setItem('imprimeai:answer-key', x);
    localStorage.setItem('imprimeai:consent', x);
    localStorage.setItem('imprimeai:sudoku:abc:9:facil', JSON.stringify(Array(81).fill(x)));
  }, X);
  const bad = [];
  for (const c of [
    '/',
    '/jogar/',
    '/jogar/sudoku/#s=abc&tam=9&nivel=facil',
    '/jogar/caca-palavras/',
    '/jogar/labirinto/',
    '/jogar/tabuada/',
    '/caca-palavras/animais/',
  ]) {
    await page.goto('about:blank');
    await page.goto(BASE + c, { waitUntil: 'networkidle0' });
    if (await xssFired(page)) bad.push(c);
  }
  ok(
    bad.length === 0,
    `tampered localStorage is ignored without running anything${bad.length ? ': ' + bad.join(', ') : ''}`
  );
}

export async function maliciousInput(browser) {
  step('3. Malicious input in the address and in the localStorage');
  const context = await browser.createBrowserContext();
  const { page, external, errors } = await newTab(context, { width: 1280, height: 900 });
  await throughAddressBar(page, external);
  await throughStorage(page);
  ok(
    errors.length === 0,
    `no script error with tampered input${errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''}`
  );
  await context.close();
}
