// Common page (site.js): LGPD (nothing from third parties before the acceptance), "delete my data", streak and
// copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSite, ON } from './support/site.mjs';
import { open } from './support/browser.mjs';

const off = buildSite('privacidade-off');
const on = buildSite('privacidade-on', { config: ON });
const gaOnly = buildSite('privacidade-ga', { config: { ...ON, adsenseClient: '' } });
const adsOnly = buildSite('privacidade-ads', { config: { ...ON, ga4Id: '' } });
for (const s of [off, on, gaOnly, adsOnly]) assert.equal(s.code, 0, s.text);

const KEY = 'imprimeai:consent';
const choice = (ads, statistics) => ({ [KEY]: JSON.stringify({ v: 1, ads, statistics }) });
const GTAG = 'https://www.googletagmanager.com/gtag/js?id=G-ABCDE12345';
const ADS = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456';
const DENIED = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
};
const page = async (site = on, op = {}, path = '/') => (await open(site, path, op)).importModule('site.js');
const consented = pg =>
  [...pg.window.dataLayer]
    .map(x => [...x])
    .filter(x => x[0] === 'consent')
    .at(-1)[2];
const checked = pg => pg.$$('#cookies input').map(i => i.checked);

test('default configuration: no outside script, no dataLayer, nothing stored', async () => {
  const pg = await page(off);
  assert.deepEqual(pg.externalScripts(), []);
  assert.equal(pg.window.dataLayer, undefined);
  assert.equal(pg.window.localStorage.length, 0);
  assert.deepEqual(pg.requests, []);
});

test('first visit: asks, with everything denied, empty boxes and nothing from third parties', async () => {
  const pg = await page();
  assert.equal(pg.$('#cookies').hidden, false);
  assert.deepEqual(checked(pg), [false, false]);
  assert.deepEqual(pg.externalScripts(), []);
  assert.deepEqual(consented(pg), DENIED);
  assert.equal(pg.document.activeElement, pg.$('#cookies input'), 'the focus goes to the notice');
});

test('decline: one click, it is stored and does not ask again', async () => {
  const pg = await page();
  await pg.click('[data-decline]');
  assert.equal(pg.$('#cookies').hidden, true);
  assert.deepEqual(pg.stored(KEY), { v: 1, ads: false, statistics: false });
  assert.deepEqual(pg.externalScripts(), []);
  assert.deepEqual(consented(pg), DENIED);
  const back = await page(on, { stored: choice(false, false) });
  assert.equal(back.$('#cookies').hidden, true);
  assert.deepEqual(back.externalScripts(), []);
  assert.equal(back.$('.ad-slot').hidden, true);
});

test('accept everything: loads both only once, and the ads stay non-personalized', async () => {
  const pg = await page();
  await pg.click('[data-accept]');
  assert.deepEqual(pg.externalScripts(), [GTAG, ADS]);
  assert.deepEqual(consented(pg), { ...DENIED, ad_storage: 'granted', analytics_storage: 'granted' });
  assert.equal(pg.window.adsbygoogle.requestNonPersonalizedAds, 1);
  assert.equal(pg.window.adsbygoogle.length, pg.$$('.ad-slot ins').length);
  assert.equal(pg.$('.ad-slot').hidden, false);
  await pg.click('footer [data-preferences]');
  assert.deepEqual(checked(pg), [true, true], 'reopening shows the choice made');
  await pg.click('[data-accept]');
  assert.equal(pg.externalScripts().length, 2);
});

test('save only statistics: loads only Analytics, with an anonymized IP', async () => {
  const pg = await page();
  pg.$('[data-consent="statistics"]').checked = true;
  await pg.click('[data-save]');
  assert.deepEqual(pg.externalScripts(), [GTAG]);
  const config = [...pg.window.dataLayer].map(x => [...x]).find(x => x[0] === 'config');
  assert.deepEqual(config, [
    'config',
    'G-ABCDE12345',
    { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false },
  ]);
  assert.equal(pg.$('.ad-slot').hidden, true);
});

test('withdrawing the consent: deletes the Google cookies and reloads; the other cookies stay', async () => {
  for (const [before, selector] of [
    [choice(true, true), '[data-decline]'],
    [choice(false, true), '[data-decline]'],
    [choice(true, false), '[data-decline]'],
  ]) {
    const pg = await page(on, { stored: before, cookies: { _ga: '1', __gads: '2', other: '3' } });
    await pg.click('footer [data-preferences]');
    await pg.click(selector);
    assert.equal(pg.reloads, 1);
    assert.equal(pg.document.cookie, 'other=3');
    assert.deepEqual(pg.stored(KEY), { v: 1, ads: false, statistics: false });
  }
  const more = await page(on, { stored: choice(true, false) });
  await more.click('footer [data-preferences]');
  await more.click('[data-accept]');
  assert.equal(more.reloads, 0, 'widening the choice does not need a reload');
});

