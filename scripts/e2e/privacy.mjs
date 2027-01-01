// Steps 6 and 7: deleting the device's data and consent in a copy of the site with AdSense and GA4 on.
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tempFolder } from '../browser.mjs';
import { createSiteServer } from '../server.mjs';
import { config, step, goTo, newTab, ok, ROOT, OUTPUT } from './support.mjs';

export async function deleteData(browser) {
  step('6. Privacy: "Apagar meus dados deste aparelho"');
  const context = await browser.createBrowserContext();
  const { page, external } = await newTab(context);
  await goTo(page, '/privacidade/');
  await page.evaluate(() => {
    localStorage.setItem('imprimeai:streak:sudoku', '{"last":"2026-12-29","days":3,"best":3}');
    localStorage.setItem('imprimeai:answer-key', '0');
    localStorage.setItem('other-site:data', 'stays');
  });
  await page.tap('[data-delete-data]');
  const after = await page.evaluate(() => ({
    ours: Object.keys(localStorage).filter(k => k.startsWith('imprimeai:')).length,
    other: localStorage.getItem('other-site:data'),
    msg: document.getElementById('delete-result').textContent,
  }));
  ok(
    after.ours === 0 && after.other === 'stays' && /2 itens apagados/.test(after.msg),
    `deletes everything that belongs to the site (${after.msg}) and does not touch the data of other sites on the same origin`
  );
  ok(
    await page.$eval('.site-footer a[data-preferences]', a =>
      a.getAttribute('href').endsWith('/privacidade/#preferencias')
    ),
    '"Preferências de privacidade" link present in the footer'
  );
  ok(external.length === 0, 'no external request');
  await context.close();
}

const google = (list, excerpt) => list.filter(u => u.includes(excerpt)).length;

/** Builds the test copy and serves it on any free port. */
async function copyWithGoogle() {
  const testDist = tempFolder('dist-consent');
  const testCfg = join(tempFolder('e2e'), 'config-consent.json');
  writeFileSync(
    testCfg,
    JSON.stringify({
      ...config,
      contactEmail: 'contato@exemplo.test',
      adsenseClient: 'ca-pub-0000000000000000',
      ga4Id: 'G-TESTE00000',
      pixKey: 'chave-pix-de-teste',
      affiliates: { shop: { label: 'Papel sulfite A4', url: 'https://loja.exemplo.test/sulfite?tag=teste' } },
    })
  );
  execFileSync(process.execPath, [join(ROOT, 'scripts/build.mjs')], {
    env: { ...process.env, DIST_DIR: testDist, SITE_CONFIG: testCfg },
    stdio: 'pipe',
  });
  const server2 = createSiteServer({ dist: testDist });
  await new Promise((res, rej) => server2.once('error', rej).listen(0, '127.0.0.1', res)); // any free port

  const origin = `http://127.0.0.1:${server2.address().port}`;
  return { testDist, server: server2, origin, base: origin + config.basePath };
}

async function openHome(browser, copy) {
  const context = await browser.createBrowserContext();
  const tab = await newTab(context, { origin: copy.origin });
  await goTo(tab.page, '/', copy.base);
  return { context, tab };
}

async function beforeChoosingAndDecline(browser, copy) {
  const { context, tab } = await openHome(browser, copy);
  const state = await tab.page.evaluate(() => ({
    visible: !document.getElementById('cookies').hidden,
    checked: document.querySelectorAll('#cookies input:checked').length,
    options: [...document.querySelectorAll('#cookies input')].map(i => i.dataset.consent),
    buttons: [...document.querySelectorAll('#cookies button')].map(b => b.textContent),
    defaults: JSON.stringify([...window.dataLayer[0]]),
    adVisible: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
  }));
  ok(state.visible && tab.external.length === 0, 'before the choice: notice visible and no third-party request');
  ok(
    state.checked === 0 && state.options.join() === 'statistics,ads',
    'separate options (statistics / ads), none pre-checked'
  );
  ok(
    state.buttons.join('|') === 'Recusar tudo|Salvar escolhas|Aceitar tudo',
    'declining is a button of the same size and in the same place as accepting'
  );
  ok(
    /"consent","default",\{"ad_storage":"denied","ad_user_data":"denied","ad_personalization":"denied","analytics_storage":"denied"\}/.test(
      state.defaults
    ) && !state.adVisible,
    'Consent Mode v2: everything denied by default; ad slot hidden'
  );
  await tab.page.screenshot({ path: join(OUTPUT, 'consent.png') });
  await tab.page.tap('#cookies [data-decline]');
  await goTo(tab.page, '/caca-palavras/', copy.base);
  ok(
    tab.external.length === 0 &&
      (await tab.page.evaluate(() => document.getElementById('cookies').hidden)) &&
      (await context.cookies()).length === 0,
    'after declining: nothing from third parties loads, no cookie, and the notice does not come back'
  );
  await context.close();
}

