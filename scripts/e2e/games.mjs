// Step 4: each game is played to the end, at the screen size of a phone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACTIVITIES } from '../../src/lib/activities.js';
import { wordCells } from '../../src/lib/word-search.js';
import { localDate, dailySeed } from '../../src/lib/rng.js';
import { DIST, step, goTo, newTab, ok, OUTPUT } from './support.mjs';

const readTheme = () => JSON.parse(readFileSync(join(DIST, 'data/theme/animais.json'), 'utf8'));
const endVisible = page =>
  page
    .waitForFunction(
      () => {
        const f = document.getElementById('end');
        return f && !f.hidden && f.dataset.finished === '1';
      },
      { timeout: 8000 }
    )
    .then(
      () => true,
      () => false
    );

/** Word search: taps the first and the last letter of each word. */
async function wordSearch(page, theme) {
  await goTo(page, '/jogar/caca-palavras/#s=e2e1&tema=animais&nivel=dificil&tam=m');
  await page.waitForSelector('.wsg-grid button');
  const { game } = ACTIVITIES['caca-palavras'].generate(
    { ...ACTIVITIES['caca-palavras'].defaults, s: 'e2e1', nivel: 'dificil', tam: 'm' },
    { theme }
  );
  const onScreen = await page.$$eval('.wsg-grid button', bs => bs.map(b => b.textContent).join(''));
  ok(
    onScreen === game.grid.map(l => l.join('')).join(''),
    'word search: the diagram on the screen is the same one the seed generates outside the browser'
  );
  for (const word of game.words) {
    const cell = wordCells(word);
    for (const [l, c] of [cell[0], cell[cell.length - 1]])
      await page.tap(`.wsg-grid button[data-l="${l}"][data-c="${c}"]`);
  }
  const found = await page.$$eval('.wsg-list li.found', l => l.length);
  ok(
    found === game.words.length && (await endVisible(page)),
    `word search: ${found} of ${game.words.length} words marked and end screen shown`
  );
  await page.screenshot({ path: join(OUTPUT, 'game-word-search.png'), fullPage: true });
}

/** Sudoku: daily challenge, to the end, checking the streak of days. */
async function sudoku(page) {
  await goTo(page, '/jogar/sudoku/');
  await page.waitForSelector('.sdg-grid button');
  const today = localDate();
  const weekday = new Date(`${today}T12:00:00`).getDay();
  const levelOfTheDay = weekday === 0 || weekday === 6 ? 'dificil' : weekday <= 2 ? 'facil' : 'medio';
  const [sudoku] = ACTIVITIES.sudoku.generate({
    s: dailySeed(today, 'sudoku'),
    tam: '9',
    nivel: levelOfTheDay,
    q: '1',
  });
  const given = await page.$$eval('.sdg-grid button', bs => bs.map(b => Number(b.textContent) || 0));
  ok(
    given.join('') === sudoku.puzzle.join(''),
    `sudoku of the day (${levelOfTheDay}): the puzzle on the screen matches the generator`
  );
  await page.screenshot({ path: join(OUTPUT, 'game-sudoku-start.png'), fullPage: true });
  // a wrong number first, to see the conflict highlight
  const empty = sudoku.puzzle.findIndex(v => !v);
  const row = Math.floor(empty / 9),
    repeated = sudoku.puzzle.slice(row * 9, row * 9 + 9).find(v => v);
  await page.tap(`.sdg-grid button[data-i="${empty}"]`);
  await page.tap(`.keypad button[data-v="${repeated}"]`);
  ok(
    (await page.$$eval('.sdg-grid button.conflict', l => l.length)) >= 2,
    'sudoku: a number repeated in the row is highlighted'
  );
  for (let i = 0; i < 81; i++) {
    if (sudoku.puzzle[i]) continue;
    await page.tap(`.sdg-grid button[data-i="${i}"]`);
    await page.tap(`.keypad button[data-v="${sudoku.solution[i]}"]`);
  }
  const sudokuEnd = await endVisible(page);
  const streak = await page.evaluate(() => JSON.parse(localStorage.getItem('imprimeai:streak:sudoku')));
  ok(
    sudokuEnd && streak && streak.days === 1 && streak.last === today,
    'sudoku: solved to the end; streak of the daily challenge = 1 day, stored on the device'
  );
  await page.screenshot({ path: join(OUTPUT, 'game-sudoku-end.png'), fullPage: true });
  await goTo(page, '/jogar/');
  ok(
    (await page.$eval('[data-streak-game="sudoku"]', el => el.textContent)).startsWith('Feito hoje'),
    'the games page shows "Feito hoje" for the sudoku'
  );
}

