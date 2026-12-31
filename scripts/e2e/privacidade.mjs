// Etapas 6 e 7: apagar os dados do aparelho e consentimento em uma cópia do site com AdSense e GA4 ligados.
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pastaTemporaria } from '../navegador.mjs';
import { criarServidor } from '../servidor.mjs';
import { config, etapa, ir, novaAba, ok, RAIZ, SAIDA } from './apoio.mjs';

export async function apagarDados(navegador) {
  etapa('6. Privacidade: "Apagar meus dados deste aparelho"');
  const contexto = await navegador.createBrowserContext();
  const { pagina, externas } = await novaAba(contexto);
  await ir(pagina, '/privacidade/');
  await pagina.evaluate(() => {
    localStorage.setItem('imprimeai:sequencia:sudoku', '{"ultimo":"2026-12-29","dias":3,"melhor":3}');
    localStorage.setItem('imprimeai:gabarito', '0');
    localStorage.setItem('outro-site:dado', 'fica');
  });
  await pagina.tap('[data-apagar-dados]');
  const depois = await pagina.evaluate(() => ({
    nossas: Object.keys(localStorage).filter(k => k.startsWith('imprimeai:')).length,
    outra: localStorage.getItem('outro-site:dado'),
    msg: document.getElementById('apagar-resultado').textContent,
  }));
  ok(
    depois.nossas === 0 && depois.outra === 'fica' && /2 itens apagados/.test(depois.msg),
    `apaga tudo o que é do site (${depois.msg}) e não mexe em dados de outros sites da mesma origem`
  );
  ok(
    await pagina.$eval('.site-rodape a[data-preferencias]', a =>
      a.getAttribute('href').endsWith('/privacidade/#preferencias')
    ),
    'link "Preferências de privacidade" presente no rodapé'
  );
  ok(externas.length === 0, 'sem requisição externa');
  await contexto.close();
}

const google = (lista, trecho) => lista.filter(u => u.includes(trecho)).length;

/** Monta a cópia de teste e a serve em uma porta livre qualquer. */
async function copiaComGoogle() {
  const distTeste = pastaTemporaria('dist-consentimento');
  const cfgTeste = join(pastaTemporaria('e2e'), 'config-consentimento.json');
  writeFileSync(
    cfgTeste,
    JSON.stringify({
      ...config,
      emailContato: 'contato@exemplo.test',
      adsenseClient: 'ca-pub-0000000000000000',
      ga4Id: 'G-TESTE00000',
      pixChave: 'chave-pix-de-teste',
      afiliados: { loja: { rotulo: 'Papel sulfite A4', url: 'https://loja.exemplo.test/sulfite?tag=teste' } },
    })
  );
  execFileSync(process.execPath, [join(RAIZ, 'scripts/build.mjs')], {
    env: { ...process.env, DIST_DIR: distTeste, SITE_CONFIG: cfgTeste },
    stdio: 'pipe',
  });
  const servidor2 = criarServidor({ dist: distTeste });
  await new Promise((res, rej) => servidor2.once('error', rej).listen(0, '127.0.0.1', res)); // porta livre qualquer

  const origem = `http://127.0.0.1:${servidor2.address().port}`;
  return { distTeste, servidor: servidor2, origem, base: origem + config.basePath };
}

async function abrirInicio(navegador, copia) {
  const contexto = await navegador.createBrowserContext();
  const aba = await novaAba(contexto, { origem: copia.origem });
  await ir(aba.pagina, '/', copia.base);
  return { contexto, aba };
}

async function antesDeEscolherERecusar(navegador, copia) {
  const { contexto, aba } = await abrirInicio(navegador, copia);
  const estado = await aba.pagina.evaluate(() => ({
    visivel: !document.getElementById('cookies').hidden,
    marcadas: document.querySelectorAll('#cookies input:checked').length,
    opcoes: [...document.querySelectorAll('#cookies input')].map(i => i.dataset.consentir),
    botoes: [...document.querySelectorAll('#cookies button')].map(b => b.textContent),
    padrao: JSON.stringify([...window.dataLayer[0]]),
    anuncioVisivel: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
  }));
  ok(estado.visivel && aba.externas.length === 0, 'antes da escolha: aviso visível e nenhuma requisição a terceiros');
  ok(
    estado.marcadas === 0 && estado.opcoes.join() === 'estatisticas,anuncios',
    'opções separadas (estatísticas / anúncios), nenhuma pré-marcada'
  );
  ok(
    estado.botoes.join('|') === 'Recusar tudo|Salvar escolhas|Aceitar tudo',
    'recusar é um botão do mesmo tamanho e no mesmo lugar que aceitar'
  );
  ok(
    /"consent","default",\{"ad_storage":"denied","ad_user_data":"denied","ad_personalization":"denied","analytics_storage":"denied"\}/.test(
      estado.padrao
    ) && !estado.anuncioVisivel,
    'Consent Mode v2: padrão tudo negado; espaço de anúncio escondido'
  );
  await aba.pagina.screenshot({ path: join(SAIDA, 'consentimento.png') });
  await aba.pagina.tap('#cookies [data-recusar]');
  await ir(aba.pagina, '/caca-palavras/', copia.base);
  ok(
    aba.externas.length === 0 &&
      (await aba.pagina.evaluate(() => document.getElementById('cookies').hidden)) &&
      (await contexto.cookies()).length === 0,
    'depois de recusar: nada de terceiro carrega, nenhum cookie, e o aviso não volta'
  );
  await contexto.close();
}