async function statisticsOnlyAndRevoke(browser, copy) {
  const { context, tab } = await openHome(browser, copy);
  await tab.page.tap('#cookies [data-consent="statistics"]');
  await tab.page.tap('#cookies [data-save]');
  await new Promise(r => setTimeout(r, 600));
  ok(
    google(tab.external, 'googletagmanager.com/gtag/js?id=G-TESTE00000') === 1 &&
      google(tab.external, 'googlesyndication') === 0,
    'accepting only statistics: loads only Google Analytics, no ads'
  );
  // withdraw through the footer
  await tab.page.tap('.site-footer [data-preferences]');
  ok(
    await tab.page.evaluate(
      () =>
        !document.getElementById('cookies').hidden &&
        document.querySelector('#cookies [data-consent="statistics"]').checked
    ),
    '"Preferências de privacidade" reopens the notice with the current choice'
  );
  tab.external.length = 0;
  await Promise.all([
    tab.page.waitForNavigation({ waitUntil: 'networkidle0' }),
    tab.page.tap('#cookies [data-decline]'),
  ]);
  ok(
    tab.external.length === 0 &&
      (await tab.page.evaluate(() => localStorage.getItem('imprimeai:consent'))) ===
        '{"v":1,"ads":false,"statistics":false}',
    'withdrawing reloads the page without any third-party script'
  );
  await context.close();
}

async function acceptAll(browser, copy) {
  const { context, tab } = await openHome(browser, copy);
  await tab.page.tap('#cookies [data-accept]');
  await new Promise(r => setTimeout(r, 600));
  const accepted = await tab.page.evaluate(() => ({
    npa: window.adsbygoogle.requestNonPersonalizedAds,
    update: JSON.stringify(window.dataLayer.map(a => [...a]).filter(a => a[1] === 'update')),
    child: document.querySelector('.ad-slot ins').dataset.tagForChildDirectedTreatment,
    label: getComputedStyle(document.querySelector('.ad-slot'), '::before').content,
    affiliate:
      document.querySelector('.affiliates a').rel +
      '|' +
      document.querySelector('.affiliates').textContent.includes('link de afiliado'),
    pix: document.querySelector('.support code').textContent,
  }));
  ok(
    google(tab.external, 'googletagmanager.com') === 1 &&
      google(tab.external, 'pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0000000000000000') ===
        1,
    'accepting everything: Analytics and AdSense load, once each'
  );
  ok(
    accepted.npa === 1 &&
      accepted.child === '1' &&
      /"ad_personalization":"denied"/.test(accepted.update) &&
      /"ad_user_data":"denied"/.test(accepted.update),
    'audience of children: non-personalized ads even with the acceptance (ad_personalization denied)'
  );
  ok(
    /Publicidade/.test(accepted.label) &&
      accepted.affiliate === 'sponsored noopener noreferrer|true' &&
      accepted.pix === 'chave-pix-de-teste',
    'ad labelled "Publicidade", affiliate with rel="sponsored" and notice, Pix block present'
  );
  const csp = await tab.page.$eval('meta[http-equiv="Content-Security-Policy"]', m => m.content);
  ok(
    /script-src 'self' https:\/\/www\.googletagmanager\.com https:\/\/pagead2\.googlesyndication\.com/.test(csp) &&
      !/script-src[^;]*unsafe/.test(csp),
    'CSP of the test copy allows only the Google domains, still without embedded script'
  );
  ok(
    existsSync(join(copy.testDist, '.well-known/security.txt')),
    'security.txt generated when there is a contact e-mail'
  );
  await context.close();
}

export async function consent(browser) {
  step('7. Opt-in consent in a test copy with AdSense and GA4 on');
  const copy = await copyWithGoogle();
  try {
    await beforeChoosingAndDecline(browser, copy);
    await statisticsOnlyAndRevoke(browser, copy);
    await acceptAll(browser, copy);
  } finally {
    await new Promise(r => copy.server.close(r));
  }
}