test('only one of the services configured: asks only about it', async () => {
  const ga = await page(gaOnly);
  assert.deepEqual(
    ga.$$('#cookies input').map(i => i.dataset.consent),
    ['statistics']
  );
  await ga.click('[data-save]');
  assert.deepEqual(ga.externalScripts(), []);
  await ga.click('footer [data-preferences]');
  await ga.click('[data-accept]');
  assert.deepEqual(ga.externalScripts(), [GTAG]);
  assert.equal(ga.stored(KEY).ads, false);
  const ads = await page(adsOnly);
  await ads.click('[data-save]');
  assert.deepEqual(ads.externalScripts(), []);
  await ads.click('footer [data-preferences]');
  await ads.click('[data-accept]');
  assert.deepEqual(ads.externalScripts(), [ADS]);
});

test('a tampered choice or blocked storage counts as "no choice"', async () => {
  for (const op of [
    { stored: { [KEY]: '{"v":1,"ads":"sim","statistics":true}' } },
    { stored: { [KEY]: '{{{' } },
    { noStorage: true },
  ]) {
    const pg = await page(on, op);
    assert.equal(pg.$('#cookies').hidden, false);
    assert.deepEqual(pg.externalScripts(), []);
    await pg.click('[data-decline]');
    assert.equal(pg.$('#cookies').hidden, true);
  }
});

test('a tampered identifier in the page configuration does not load a script', async () => {
  const adjust = h =>
    h.replace(
      '"adsense":"ca-pub-1234567890123456","ga4":"G-ABCDE12345"',
      '"adsense":"x&y=//mau.example","ga4":"G-1/../x"'
    );
  const pg = await page(on, { adjust, stored: choice(true, true) });
  assert.deepEqual(pg.externalScripts(), []);
  assert.equal(pg.window.dataLayer, undefined);
  const without = await page(on, {
    adjust: h => h.replace(/<script type="application\/json" id="site-config">.*?<\/script>/, ''),
  });
  assert.deepEqual(without.externalScripts(), []);
});

test('delete my data: only what belongs to this site, with the right count', async () => {
  const pg = await page(
    off,
    { stored: { 'imprimeai:answer-key': '0', 'cdz:progresso': '{}' }, cookies: { _gid: '1' } },
    '/privacidade/'
  );
  await pg.click('[data-delete-data]');
  assert.equal(pg.text('#delete-result'), 'Pronto: 1 item apagado deste aparelho.');
  assert.equal(
    pg.window.localStorage.getItem('cdz:progresso'),
    '{}',
    'another site at the same address is not affected'
  );
  assert.equal(pg.document.cookie, '');
  await pg.click('[data-delete-data]');
  assert.equal(pg.text('#delete-result'), 'Não havia nada guardado neste aparelho.');
  await pg.advance(5000);
  assert.equal(pg.reloads, 0);
});

test('delete my data with services on reloads; blocked or without a place for the answer does not break', async () => {
  const pg = await page(on, { stored: { 'imprimeai:a': '1', 'imprimeai:b': '2' } }, '/privacidade/');
  await pg.click('[data-delete-data]');
  assert.match(pg.text('#delete-result'), /2 itens apagados/);
  await pg.advance(1500);
  assert.equal(pg.reloads, 1);
  const blocked = await page(off, { noStorage: true }, '/privacidade/');
  await blocked.click('[data-delete-data]');
  assert.match(blocked.text('#delete-result'), /Não havia nada/);
  const noOutput = await page(
    off,
    { stored: { 'imprimeai:a': '1' }, adjust: h => h.replace(' aria-controls="delete-result"', '') },
    '/privacidade/'
  );
  await noOutput.click('[data-delete-data]');
  assert.equal(noOutput.window.localStorage.length, 0);
});

test('streak of the daily challenge on the home page: done today, to keep, lost and a strange game name', async () => {
  const streak = (last, days) => JSON.stringify({ last, days, best: days });
  const pg = await page(off, {
    now: '2026-12-30T10:00:00',
    stored: {
      'imprimeai:streak:sudoku': streak('2026-12-30', 3),
      'imprimeai:streak:labirinto': streak('2026-12-29', 1),
      'imprimeai:streak:cruzadinha': streak('2026-12-29', 2),
      'imprimeai:streak:tabuada': streak('2026-12-01', 9),
    },
    adjust: h =>
      h.replace(
        '</main>',
        '<i data-streak-game="../x">intacto</i><i data-streak-game="labirinto" id="maze"></i><i data-streak-game="cruzadinha" id="cross"></i><i data-streak-game="sudoku" id="sudoku"></i><i data-streak-game="tabuada" id="times">antes</i></main>'
      ),
  });
  assert.equal(pg.text('[data-streak-game="../x"]'), 'intacto');
  assert.equal(pg.text('#sudoku'), 'Feito hoje ✓ · 3 dias seguidos');
  assert.ok(pg.$('#sudoku').classList.contains('done'));
  assert.equal(pg.text('#maze'), 'Sequência de 1 dia: jogue hoje para manter');
  assert.equal(pg.text('#cross'), 'Sequência de 2 dias: jogue hoje para manter');
  assert.equal(pg.text('#times'), 'antes');
});

test('copying the Pix key: confirms when it copied and does not lie when the browser does not allow it', async () => {
  const pg = await page(on);
  await pg.click('[data-copy]');
  assert.deepEqual(pg.copied, ['contato@exemplo.com']);
  assert.equal(pg.text('[data-copy]'), 'Copiado!');
  const refused = await page(on, { copy: 'no' });
  await refused.click('[data-copy]');
  assert.equal(refused.text('[data-copy]'), 'Copiar chave Pix');
});
