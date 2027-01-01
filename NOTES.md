# Project notes

Updated on 2026-12-31.

## Decisions

- **No backend, no database and no login** (security decision): the site is only static files. There is no server of ours to break into and no user data kept by us. No port or service was opened on any server.
- **State in the `#` of the address**: sheet code, options, word list and name for the handwriting stay after the `#`, which the browser does not send to the server. That is what allows sharing the same sheet without the typed text going through us. Whoever shares the link shares the text: the page warns about it.
- **Same logic in the build and in the browser**: the generators (`src/lib`) run in Node to write the sheet into the HTML (it appears without JavaScript) and in the browser to redraw it with other options.
- **HTML assembled as text with a single tested escaper** (`escapeHtml`, in `src/lib/text.js`), plus validation of every input in `src/lib/sanitize.js`, plus CSP as a second barrier. There is no `style=""` or embedded script on any page: the build fails if one appears.
- **Shared origin**: on `rcjrpaulo.github.io` all the project sites of the same owner share the `localStorage`. That is why all the keys start with `imprimeai:` and the "Apagar meus dados deste aparelho" (delete my data from this device) button removes only them. On a custom domain this sharing no longer exists.
- **Ads always non-personalized**: since the audience includes children, even with the acceptance the site requests non-personalized ads and marks treatment for a child audience; `ad_personalization` and `ad_user_data` always stay denied in Consent Mode.
- **BNCC (Brazil's national curriculum)**: the site does not claim alignment and does not quote skill codes, because none was checked in the official source. The indications "para o 1º ano" (for the 1st grade) etc. are our suggestions and the page says so.
- **Handwriting**: the cursive font is the regular Playwrite BR, with the dotting made by a pattern in SVG; the dotted print letter is Raleway Dots. The Playwrite BR Guides variant was evaluated and discarded (it brings the guide lines inside the font itself, which does not match the ruled lines drawn by the sheet).
- **Match word and figure** only uses words with a drawing of our own in `src/lib/figures.js` (46 SVG drawings made for the project). No third-party image.
- **Dependencies**: only for development and with an exact version: `puppeteer-core` 26.3.0 (e2e and pins), `c8` 9.1.0 (coverage; the 10+ line brings warnings in `npm audit`), `jsdom` 31.3.0 (screen tests) and the ones for lint, formatting and hooks (`eslint`, `prettier`, `husky`, `lint-staged` and support). The 24.x line of `puppeteer-core` was replaced because `npm audit` reported 5 high vulnerabilities in its dependencies. Nothing from third parties runs in the visitor's browser.
- **Affiliates**: format `{ "id": { "label", "url" } }`, only `https://`.
- **Code in English, site in Portuguese**: the first version had its code, its JSON keys and the keys stored on the device in Portuguese. `src/client/legacy-data.js` converts the stored data when it is read. Names that are part of a link or of a seed stayed in Portuguese.

## What GitHub Pages does not allow

- **Custom HTTP headers**: Pages ignores `dist/_headers`. The file is generated anyway for when the site moves to a hosting that reads it (Cloudflare Pages, Netlify). On Pages only the CSP and the referrer policy through `<meta>` are in effect.
- Through `<meta>` it is **not possible** to set `frame-ancestors`, `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy` or HSTS. Consequence: the site can be displayed inside a frame on another page. The risk is low (there is no login or sensitive action), but it exists. Pages already serves everything over HTTPS.
- **`robots.txt` and `security.txt`** are only read at the root of the domain. On a project site they are in `/imprime-ai/…` and the robots do not find them: register the sitemap directly in Search Console. On a custom domain the problem goes away.
- `security.txt` is only published because the workflow uses `include-hidden-files: true` (checked in the `action.yml` of `upload-pages-artifact` v5.0.1 on 2026-12-30).

## Sources consulted

- Typefaces (OFL 1.1): official Google Fonts repository, https://github.com/google/fonts, folders `ofl/playwritebr`, `ofl/ralewaydots` and `ofl/fredoka`, downloaded in December 2026. Licenses in `vendor/fonts/`.
- Versions of the actions (pinned commit): `git ls-remote` on the official `actions/*` repositories on 2026-12-30: checkout v7.0.1, setup-node v7.2.0, upload-pages-artifact v5.0.1, deploy-pages v5.0.1.
- External links of the Privacy Policy, answering 200 on 2026-12-30: https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement and https://www.gov.br/anpd/pt-br.

## Uncertain or not checked in an official source (review before promoting the site)

- **LGPD (the Brazilian data protection law)**: the articles quoted in the policy (7 I and IX, 14, 18 and §1, 33) were written from memory, without opening the text of Law 13.709/2018. The policy was not reviewed by a lawyer.
- **AdSense**: the `data-tag-for-child-directed-treatment` attribute, `requestNonPersonalizedAds` and the list of domains allowed in the CSP came from memory and were only tested with a fictitious account (the e2e checks that the requests only go out after the acceptance, not that the ad appears). With a real account it may be necessary to allow more domains in the CSP (`scripts/security.mjs`).
- **GA4**: the retention "até 14 meses" (up to 14 months) quoted in the policy is the maximum I know of for the tool; check it in the account.
- **GitHub Pages logs the IP of the visitors**: stated in the policy based on GitHub's privacy statement, not reread in this session.
- **Commemorative dates** written from memory: National Traffic Week (September 18 to 25), Indigenous Peoples' Day (April 19, Law 14.402/2022), Black Awareness Day (November 20) and the others in `content/dates.json`.
- **Word lists, clues and syllable division**: written and checked by the team and by the automatic validator, but without the review of a teacher. They deserve a human reading, especially the biblical, folklore, states and capitals and English themes.

## Open points

- Fill in `contactEmail` (the build warns while it is empty; without it the policy has no contact channel and there is no `security.txt`).
- Pins: only a sample was generated and looked at; run the complete `npm run pins` before uploading to Pinterest.
- Looks: on the word search and crossword sheets there is blank space left at the bottom; in the large-letter version, long compound words (such as AMOR-PERFEITO) break into two lines in the list.
- The e2e covers Chrome. Safari and Firefox were not tested, nor was printing on a real printer.
