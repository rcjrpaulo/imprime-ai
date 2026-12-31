// Comportamentos comuns a todas as páginas:
// - privacidade: consentimento opt-in (Consent Mode v2, tudo negado por padrão) e "apagar meus dados";
// - sequência do desafio do dia na capa e na página de jogos;
// - botão de copiar (chave Pix).
// Com a configuração padrão (sem AdSense e sem GA4) este arquivo não faz nenhuma requisição.
import { dataLocal } from '../lib/rng.js';
import { sequenciaAtual } from '../lib/datas.js';
import { lerJson, sequenciaValida, consentimentoValido, idAdsenseValido, idGa4Valido } from '../lib/seguro.js';

const PREFIXO = 'imprimeai:';
const CHAVE = `${PREFIXO}consentimento`;
const cfgBruta = lerJson((document.getElementById('site-config') || {}).textContent || '') || {};
const cfg = {
  adsense: idAdsenseValido(cfgBruta.adsense) ? cfgBruta.adsense : '',
  ga4: idGa4Valido(cfgBruta.ga4) ? cfgBruta.ga4 : '',
};
const ler = k => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const gravar = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* modo privado */
  }
};

// ------------------------------------------------------------------ consentimento
let carregouGa = false,
  carregouAds = false;

function carregarScript(src, attrs = {}) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

function gtag() {
  window.dataLayer.push(arguments);
}

function aplicarConsentimento(escolha) {
  // Público infantil (LGPD, art. 14): anúncios nunca são personalizados, mesmo com o aceite.
  gtag('consent', 'update', {
    ad_storage: escolha.anuncios ? 'granted' : 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: escolha.estatisticas ? 'granted' : 'denied',
  });
  if (cfg.ga4 && escolha.estatisticas && !carregouGa) {
    carregouGa = true;
    gtag('js', new Date());
    gtag('config', cfg.ga4, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    carregarScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4)}`);
  }
  if (cfg.adsense && escolha.anuncios && !carregouAds) {
    carregouAds = true;
    const ads = (window.adsbygoogle = window.adsbygoogle || []);
    ads.requestNonPersonalizedAds = 1; // só anúncios não personalizados
    document.querySelectorAll('.ad-slot').forEach(el => {
      el.hidden = false;
    });
    carregarScript(
      `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsense)}`,
      { crossorigin: 'anonymous' }
    );
    document.querySelectorAll('.ad-slot ins.adsbygoogle').forEach(() => ads.push({}));
  }
}

function apagarCookiesDeTerceiros() {
  // Cookies que o Google grava no domínio do site quando estatísticas/anúncios foram aceitos.
  for (const par of document.cookie.split(';')) {
    const nome = par.split('=')[0].trim();
    if (/^(_ga|_gid|_gat|_gcl|__gads|__gpi|__eoi|FCNEC)/.test(nome)) {
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${location.hostname}`;
    }
  }
}

const aviso = document.getElementById('cookies');
if ((cfg.adsense || cfg.ga4) && aviso) {
  window.dataLayer = window.dataLayer || [];
  // Consent Mode v2: tudo negado até a pessoa escolher.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  gtag('set', 'ads_data_redaction', true);

  const caixaAds = aviso.querySelector('[data-consentir="anuncios"]');
  const caixaEst = aviso.querySelector('[data-consentir="estatisticas"]');
  const atual = () => consentimentoValido(lerJson(ler(CHAVE)));
  const abrir = () => {
    const e = atual();
    if (caixaAds) caixaAds.checked = !!(e && e.anuncios); // sem escolha anterior: nada marcado
    if (caixaEst) caixaEst.checked = !!(e && e.estatisticas);
    aviso.hidden = false;
    aviso.querySelector('input, button').focus();
  };
  const decidir = (anuncios, estatisticas) => {
    const antes = atual();
    const escolha = { v: 1, anuncios: !!(anuncios && cfg.adsense), estatisticas: !!(estatisticas && cfg.ga4) };
    gravar(CHAVE, JSON.stringify(escolha));
    aviso.hidden = true;
    const revogou = antes && ((antes.anuncios && !escolha.anuncios) || (antes.estatisticas && !escolha.estatisticas));
    if (revogou) {
      apagarCookiesDeTerceiros();
      location.reload();
      return;
    } // descarrega o que já estava na página
    aplicarConsentimento(escolha);
  };
  aviso.querySelector('[data-recusar]').addEventListener('click', () => decidir(false, false));
  aviso
    .querySelector('[data-salvar]')
    .addEventListener('click', () => decidir(caixaAds && caixaAds.checked, caixaEst && caixaEst.checked));
  aviso.querySelector('[data-aceitar]').addEventListener('click', () => decidir(true, true));
  document.querySelectorAll('[data-preferencias]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      abrir();
    })
  );

  const escolha = atual();
  if (escolha) aplicarConsentimento(escolha);
  else abrir();
}

// ------------------------------------------------------------------ apagar meus dados
document.querySelectorAll('[data-apagar-dados]').forEach(b =>
  b.addEventListener('click', () => {
    let n = 0;
    for (const area of [() => localStorage, () => sessionStorage]) {
      try {
        const a = area();
        // O endereço *.github.io é compartilhado com outros sites do mesmo dono: apaga só o que é deste site.
        for (const k of Object.keys(a))
          if (k.startsWith(PREFIXO)) {
            a.removeItem(k);
            n++;
          }
      } catch {
        /* armazenamento bloqueado */
      }
    }
    apagarCookiesDeTerceiros();
    const saida = document.getElementById(b.getAttribute('aria-controls') || '');
    if (saida)
      saida.textContent = n
        ? `Pronto: ${n} ${n === 1 ? 'item apagado' : 'itens apagados'} deste aparelho.`
        : 'Não havia nada guardado neste aparelho.';
    if (cfg.adsense || cfg.ga4) setTimeout(() => location.reload(), 1500);
  })
);

// ------------------------------------------------------------------ sequência do desafio do dia
const hoje = dataLocal();
document.querySelectorAll('[data-seq-jogo]').forEach(el => {
  if (!/^[a-z-]{1,20}$/.test(el.dataset.seqJogo)) return;
  const estado = sequenciaValida(lerJson(ler(`${PREFIXO}sequencia:${el.dataset.seqJogo}`)));
  const dias = sequenciaAtual(estado, hoje);
  const plural = dias === 1 ? '' : 's';
  if (estado && estado.ultimo === hoje) {
    el.textContent = `Feito hoje ✓ · ${dias} dia${plural} seguido${plural}`;
    el.classList.add('feito');
  } else if (dias > 0) el.textContent = `Sequência de ${dias} dia${plural}: jogue hoje para manter`;
});

// ------------------------------------------------------------------ copiar (chave Pix)
document.querySelectorAll('[data-copiar]').forEach(b =>
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copiar);
      b.textContent = 'Copiado!';
    } catch {
      /* sem permissão */
    }
  })
);
