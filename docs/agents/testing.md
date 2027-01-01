# Tests

| Level | Where | What it proves |
| --- | --- | --- |
| Generator | `word-search`, `crossword`, `sudoku`, `maze`, `arithmetic`, `bingo-literacy`, `rng`, `dates` | properties: single solution, a word appears once, right sums, same seed = same sheet |
| Fixed seeds | `seeds.test.js` | the draw of known seeds is the same one as in the sheets already printed |
| Sheet | `activities.test.js` | options, titles, answer key and parameters coming from the address |
| Page | `workshop.test.js`, `games.test.js`, `privacy.test.js` | pages of the build opened in jsdom, played to the end |
| Stored data | `legacy-data.test.js` | what the first version of the site stored on the device is still read |
| Generated site | `site.test.js` | build, validator and check through the command line, including content that is wrong on purpose |
| Security | `security.test.js` | malicious input, CSP, configuration, forbidden HTML |
| End to end | `npm run e2e` | real Chrome: nothing leaves the origin, games, A4 PDF, consent |

```bash
npm test                             # everything
node --test tests/sudoku.test.js     # one file
npm run coverage                     # report in the terminal
```

## Conventions

- Plain `test()`, without `describe`. The name states the rule and the case.
- A generator is tested by **property over several seeds**, not by comparing with a copied output.
- `buildSite(name, { config, content })`, from `tests/support/site.mjs`, builds the site in a folder of its own in
  `tests/.tmp/`. `content` replaces files to prove that the error is refused.
- `open(site, path, options)`, from `tests/support/browser.mjs`, opens the page in jsdom with a fake clock: time only moves
  with `pg.advance(ms)`. The network only knows the files of the built site.
- Each page opened imports new copies of the modules of `src/client` (the hook adds `?tab=N`).
- What the visitor reads is checked with the Portuguese text, exactly as it appears.

## Coverage

Minimum of 99% in lines, functions, statements and branches (`.c8rc.json`), counting files that no test loads. The e2e, the
local server and the screenshots are left out, because they depend on Chrome.

Coverage shows what ran, not what was checked. When changing a rule, break it on purpose and see a test fail.