/** Crossword: types all the letters. */
async function crossword(page, theme) {
  await goTo(page, '/jogar/cruzadinha/#s=e2e3&tema=animais&q=8');
  await page.waitForSelector('.cwg-cell input');
  const { crossword } = ACTIVITIES.cruzadinha.generate(
    { ...ACTIVITIES.cruzadinha.defaults, s: 'e2e3', q: '8' },
    { theme }
  );
  await page.evaluate(squares => {
    for (const el of document.querySelectorAll('.cwg-cell')) {
      const [l, c] = el.dataset.k.split(',').map(Number);
      const input = el.querySelector('input');
      input.value = squares[l][c].letter;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, crossword.squares);
  ok(
    await endVisible(page),
    `crossword: ${crossword.across.length + crossword.down.length} words filled in and end screen shown`
  );
}

/** Maze: follows the solution with the keyboard. */
async function maze(page) {
  await goTo(page, '/jogar/labirinto/#s=e2e4&nivel=facil');
  await page.waitForSelector('.mzg svg');
  const { maze } = ACTIVITIES.labirinto.generate({ s: 'e2e4', nivel: 'facil' });
  await page.focus('.mzg svg').catch(() => {});
  for (let i = 1; i < maze.solution.length; i++) {
    const [l0, c0] = maze.solution[i - 1],
      [l1, c1] = maze.solution[i];
    await page.keyboard.press(l1 > l0 ? 'ArrowDown' : l1 < l0 ? 'ArrowUp' : c1 > c0 ? 'ArrowRight' : 'ArrowLeft');
  }
  ok(await endVisible(page), `maze: ball taken to the exit in ${maze.solution.length - 1} steps`);
  await page.screenshot({ path: join(OUTPUT, 'game-maze.png'), fullPage: true });
}

/** Times tables: answers the 20 questions with the on-screen keypad. */
async function timesTable(page) {
  await goTo(page, '/jogar/tabuada/#s=e2e5&tab=7');
  await page.waitForSelector('#ttg-sum');
  let answered = 0;
  for (let i = 0; i < 20; i++) {
    await page.waitForFunction(
      n =>
        /×/.test(document.getElementById('ttg-sum').textContent) &&
        document.getElementById('ttg-answer').textContent === '' &&
        document.getElementById('g-info').textContent.startsWith(`Pergunta ${n} `),
      { timeout: 5000 },
      i + 1
    );
    const [a, b] = (await page.$eval('#ttg-sum', el => el.textContent)).split('×').map(x => Number(x.trim()));
    for (const d of String(a * b)) await page.tap(`.ttg .keypad button[data-v="${d}"]`);
    answered++;
  }
  ok(
    (await endVisible(page)) && answered === 20 && /20 de 20/.test(await page.$eval('#end-text', el => el.textContent)),
    'times table drill: 20 of 20 right answers and time recorded'
  );
  await page.screenshot({ path: join(OUTPUT, 'game-times-tables.png'), fullPage: true });
}

export async function gamesToTheEnd(browser) {
  step('4. Online games played to the end (phone, 390 × 844)');
  const context = await browser.createBrowserContext();
  const { page, external, errors } = await newTab(context);
  const theme = readTheme();
  await wordSearch(page, theme);
  await sudoku(page);
  await crossword(page, theme);
  await maze(page);
  await timesTable(page);
  ok(
    external.length === 0 && errors.length === 0,
    `games: no external request and no error${errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''}`
  );
  await context.close();
}