async function soEstatisticasERevogar(navegador, copia) {
  const { contexto, aba } = await abrirInicio(navegador, copia);
  await aba.pagina.tap('#cookies [data-consentir="estatisticas"]');
  await aba.pagina.tap('#cookies [data-salvar]');
  await new Promise(r => setTimeout(r, 600));
  ok(
    google(aba.externas, 'googletagmanager.com/gtag/js?id=G-TESTE00000') === 1 &&
      google(aba.externas, 'googlesyndication') === 0,
    'aceitando só estatísticas: carrega só o Google Analytics, nada de anúncios'
  );
  // revogar pelo rodapé
  await aba.pagina.tap('.site-rodape [data-preferencias]');
  ok(
    await aba.pagina.evaluate(
      () =>
        !document.getElementById('cookies').hidden &&
        document.querySelector('#cookies [data-consentir="estatisticas"]').checked
    ),
    '"Preferências de privacidade" reabre o aviso com a escolha atual'
  );
  aba.externas.length = 0;
  await Promise.all([
    aba.pagina.waitForNavigation({ waitUntil: 'networkidle0' }),
    aba.pagina.tap('#cookies [data-recusar]'),
  ]);
  ok(
    aba.externas.length === 0 &&
      (await aba.pagina.evaluate(() => localStorage.getItem('imprimeai:consentimento'))) ===
        '{"v":1,"anuncios":false,"estatisticas":false}',
    'revogar recarrega a página sem nenhum script de terceiro'
  );
  await contexto.close();
}

async function aceitarTudo(navegador, copia) {
  const { contexto, aba } = await abrirInicio(navegador, copia);
  await aba.pagina.tap('#cookies [data-aceitar]');
  await new Promise(r => setTimeout(r, 600));
  const aceito = await aba.pagina.evaluate(() => ({
    npa: window.adsbygoogle.requestNonPersonalizedAds,
    atualizacao: JSON.stringify(window.dataLayer.map(a => [...a]).filter(a => a[1] === 'update')),
    filho: document.querySelector('.ad-slot ins').dataset.tagForChildDirectedTreatment,
    rotulo: getComputedStyle(document.querySelector('.ad-slot'), '::before').content,
    afiliado:
      document.querySelector('.afiliados a').rel +
      '|' +
      document.querySelector('.afiliados').textContent.includes('link de afiliado'),
    pix: document.querySelector('.apoie code').textContent,
  }));
  ok(
    google(aba.externas, 'googletagmanager.com') === 1 &&
      google(aba.externas, 'pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0000000000000000') ===
        1,
    'aceitando tudo: carregam o Analytics e o AdSense, uma vez cada'
  );
  ok(
    aceito.npa === 1 &&
      aceito.filho === '1' &&
      /"ad_personalization":"denied"/.test(aceito.atualizacao) &&
      /"ad_user_data":"denied"/.test(aceito.atualizacao),
    'público infantil: anúncios não personalizados mesmo com o aceite (ad_personalization negado)'
  );
  ok(
    /Publicidade/.test(aceito.rotulo) &&
      aceito.afiliado === 'sponsored noopener noreferrer|true' &&
      aceito.pix === 'chave-pix-de-teste',
    'anúncio rotulado "Publicidade", afiliado com rel="sponsored" e aviso, bloco de Pix presente'
  );
  const csp = await aba.pagina.$eval('meta[http-equiv="Content-Security-Policy"]', m => m.content);
  ok(
    /script-src 'self' https:\/\/www\.googletagmanager\.com https:\/\/pagead2\.googlesyndication\.com/.test(csp) &&
      !/script-src[^;]*unsafe/.test(csp),
    'CSP da cópia de teste libera só os domínios do Google, ainda sem script embutido'
  );
  ok(existsSync(join(copia.distTeste, '.well-known/security.txt')), 'security.txt gerado quando há e-mail de contato');
  await contexto.close();
}

export async function consentimento(navegador) {
  etapa('7. Consentimento opt-in em uma cópia de teste com AdSense e GA4 ligados');
  const copia = await copiaComGoogle();
  try {
    await antesDeEscolherERecusar(navegador, copia);
    await soEstatisticasERevogar(navegador, copia);
    await aceitarTudo(navegador, copia);
  } finally {
    await new Promise(r => copia.servidor.close(r));
  }
}
