# Imprime Aí: guide for agents

Static site that generates school activities and puzzles to print on A4 or play online: word search, crossword, sudoku,
maze, arithmetic, times tables, handwriting, bingo and literacy. The same generator runs in the build (the sheet already
comes in the HTML) and in the browser (generate another, play). There is no server, database or login. It is live at
https://rcjrpaulo.github.io/imprime-ai/. The name means roughly "Go ahead, print it".

The users are teachers, families and children. The worst defects are a sheet without a solution or with a wrong answer
key, an inappropriate word in the diagram, an old link that opens another sheet and data that leaves the device.

## Language

Code, comments, file names, docs and commits are in **English**, except `README.md`, which stays in Portuguese.
Everything the site's visitor reads is in **Brazilian Portuguese**: page text, labels, `aria-label`, messages, titles and
printed sheets. So is what is part of a published address: the URLs (`/caca-palavras/animais/`, `#conteudo`), and
therefore the activity names, the theme file names and the date keys; and the parameters of the links with their values
(`#s=…&nivel=facil&tam=m&tema=animais`), see `src/lib/activities.js`.

## What to read

| File | When to read it |
| --- | --- |
| `docs/agents/architecture.md` | Before creating or moving code |
| `docs/agents/testing.md` | Before writing or changing a test |
| `docs/agents/content.md` | Before touching `content/` or the texts of `scripts/pages/` |
| `docs/agents/skills/*.md` | Procedures to plan, implement, review, test and simplify (`/plan`, `/implement`…) |
| `README.md` (in Portuguese) | Site configuration, publishing, complete content format and pins |
| `NOTES.md` | Decisions, limits of GitHub Pages and what has not been checked yet |

## Absolute constraints

1. **The same seed always generates the same sheet.** The code is printed in the footer and is in the link people keep.
   Changing the order or the number of draws of `createRng()`, or the text of a seed, breaks all the old links.
2. **`src/lib/` is pure**: no `node:`, no `document`, no `Math.random` outside `newSeed()`. ESLint blocks the first two.
3. **Nothing the person types leaves the device.** It stays after the `#` of the address, which the browser does not send.
   The games only fetch `/data/*.json` from the site itself, through `fetchJson()`.
4. **External input goes through `src/lib/sanitize.js`** (address, localStorage, data) and text only becomes HTML with `escapeHtml()`.
5. **No script, style or `on…=` embedded in the HTML.** The CSP blocks it and the build stops (`htmlProblems`).
6. **Ads and statistics only with a configured ID and after the acceptance**, always non-personalized: the audience includes children.
7. **localStorage keys start with `imprimeai:`** (the `github.io` origin is shared with other projects). People already
   have data stored: renaming a key or a field requires a migration in `src/client/legacy-data.js`, with a test.
8. **A published URL does not change**, and the site does not claim alignment with the BNCC, Brazil's national curriculum
   (no code was checked).
9. **No production dependency.** A new tool goes into `devDependencies`, with an exact version.

## Stack

Node 22, ES modules, JavaScript without a framework or a bundler: the browser receives the files of `src/` as they are.
Tests with `node:test`, coverage with c8, screens with jsdom, end to end with puppeteer-core and the installed Chrome.
ESLint (flat config), Prettier, Husky and lint-staged.

## Structure

```
content/              themes, dates and word bank (validated JSON)
src/lib/              generators, drawing of the sheets, input validation
src/lib/activities/   options and assembly of each type of sheet
src/client/           scripts of the pages: generator, games, privacy
src/css/              single style sheet: screen, A4 printing, light/dark
scripts/pages/        description of the pages: texts, addresses, parameters
scripts/site/         description -> HTML: frame, blocks, structured data, support files
scripts/              build, validate, check, server, e2e, pins
tests/                tests and support/ (built site and fake browser)
```

## Commands

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm run validate      # checks content/
npm test              # all the tests
npm run coverage      # tests with a minimum coverage of 99%
npm run build         # generates dist/ (BUILD_DATE=YYYY-MM-DD fixes the date)
npm run check         # links, titles, descriptions and sitemap of dist/
npm run e2e           # real Chrome, after the build; does not run in CI
```

## Lint, formatting and hooks

- Limits: 400 lines per file, 80 per function, complexity 15. The only slack is the function size in `scripts/pages/`,
  where each function is a list of pages with their texts.
- Prettier does not touch `content/`, `vendor/`, Markdown or HTML (`.prettierignore`).
- `commit-msg` requires Conventional Commits; `pre-commit` only fixes the changed files; `pre-push` runs lint and coverage.

## Git and publishing

- Branch from `main` and open a PR; `ci.yml` checks it. A push to `main` publishes to GitHub Pages (`deploy.yml`).
- The deploy also runs every day: the date pages show the next occurrence.
- Messages in English, explaining why. `git config blame.ignoreRevsFile .git-blame-ignore-revs` leaves the formatting
  commit out of the blame.

## Security

- The CSP comes from `scripts/security.mjs`, through `<meta>`, because GitHub Pages does not accept custom headers.
- `site.config.json` is validated in the build. It is public: do not keep secrets in it.
- The deploy stops if `npm audit` finds a high vulnerability, except in the scheduled publication, where it is only a
  warning. Actions are pinned to the commit SHA.

## Definition of Done

- [ ] `npm run lint`, `format:check`, `validate`, `coverage`, `build` and `check` pass
- [ ] Touched a generator: the same seed still gives the same sheet, and there is a test of the property (single solution, word fits…)
- [ ] Touched `src/client/`, the CSS or the CSP: `npm run e2e` passes
- [ ] Refactoring: HTML of `dist/` equal to the previous one with the same `BUILD_DATE`, except the digest in `/assets/<digest>/`
- [ ] `README.md`, `NOTES.md` and `docs/agents/` are still true
