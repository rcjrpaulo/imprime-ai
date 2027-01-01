# Architecture

The build writes the finished sheet into the HTML; the browser redraws the sheet with other options. Both use the same
code in `src/lib/`, so what the search engine reads, what is printed and what is played come from the same generator and
the same seed.

## Layers and direction of the dependencies

```
src/lib  ◄── src/client                       (browser)
   ▲
   ├──── scripts/pages ◄── scripts/site ◄── scripts/build.mjs
   │     (what to say)     (HTML)           (disk)
content/ ── scripts/validate.mjs ───────────────┘
```

The arrow points to what is imported. ESLint blocks `src/` importing `scripts/` and `src/lib` importing `src/client`.

- **`src/lib/<activity>.js`**: only the draw. Receives options and seed, returns data (`generateSudoku` → puzzle and solution).
- **`src/lib/drawing.js`**: data → HTML and SVG of the sheet.
- **`src/lib/activities/<activity>.js`**: joins the two. Every type has `defaults`, `controls`, `render` and, if there is a
  game, `generate`. `activities.js` is the registry and takes care of the parameters coming from the address.
- **`src/client/`**: `workshop.js` is the generator page; `game-common.js` has the clock, the streak of days and the sharing;
  each `game-*.js` calls `startGame({ game, defaults, ofTheDay, render })`; `legacy-data.js` converts what the first version
  of the site stored on the device.
- **`scripts/pages/`**: each function returns a list of pages (`path`, `title`, `description`, `activity`, `sections`…).
  It does not know the frame. `index.mjs` defines the order of the sitemap.
- **`scripts/site/page.mjs`**: turns that description into HTML, in four types: home, activity, game and text.

## Seed

`createRng(text)` is deterministic. Each generator includes in the seed everything that changes the result
(`caca:<seed>:13x13:medio:12`). The prefixes and values are in Portuguese and stay that way: they are part of the seed.
Refactoring a generator requires comparing the old and the new output with many seeds: swapping the order of two calls to
the draw breaks no rule of the game, but changes all the sheets already printed.

## Where to put new code

| Change | Place |
| --- | --- |
| Word theme | `content/themes/<slug>.json` |
| Type of activity | generator and drawing in `src/lib/`, assembly in `src/lib/activities/`, registration in `activities.js`, pages in `scripts/pages/` |
| Text page | `scripts/pages/institutional.mjs` |
| Online game | `src/client/game-<name>.js`, `GAMES` in `scripts/pages/common.mjs`, `GAME_FILES` in `scripts/site/page.mjs`, texts in `scripts/pages/play.mjs` |
| Rule about external input | `src/lib/sanitize.js` |

## Decisions

- **No bundler**: the modules go to `dist/assets/<digest>/` as they are. The digest is of the content of the files, and
  `_headers` allows a long cache where the hosting respects it. The cost is more requests on the first visit.
- **Sheet in the HTML**: it appears, prints and is indexed without JavaScript.
- **Coverage with c8**: the native coverage of `node:test` is still marked as experimental in Node 22.
- **CSP through `<meta>`**: it is less than an HTTP header, but it is what GitHub Pages allows.

## References

- [Node.js 22: test runner](https://nodejs.org/docs/latest-v22.x/api/test.html)
- [ESLint: configuration files](https://eslint.org/docs/latest/use/configure/configuration-files)
- [MDN: JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [web.dev: Core Web Vitals](https://web.dev/articles/vitals)
- [web.dev: strict CSP](https://web.dev/articles/strict-csp)
- [web.dev: automated accessibility testing](https://web.dev/learn/accessibility/test-automated)
- [GitHub: secure use of Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [Husky: how to use it](https://typicode.github.io/husky/how-to.html)
