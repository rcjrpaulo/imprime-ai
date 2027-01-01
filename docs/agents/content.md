# Content

The complete format is in `README.md` (in Portuguese, section "Conteúdo: como ampliar"). `npm run validate` checks it, and
the build stops if there is an error.

## Data (`content/`)

The keys are in English and the values the visitor reads are in Portuguese.

- `themes/<slug>.json`: the file name becomes the URL. Do not rename a published theme.
- **Changing, removing or reordering words of a theme changes its sheets**, including those of links already shared. Prefer
  a new theme to touching the list of an old one; correct Portuguese mistakes anyway.
- Words in UPPERCASE and with accents; the diagram strips accents, spaces and hyphens. The Ç stays.
- A clue does not contain the answer and does not end with a period.
- `dates.json`: the rule (`fixed`, `easter`, `sunday`) calculates the next occurrence on the day of the build.
- `literacy.json`: the syllables together form the word; `figure` must exist in `src/lib/figures.js`.

## Texts (`scripts/pages/`)

- Title and address do not repeat (the build stops); the description is checked by `npm run check`.
- Broad audience: short sentences, without promising a pedagogical or therapeutic result. The school year is a suggestion,
  and the page says so.
- Only drawings made for the project. A new font requires an open license, with its text in `vendor/fonts/`.

## Printing

The sheet is A4 in `src/css/site.css`. Changed the size of something on the sheet: check the e2e PDF in `.tmp/e2e/`, with
and without the answer key.
