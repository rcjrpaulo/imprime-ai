// Behavior shared by all the pages:
// - privacy: opt-in consent (Consent Mode v2, everything denied by default) and "delete my data";
// - streak of the daily challenge on the home page and on the games page;
// - copy button (Pix key).
// With the default configuration (without AdSense and GA4) this file makes no request.
import { localDate } from '../lib/rng.js';
import { currentStreak } from '../lib/dates.js';
import { parseJson, validStreak, validConsent, validAdsenseId, validGa4Id } from '../lib/sanitize.js';
import { PREFIX, readStored, forgetLegacy } from './legacy-data.js';

const KEY = `${PREFIX}consent`;
const rawCfg = parseJson((document.getElementById('site-config') || {}).textContent || '') || {};
const cfg = {
  adsense: validAdsenseId(rawCfg.adsense) ? rawCfg.adsense : '',
  ga4: validGa4Id(rawCfg.ga4) ? rawCfg.ga4 : '',
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* private mode */
  }
};

// ------------------------------------------------------------------ consent
let gaLoaded = false,
  adsLoaded = false;

function loadScript(src, attrs = {}) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

function gtag() {
  window.dataLayer.push(arguments);
}

function applyConsent(choice) {
  // Audience of children (LGPD, the Brazilian data protection law, art. 14): ads are never personalized, even
  // after the acceptance.
  gtag('consent', 'update', {
    ad_storage: choice.ads ? 'granted' : 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: choice.statistics ? 'granted' : 'denied',
  });
  if (cfg.ga4 && choice.statistics && !gaLoaded) {
    gaLoaded = true;
    gtag('js', new Date());
    gtag('config', cfg.ga4, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4)}`);
  }
  if (cfg.adsense && choice.ads && !adsLoaded) {
    adsLoaded = true;
    const ads = (window.adsbygoogle = window.adsbygoogle || []);
    ads.requestNonPersonalizedAds = 1; // only non-personalized ads
    document.querySelectorAll('.ad-slot').forEach(el => {
      el.hidden = false;
    });
    loadScript(
      `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsense)}`,
      { crossorigin: 'anonymous' }
    );
    document.querySelectorAll('.ad-slot ins.adsbygoogle').forEach(() => ads.push({}));
  }
}

function deleteThirdPartyCookies() {
  // Cookies that Google writes on the site's domain when statistics/ads were accepted.
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0].trim();
    if (/^(_ga|_gid|_gat|_gcl|__gads|__gpi|__eoi|FCNEC)/.test(name)) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${location.hostname}`;
    }
  }
}

const notice = document.getElementById('cookies');
if ((cfg.adsense || cfg.ga4) && notice) {
  window.dataLayer = window.dataLayer || [];
  // Consent Mode v2: everything denied until the person chooses.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  gtag('set', 'ads_data_redaction', true);

  const adsBox = notice.querySelector('[data-consent="ads"]');
  const statisticsBox = notice.querySelector('[data-consent="statistics"]');
  const current = () => validConsent(parseJson(readStored(KEY)));
  const open = () => {
    const e = current();
    if (adsBox) adsBox.checked = !!(e && e.ads); // no previous choice: nothing checked
    if (statisticsBox) statisticsBox.checked = !!(e && e.statistics);
    notice.hidden = false;
    notice.querySelector('input, button').focus();
  };
  const decide = (ads, statistics) => {
    const before = current();
    const choice = { v: 1, ads: !!(ads && cfg.adsense), statistics: !!(statistics && cfg.ga4) };
    forgetLegacy(KEY);
    write(KEY, JSON.stringify(choice));
    notice.hidden = true;
    const revoked = before && ((before.ads && !choice.ads) || (before.statistics && !choice.statistics));
    if (revoked) {
      deleteThirdPartyCookies();
      location.reload();
      return;
    } // unloads what was already on the page
    applyConsent(choice);
  };
  notice.querySelector('[data-decline]').addEventListener('click', () => decide(false, false));
  notice
    .querySelector('[data-save]')
    .addEventListener('click', () => decide(adsBox && adsBox.checked, statisticsBox && statisticsBox.checked));
  notice.querySelector('[data-accept]').addEventListener('click', () => decide(true, true));
  document.querySelectorAll('[data-preferences]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      open();
    })
  );

  const choice = current();
  if (choice) applyConsent(choice);
  else open();
}

// ------------------------------------------------------------------ delete my data
document.querySelectorAll('[data-delete-data]').forEach(b =>
  b.addEventListener('click', () => {
    let n = 0;
    for (const area of [() => localStorage, () => sessionStorage]) {
      try {
        const a = area();
        // The *.github.io address is shared with other sites of the same owner: deletes only what belongs to
        // this site.
        for (const k of Object.keys(a))
          if (k.startsWith(PREFIX)) {
            a.removeItem(k);
            n++;
          }
      } catch {
        /* storage blocked */
      }
    }
    deleteThirdPartyCookies();
    const output = document.getElementById(b.getAttribute('aria-controls') || '');
    if (output)
      output.textContent = n
        ? `Pronto: ${n} ${n === 1 ? 'item apagado' : 'itens apagados'} deste aparelho.`
        : 'Não havia nada guardado neste aparelho.';
    if (cfg.adsense || cfg.ga4) setTimeout(() => location.reload(), 1500);
  })
);

// ------------------------------------------------------------------ streak of the daily challenge
const today = localDate();
document.querySelectorAll('[data-streak-game]').forEach(el => {
  if (!/^[a-z-]{1,20}$/.test(el.dataset.streakGame)) return;
  const state = validStreak(parseJson(readStored(`${PREFIX}streak:${el.dataset.streakGame}`)));
  const days = currentStreak(state, today);
  const plural = days === 1 ? '' : 's';
  if (state && state.last === today) {
    el.textContent = `Feito hoje ✓ · ${days} dia${plural} seguido${plural}`;
    el.classList.add('done');
  } else if (days > 0) el.textContent = `Sequência de ${days} dia${plural}: jogue hoje para manter`;
});

// ------------------------------------------------------------------ copy (Pix key)
document.querySelectorAll('[data-copy]').forEach(b =>
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      b.textContent = 'Copiado!';
    } catch {
      /* no permission */
    }
  })
);
